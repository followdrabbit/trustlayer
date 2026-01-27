import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { Hono } from 'https://deno.land/x/hono@v3.11.7/mod.ts';
import { cors } from 'https://deno.land/x/hono@v3.11.7/middleware.ts';

const app = new Hono();

// CORS middleware
app.use('*', cors({
  origin: '*',
  allowHeaders: ['Authorization', 'Content-Type', 'X-API-Key', 'X-Collection-ID'],
  allowMethods: ['POST', 'OPTIONS'],
}));

// Create Supabase admin client
function getSupabaseAdmin() {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  );
}

// Hash API key for comparison
async function hashApiKey(key: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(key);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Validate API key and get collection info
async function validateApiKey(supabase: ReturnType<typeof getSupabaseAdmin>, apiKey: string, collectionId: string) {
  const keyHash = await hashApiKey(apiKey);
  
  const { data, error } = await supabase
    .from('collection_api_keys')
    .select('*, data_collections(*)')
    .eq('collection_id', collectionId)
    .eq('key_hash', keyHash)
    .eq('is_active', true)
    .maybeSingle();
  
  if (error || !data) {
    return null;
  }
  
  // Check expiration
  if (data.expires_at && new Date(data.expires_at) < new Date()) {
    return null;
  }
  
  // Update last_used_at
  await supabase
    .from('collection_api_keys')
    .update({ last_used_at: new Date().toISOString() })
    .eq('id', data.id);
  
  return data;
}

// Create import log
async function createImportLog(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  collectionId: string,
  importType: string,
  fileName?: string
) {
  const { data, error } = await supabase
    .from('import_logs')
    .insert({
      collection_id: collectionId,
      import_type: importType,
      status: 'processing',
      file_name: fileName,
      started_at: new Date().toISOString(),
    })
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// Update import log
async function updateImportLog(
  supabase: ReturnType<typeof getSupabaseAdmin>,
  logId: string,
  updates: {
    status: string;
    record_count?: number;
    error_count?: number;
    errors?: unknown[];
    completed_at?: string;
  }
) {
  await supabase
    .from('import_logs')
    .update(updates)
    .eq('id', logId);
}

// Validate record against schema
function validateRecord(record: Record<string, unknown>, schema: { name: string; type: string; required: boolean }[]) {
  const errors: string[] = [];
  
  for (const field of schema) {
    const value = record[field.name];
    
    if (field.required && (value === undefined || value === null || value === '')) {
      errors.push(`Campo obrigatório ausente: ${field.name}`);
      continue;
    }
    
    if (value !== undefined && value !== null && value !== '') {
      switch (field.type) {
        case 'number':
          if (typeof value !== 'number' && isNaN(Number(value))) {
            errors.push(`Campo ${field.name} deve ser um número`);
          }
          break;
        case 'boolean':
          if (typeof value !== 'boolean' && !['true', 'false', '1', '0', 'yes', 'no', 'sim', 'não'].includes(String(value).toLowerCase())) {
            errors.push(`Campo ${field.name} deve ser um boolean`);
          }
          break;
        case 'date':
          if (isNaN(Date.parse(String(value)))) {
            errors.push(`Campo ${field.name} deve ser uma data válida`);
          }
          break;
        case 'url':
          try {
            new URL(String(value));
          } catch {
            errors.push(`Campo ${field.name} deve ser uma URL válida`);
          }
          break;
      }
    }
  }
  
  return errors;
}

// Transform record values based on schema
function transformRecord(record: Record<string, unknown>, schema: { name: string; type: string }[]) {
  const transformed: Record<string, unknown> = {};
  
  for (const [key, value] of Object.entries(record)) {
    const field = schema.find(f => f.name === key);
    
    if (!field) {
      transformed[key] = value;
      continue;
    }
    
    if (value === undefined || value === null || value === '') {
      transformed[key] = null;
      continue;
    }
    
    switch (field.type) {
      case 'number':
        transformed[key] = Number(value);
        break;
      case 'boolean':
        transformed[key] = ['true', '1', 'yes', 'sim'].includes(String(value).toLowerCase());
        break;
      case 'date':
        transformed[key] = new Date(String(value)).toISOString();
        break;
      default:
        transformed[key] = String(value);
    }
  }
  
  return transformed;
}

// POST /data-import - Import data via API
app.post('/', async (c) => {
  try {
    const apiKey = c.req.header('X-API-Key');
    const collectionId = c.req.header('X-Collection-ID');
    
    if (!apiKey || !collectionId) {
      return c.json({ 
        error: 'Missing required headers: X-API-Key and X-Collection-ID' 
      }, 400);
    }
    
    const supabase = getSupabaseAdmin();
    
    // Validate API key
    const keyData = await validateApiKey(supabase, apiKey, collectionId);
    if (!keyData) {
      return c.json({ error: 'Invalid or expired API key' }, 401);
    }
    
    // Check write permission
    const permissions = keyData.permissions as { write?: boolean };
    if (!permissions?.write) {
      return c.json({ error: 'API key does not have write permission' }, 403);
    }
    
    const collection = keyData.data_collections;
    if (!collection) {
      return c.json({ error: 'Collection not found' }, 404);
    }
    
    // Parse request body
    const body = await c.req.json();
    const records: Record<string, unknown>[] = Array.isArray(body) ? body : body.records;
    
    if (!records || !Array.isArray(records) || records.length === 0) {
      return c.json({ error: 'No records provided. Expected array or { records: [...] }' }, 400);
    }
    
    // Create import log
    const importLog = await createImportLog(supabase, collectionId, 'api');
    
    const schema = collection.schema as { name: string; type: string; required: boolean }[] || [];
    const validRecords: unknown[] = [];
    const allErrors: { row: number; errors: string[] }[] = [];
    
    // Validate and transform records
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const errors = validateRecord(record, schema);
      
      if (errors.length > 0) {
        allErrors.push({ row: i + 1, errors });
      } else {
        const transformed = transformRecord(record, schema);
        validRecords.push({
          collection_id: collectionId,
          user_id: collection.user_id, // Use the collection owner's user_id
          data: transformed,
          status: 'active',
          import_log_id: importLog.id,
          source_row_number: i + 1,
        });
      }
    }
    
    // Insert valid records
    let insertedCount = 0;
    if (validRecords.length > 0) {
      const { data: inserted, error: insertError } = await supabase
        .from('data_records')
        .insert(validRecords)
        .select('id');
      
      if (insertError) {
        await updateImportLog(supabase, importLog.id, {
          status: 'failed',
          errors: [{ message: insertError.message }],
          completed_at: new Date().toISOString(),
        });
        return c.json({ error: 'Failed to insert records', details: insertError.message }, 500);
      }
      
      insertedCount = inserted?.length || 0;
    }
    
    // Update import log
    await updateImportLog(supabase, importLog.id, {
      status: allErrors.length > 0 ? 'completed_with_errors' : 'completed',
      record_count: insertedCount,
      error_count: allErrors.length,
      errors: allErrors,
      completed_at: new Date().toISOString(),
    });
    
    // Update collection stats
    await supabase
      .from('data_collections')
      .update({
        last_import_at: new Date().toISOString(),
        last_import_status: allErrors.length > 0 ? 'partial' : 'success',
        last_import_record_count: insertedCount,
        record_count: collection.record_count + insertedCount,
      })
      .eq('id', collectionId);
    
    return c.json({
      success: true,
      import_log_id: importLog.id,
      total_received: records.length,
      records_imported: insertedCount,
      records_failed: allErrors.length,
      errors: allErrors.length > 0 ? allErrors.slice(0, 10) : undefined,
    });
    
  } catch (error) {
    console.error('Import error:', error);
    return c.json({ 
      error: 'Internal server error', 
      message: error instanceof Error ? error.message : 'Unknown error' 
    }, 500);
  }
});

// Health check
app.get('/health', (c) => c.json({ status: 'ok' }));

Deno.serve(app.fetch);
