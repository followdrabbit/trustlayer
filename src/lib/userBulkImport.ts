import ExcelJS from 'exceljs';
import { z } from 'zod';

// Validation schema for user import
export const userImportSchema = z.object({
  email: z.string().email('Email inválido').max(255),
  display_name: z.string().min(1, 'Nome obrigatório').max(100).optional(),
  organization: z.string().max(100).optional(),
  role: z.enum(['admin', 'moderator', 'user']).optional().default('user'),
});

export type UserImportRow = z.infer<typeof userImportSchema>;

export interface ParsedUserRow {
  rowNumber: number;
  data: Partial<UserImportRow>;
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export interface UserImportPreview {
  success: boolean;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  rows: ParsedUserRow[];
  headers: string[];
  errors: string[];
  warnings: string[];
}

export interface UserImportResult {
  success: boolean;
  imported: number;
  failed: number;
  errors: string[];
  details: Array<{
    email: string;
    success: boolean;
    error?: string;
  }>;
}

// Column name mappings (supports multiple languages)
const COLUMN_MAPPINGS: Record<string, string> = {
  // Email
  'email': 'email',
  'e-mail': 'email',
  'correio': 'email',
  'correo': 'email',
  'correo electrónico': 'email',
  'email address': 'email',
  // Display name
  'name': 'display_name',
  'nome': 'display_name',
  'nombre': 'display_name',
  'display_name': 'display_name',
  'displayname': 'display_name',
  'full name': 'display_name',
  'nome completo': 'display_name',
  'nombre completo': 'display_name',
  'usuario': 'display_name',
  'usuário': 'display_name',
  'user': 'display_name',
  // Organization
  'organization': 'organization',
  'organização': 'organization',
  'organizacion': 'organization',
  'organización': 'organization',
  'org': 'organization',
  'company': 'organization',
  'empresa': 'organization',
  'companhia': 'organization',
  // Role
  'role': 'role',
  'papel': 'role',
  'rol': 'role',
  'perfil': 'role',
  'tipo': 'role',
  'type': 'role',
};

// Role value mappings
const ROLE_MAPPINGS: Record<string, 'admin' | 'moderator' | 'user'> = {
  'admin': 'admin',
  'administrador': 'admin',
  'administrator': 'admin',
  'adm': 'admin',
  'moderator': 'moderator',
  'moderador': 'moderator',
  'mod': 'moderator',
  'user': 'user',
  'usuário': 'user',
  'usuario': 'user',
  'comum': 'user',
  'standard': 'user',
  'padrão': 'user',
  '': 'user',
};

function normalizeHeader(header: string): string {
  const normalized = header.toLowerCase().trim();
  return COLUMN_MAPPINGS[normalized] || normalized;
}

function normalizeRole(value: string): 'admin' | 'moderator' | 'user' {
  const normalized = value?.toLowerCase().trim() || '';
  return ROLE_MAPPINGS[normalized] || 'user';
}

// Parse CSV content
export function parseCSV(content: string): { headers: string[]; rows: string[][] } {
  const lines = content.split(/\r?\n/).filter(line => line.trim());
  if (lines.length === 0) {
    return { headers: [], rows: [] };
  }

  // Parse CSV considering quoted values
  const parseLine = (line: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if ((char === ',' || char === ';') && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const headers = parseLine(lines[0]);
  const rows = lines.slice(1).map(line => parseLine(line));

  return { headers, rows };
}

// Parse Excel file
export async function parseExcel(file: File): Promise<{ headers: string[]; rows: string[][] }> {
  const arrayBuffer = await file.arrayBuffer();
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(arrayBuffer);

  const worksheet = workbook.worksheets[0];
  if (!worksheet) {
    return { headers: [], rows: [] };
  }

  const headers: string[] = [];
  const rows: string[][] = [];

  worksheet.eachRow((row, rowNumber) => {
    const values: string[] = [];
    row.eachCell((cell, colNumber) => {
      values[colNumber - 1] = String(cell.value || '').trim();
    });

    if (rowNumber === 1) {
      headers.push(...values);
    } else {
      rows.push(values);
    }
  });

  return { headers, rows };
}

// Parse file (CSV or Excel)
export async function parseImportFile(file: File): Promise<{ headers: string[]; rows: string[][] }> {
  const fileName = file.name.toLowerCase();
  
  if (fileName.endsWith('.csv') || fileName.endsWith('.txt')) {
    const content = await file.text();
    return parseCSV(content);
  } else if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
    return parseExcel(file);
  } else {
    throw new Error('Formato de arquivo não suportado. Use CSV ou Excel (.xlsx)');
  }
}

// Validate and preview import
export async function previewUserImport(file: File): Promise<UserImportPreview> {
  try {
    const { headers, rows } = await parseImportFile(file);

    if (headers.length === 0) {
      return {
        success: false,
        totalRows: 0,
        validRows: 0,
        invalidRows: 0,
        rows: [],
        headers: [],
        errors: ['Arquivo vazio ou sem cabeçalhos'],
        warnings: [],
      };
    }

    // Normalize headers
    const normalizedHeaders = headers.map(h => normalizeHeader(h));
    
    // Check for required email column
    if (!normalizedHeaders.includes('email')) {
      return {
        success: false,
        totalRows: 0,
        validRows: 0,
        invalidRows: 0,
        rows: [],
        headers,
        errors: ['Coluna "email" não encontrada. Colunas aceitas: email, e-mail, correo'],
        warnings: [],
      };
    }

    const warnings: string[] = [];
    const parsedRows: ParsedUserRow[] = [];

    // Check for optional columns
    if (!normalizedHeaders.includes('display_name')) {
      warnings.push('Coluna de nome não encontrada. O nome será extraído do email.');
    }

    // Parse and validate each row
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowNumber = i + 2; // +2 because of header row and 0-based index
      const rowErrors: string[] = [];
      const rowWarnings: string[] = [];

      // Map values to object
      const data: Record<string, string> = {};
      normalizedHeaders.forEach((header, index) => {
        if (row[index]) {
          data[header] = row[index];
        }
      });

      // Parse role if present
      if (data.role) {
        data.role = normalizeRole(data.role);
      }

      // Generate display name from email if not provided
      if (!data.display_name && data.email) {
        data.display_name = data.email.split('@')[0];
        rowWarnings.push('Nome gerado automaticamente a partir do email');
      }

      // Validate with schema
      const result = userImportSchema.safeParse(data);
      
      if (!result.success) {
        result.error.errors.forEach(err => {
          rowErrors.push(`${err.path.join('.')}: ${err.message}`);
        });
      }

      parsedRows.push({
        rowNumber,
        data: result.success ? result.data : data as any,
        isValid: result.success,
        errors: rowErrors,
        warnings: rowWarnings,
      });
    }

    const validRows = parsedRows.filter(r => r.isValid).length;
    const invalidRows = parsedRows.filter(r => !r.isValid).length;

    return {
      success: true,
      totalRows: parsedRows.length,
      validRows,
      invalidRows,
      rows: parsedRows,
      headers,
      errors: [],
      warnings,
    };
  } catch (error) {
    return {
      success: false,
      totalRows: 0,
      validRows: 0,
      invalidRows: 0,
      rows: [],
      headers: [],
      errors: [(error as Error).message],
      warnings: [],
    };
  }
}

// Generate template CSV
export function generateTemplateCSV(): string {
  const headers = ['email', 'name', 'organization', 'role'];
  const exampleRows = [
    ['user1@example.com', 'User One', 'Company A', 'user'],
    ['user2@example.com', 'User Two', 'Company B', 'moderator'],
    ['admin@example.com', 'Admin User', 'Company A', 'admin'],
  ];

  const lines = [
    headers.join(','),
    ...exampleRows.map(row => row.map(cell => `"${cell}"`).join(',')),
  ];

  return lines.join('\n');
}

// Download template
export function downloadTemplate() {
  const csv = generateTemplateCSV();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'user_import_template.csv';
  link.click();
  URL.revokeObjectURL(url);
}
