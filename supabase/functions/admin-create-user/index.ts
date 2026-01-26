import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface CreateUserRequest {
  email: string;
  password?: string;
  display_name?: string;
  organization?: string;
  role?: 'admin' | 'moderator' | 'user';
  access_profile_ids?: string[];
  send_invite?: boolean;
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase client with user's token to verify they're admin
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Verify requesting user is admin
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user: requestingUser }, error: userError } = await userClient.auth.getUser();
    if (userError || !requestingUser) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Check if requesting user is admin
    const { data: roleData } = await userClient
      .from('user_roles')
      .select('role')
      .eq('user_id', requestingUser.id)
      .eq('role', 'admin')
      .single();

    if (!roleData) {
      return new Response(
        JSON.stringify({ error: 'Forbidden: Admin access required' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Parse request body
    const body: CreateUserRequest = await req.json();
    const { 
      email, 
      password, 
      display_name, 
      organization, 
      role = 'user',
      access_profile_ids = [],
      send_invite = false 
    } = body;

    // Validate email
    if (!email || !email.includes('@')) {
      return new Response(
        JSON.stringify({ error: 'Invalid email address' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Use service role client for admin operations
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Generate password if not provided
    const userPassword = password || generateSecurePassword();

    // Create user via Admin API
    const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
      email,
      password: userPassword,
      email_confirm: !send_invite, // Auto-confirm if not sending invite
      user_metadata: {
        display_name: display_name || email.split('@')[0],
      },
    });

    if (createError) {
      // Check for duplicate email
      if (createError.message.includes('already been registered')) {
        return new Response(
          JSON.stringify({ error: 'Email already registered' }),
          { status: 409, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      throw createError;
    }

    if (!newUser?.user) {
      throw new Error('Failed to create user');
    }

    const userId = newUser.user.id;

    // Update profile with additional info
    const { error: profileError } = await adminClient
      .from('profiles')
      .update({
        display_name: display_name || email.split('@')[0],
        organization: organization || null,
        is_active: true,
      })
      .eq('user_id', userId);

    if (profileError) {
      console.error('Profile update error:', profileError);
    }

    // Assign role
    const { error: roleError } = await adminClient
      .from('user_roles')
      .upsert({
        user_id: userId,
        role: role,
      }, {
        onConflict: 'user_id',
      });

    if (roleError) {
      console.error('Role assignment error:', roleError);
    }

    // Assign access profiles
    if (access_profile_ids.length > 0) {
      const accessProfileEntries = access_profile_ids.map(profileId => ({
        user_id: userId,
        profile_id: profileId,
        assigned_by: requestingUser.id,
        assigned_at: new Date().toISOString(),
      }));

      const { error: accessError } = await adminClient
        .from('user_access_profiles')
        .upsert(accessProfileEntries, {
          onConflict: 'user_id,profile_id',
        });

      if (accessError) {
        console.error('Access profile assignment error:', accessError);
      }
    }

    // Log the action
    await adminClient.from('bulk_action_logs').insert({
      action_type: 'create_user',
      affected_users: [userId],
      affected_count: 1,
      details: {
        email,
        display_name,
        organization,
        role,
        access_profile_ids,
        created_by: requestingUser.id,
      },
      performed_by: requestingUser.id,
    });

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: userId,
          email: newUser.user.email,
          display_name: display_name || email.split('@')[0],
          organization,
          role,
        },
        temporary_password: send_invite ? undefined : userPassword,
      }),
      { status: 201, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error creating user:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

function generateSecurePassword(length = 16): string {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=';
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => charset[byte % charset.length]).join('');
}
