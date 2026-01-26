import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.3';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface UpdateUserRequest {
  user_id: string;
  display_name?: string;
  organization?: string;
  role?: 'admin' | 'moderator' | 'user';
  access_profile_ids?: string[];
  is_active?: boolean;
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
    const body: UpdateUserRequest = await req.json();
    const { 
      user_id,
      display_name, 
      organization, 
      role,
      access_profile_ids,
      is_active
    } = body;

    // Validate user_id
    if (!user_id) {
      return new Response(
        JSON.stringify({ error: 'user_id is required' }),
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

    // Track changes for audit log
    const changes: Record<string, unknown> = {};

    // Update profile if display_name or organization provided
    if (display_name !== undefined || organization !== undefined || is_active !== undefined) {
      const profileUpdate: Record<string, unknown> = {};
      
      if (display_name !== undefined) {
        profileUpdate.display_name = display_name;
        changes.display_name = display_name;
      }
      if (organization !== undefined) {
        profileUpdate.organization = organization || null;
        changes.organization = organization;
      }
      if (is_active !== undefined) {
        profileUpdate.is_active = is_active;
        changes.is_active = is_active;
        
        if (!is_active) {
          profileUpdate.deactivated_at = new Date().toISOString();
          profileUpdate.deactivated_by = requestingUser.id;
        } else {
          profileUpdate.deactivated_at = null;
          profileUpdate.deactivated_by = null;
        }
      }

      const { error: profileError } = await adminClient
        .from('profiles')
        .update(profileUpdate)
        .eq('user_id', user_id);

      if (profileError) {
        console.error('Profile update error:', profileError);
        throw new Error(`Failed to update profile: ${profileError.message}`);
      }
    }

    // Update role if provided
    if (role !== undefined) {
      const { error: roleError } = await adminClient
        .from('user_roles')
        .upsert({
          user_id: user_id,
          role: role,
        }, {
          onConflict: 'user_id',
        });

      if (roleError) {
        console.error('Role update error:', roleError);
        throw new Error(`Failed to update role: ${roleError.message}`);
      }
      changes.role = role;
    }

    // Update access profiles if provided
    if (access_profile_ids !== undefined) {
      // First, remove existing profile assignments
      const { error: deleteError } = await adminClient
        .from('user_access_profiles')
        .delete()
        .eq('user_id', user_id);

      if (deleteError) {
        console.error('Delete access profiles error:', deleteError);
      }

      // Then, add new profile assignments
      if (access_profile_ids.length > 0) {
        const accessProfileEntries = access_profile_ids.map(profileId => ({
          user_id: user_id,
          profile_id: profileId,
          assigned_by: requestingUser.id,
          assigned_at: new Date().toISOString(),
        }));

        const { error: accessError } = await adminClient
          .from('user_access_profiles')
          .insert(accessProfileEntries);

        if (accessError) {
          console.error('Access profile assignment error:', accessError);
          throw new Error(`Failed to assign access profiles: ${accessError.message}`);
        }
      }
      changes.access_profile_ids = access_profile_ids;
    }

    // Log the action
    await adminClient.from('bulk_action_logs').insert({
      action_type: 'update_user',
      affected_users: [user_id],
      affected_count: 1,
      details: {
        changes,
        updated_by: requestingUser.id,
      },
      performed_by: requestingUser.id,
    });

    // Fetch updated user data
    const { data: updatedProfile } = await adminClient
      .from('profiles')
      .select('*')
      .eq('user_id', user_id)
      .single();

    const { data: updatedRole } = await adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user_id)
      .single();

    const { data: updatedAccessProfiles } = await adminClient
      .from('user_access_profiles')
      .select('profile_id')
      .eq('user_id', user_id);

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: user_id,
          email: updatedProfile?.email,
          display_name: updatedProfile?.display_name,
          organization: updatedProfile?.organization,
          is_active: updatedProfile?.is_active,
          role: updatedRole?.role || 'user',
          access_profile_ids: (updatedAccessProfiles || []).map(p => p.profile_id),
        },
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error updating user:', error);
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
