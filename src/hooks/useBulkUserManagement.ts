import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

export interface UserWithProfile {
  id: string;
  email: string;
  display_name: string | null;
  organization: string | null;
  role: string | null;
  is_active: boolean;
  last_login_at: string | null;
  created_at: string;
  user_roles: Array<{ role: string }>;
  access_profiles: Array<{
    profile_id: string;
    profile_name: string;
    profile_display_name: string;
  }>;
}

export interface AccessProfile {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  profile_type: string;
  color: string | null;
  icon: string | null;
  permissions: Record<string, boolean>;
  is_active: boolean;
}

export interface BulkActionResult {
  success: boolean;
  affected: number;
  errors: string[];
}

export interface UserFilters {
  role?: string;
  status?: 'active' | 'inactive' | 'all';
  organization?: string;
  createdFrom?: Date;
  createdTo?: Date;
  lastLoginFrom?: Date;
  lastLoginTo?: Date;
  loginStatus?: 'logged' | 'never' | 'all';
  search?: string;
}

export interface PaginationState {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
}

export const PAGE_SIZE_OPTIONS = [25, 50, 100, 200] as const;

export function useBulkUserManagement() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [users, setUsers] = useState<UserWithProfile[]>([]);
  const [accessProfiles, setAccessProfiles] = useState<AccessProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<UserFilters>({ status: 'all' });
  const [actionInProgress, setActionInProgress] = useState(false);
  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    pageSize: 50,
    totalPages: 1,
    totalItems: 0,
  });

  // Load users with profiles and roles
  const loadUsers = useCallback(async () => {
    try {
      setLoading(true);
      
      // Get all profiles (users)
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) throw profilesError;

      // Get all user roles
      const { data: rolesData, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) throw rolesError;

      // Get all user access profiles
      const { data: accessData, error: accessError } = await supabase
        .from('user_access_profiles')
        .select(`
          user_id,
          profile_id,
          access_profiles (
            name,
            display_name
          )
        `);

      // Map data together
      const usersWithData: UserWithProfile[] = (profilesData || []).map(profile => {
        const userRoles = (rolesData || [])
          .filter(r => r.user_id === profile.user_id)
          .map(r => ({ role: r.role }));

        const userAccessProfiles = (accessData || [])
          .filter((a: any) => a.user_id === profile.user_id)
          .map((a: any) => ({
            profile_id: a.profile_id,
            profile_name: a.access_profiles?.name || '',
            profile_display_name: a.access_profiles?.display_name || '',
          }));

        return {
          id: profile.user_id,
          email: profile.email || '',
          display_name: profile.display_name,
          organization: profile.organization,
          role: profile.role,
          is_active: profile.is_active ?? true,
          last_login_at: profile.last_login_at,
          created_at: profile.created_at,
          user_roles: userRoles,
          access_profiles: userAccessProfiles,
        };
      });

      setUsers(usersWithData);
    } catch (error) {
      console.error('Error loading users:', error);
      toast.error(t('admin.users.loadError'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  // Load access profiles
  const loadAccessProfiles = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('access_profiles')
        .select('*')
        .eq('is_active', true)
        .order('display_name');

      if (error) throw error;

      setAccessProfiles((data || []).map(p => ({
        ...p,
        permissions: (p.permissions as Record<string, boolean>) || {},
      })));
    } catch (error) {
      console.error('Error loading access profiles:', error);
    }
  }, []);

  // Filter users
  const filteredUsers = users.filter(u => {
    if (filters.status === 'active' && !u.is_active) return false;
    if (filters.status === 'inactive' && u.is_active) return false;
    
    if (filters.role && !u.user_roles.some(r => r.role === filters.role)) return false;
    
    if (filters.organization && u.organization !== filters.organization) return false;
    
    if (filters.search) {
      const search = filters.search.toLowerCase();
      const matches = 
        u.email.toLowerCase().includes(search) ||
        u.display_name?.toLowerCase().includes(search) ||
        u.organization?.toLowerCase().includes(search);
      if (!matches) return false;
    }

    // Filter by creation date range
    if (filters.createdFrom) {
      const created = new Date(u.created_at);
      if (created < filters.createdFrom) return false;
    }

    if (filters.createdTo) {
      const created = new Date(u.created_at);
      const endOfDay = new Date(filters.createdTo);
      endOfDay.setHours(23, 59, 59, 999);
      if (created > endOfDay) return false;
    }

    // Filter by last login date range
    if (filters.lastLoginFrom) {
      if (!u.last_login_at) return false;
      const lastLogin = new Date(u.last_login_at);
      if (lastLogin < filters.lastLoginFrom) return false;
    }

    if (filters.lastLoginTo) {
      if (!u.last_login_at) return false;
      const lastLogin = new Date(u.last_login_at);
      const endOfDay = new Date(filters.lastLoginTo);
      endOfDay.setHours(23, 59, 59, 999);
      if (lastLogin > endOfDay) return false;
    }

    // Filter by login status
    if (filters.loginStatus === 'logged' && !u.last_login_at) return false;
    if (filters.loginStatus === 'never' && u.last_login_at) return false;

    return true;
  });

  // Calculate pagination
  const totalItems = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pagination.pageSize));
  
  // Get paginated users
  const paginatedUsers = filteredUsers.slice(
    (pagination.page - 1) * pagination.pageSize,
    pagination.page * pagination.pageSize
  );

  // Update pagination when filters change
  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      page: 1,
      totalPages: Math.max(1, Math.ceil(filteredUsers.length / prev.pageSize)),
      totalItems: filteredUsers.length,
    }));
  }, [filters, filteredUsers.length]);

  // Pagination helpers
  const goToPage = (page: number) => {
    setPagination(prev => ({
      ...prev,
      page: Math.max(1, Math.min(page, totalPages)),
    }));
  };

  const setPageSize = (size: number) => {
    setPagination(prev => ({
      ...prev,
      pageSize: size,
      page: 1,
      totalPages: Math.max(1, Math.ceil(filteredUsers.length / size)),
    }));
  };

  // Log bulk action
  const logBulkAction = async (
    actionType: string,
    affectedUsers: string[],
    details: Record<string, unknown>
  ) => {
    try {
      await supabase.from('bulk_action_logs').insert({
        action_type: actionType,
        affected_users: affectedUsers,
        affected_count: affectedUsers.length,
        details: details as any,
        performed_by: user?.id || '',
      });
    } catch (error) {
      console.error('Error logging bulk action:', error);
    }
  };

  // Bulk activate/deactivate users
  const bulkToggleStatus = async (userIds: string[], activate: boolean): Promise<BulkActionResult> => {
    setActionInProgress(true);
    const errors: string[] = [];
    let affected = 0;

    try {
      for (const userId of userIds) {
        const updateData: Record<string, unknown> = {
          is_active: activate,
        };
        
        if (!activate) {
          updateData.deactivated_at = new Date().toISOString();
          updateData.deactivated_by = user?.id;
        } else {
          updateData.deactivated_at = null;
          updateData.deactivated_by = null;
        }
        
        const { error } = await supabase
          .from('profiles')
          .update(updateData)
          .eq('user_id', userId);

        if (error) {
          errors.push(`${userId}: ${error.message}`);
        } else {
          affected++;
        }
      }

      await logBulkAction(
        activate ? 'activate_users' : 'deactivate_users',
        userIds,
        { activate, affected, errors }
      );

      if (affected > 0) {
        toast.success(t('admin.users.bulk.statusSuccess', { count: affected }));
        await loadUsers();
      }

      return { success: errors.length === 0, affected, errors };
    } finally {
      setActionInProgress(false);
      setSelectedUserIds([]);
    }
  };

  // Bulk change role
  const bulkChangeRole = async (userIds: string[], newRole: 'admin' | 'moderator' | 'user'): Promise<BulkActionResult> => {
    setActionInProgress(true);
    const errors: string[] = [];
    let affected = 0;

    try {
      for (const userId of userIds) {
        // Delete existing role
        await supabase.from('user_roles').delete().eq('user_id', userId);

        // Insert new role
        const { error } = await supabase.from('user_roles').insert({
          user_id: userId,
          role: newRole,
        });

        if (error) {
          errors.push(`${userId}: ${error.message}`);
        } else {
          affected++;
        }
      }

      await logBulkAction('change_role', userIds, { newRole, affected, errors });

      if (affected > 0) {
        toast.success(t('admin.users.bulk.roleSuccess', { count: affected, role: newRole }));
        await loadUsers();
      }

      return { success: errors.length === 0, affected, errors };
    } finally {
      setActionInProgress(false);
      setSelectedUserIds([]);
    }
  };

  // Bulk assign access profile
  const bulkAssignProfile = async (userIds: string[], profileId: string): Promise<BulkActionResult> => {
    setActionInProgress(true);
    const errors: string[] = [];
    let affected = 0;

    try {
      const profile = accessProfiles.find(p => p.id === profileId);

      for (const userId of userIds) {
        const { error } = await supabase.from('user_access_profiles').upsert({
          user_id: userId,
          profile_id: profileId,
          assigned_by: user?.id,
          assigned_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id,profile_id',
        });

        if (error) {
          errors.push(`${userId}: ${error.message}`);
        } else {
          affected++;
        }
      }

      await logBulkAction('assign_profile', userIds, { 
        profileId, 
        profileName: profile?.display_name,
        affected, 
        errors 
      });

      if (affected > 0) {
        toast.success(t('admin.users.bulk.profileSuccess', { count: affected, profile: profile?.display_name }));
        await loadUsers();
      }

      return { success: errors.length === 0, affected, errors };
    } finally {
      setActionInProgress(false);
      setSelectedUserIds([]);
    }
  };

  // Bulk remove access profile
  const bulkRemoveProfile = async (userIds: string[], profileId: string): Promise<BulkActionResult> => {
    setActionInProgress(true);
    const errors: string[] = [];
    let affected = 0;

    try {
      for (const userId of userIds) {
        const { error } = await supabase
          .from('user_access_profiles')
          .delete()
          .eq('user_id', userId)
          .eq('profile_id', profileId);

        if (error) {
          errors.push(`${userId}: ${error.message}`);
        } else {
          affected++;
        }
      }

      await logBulkAction('remove_profile', userIds, { profileId, affected, errors });

      if (affected > 0) {
        toast.success(t('admin.users.bulk.profileRemoved', { count: affected }));
        await loadUsers();
      }

      return { success: errors.length === 0, affected, errors };
    } finally {
      setActionInProgress(false);
      setSelectedUserIds([]);
    }
  };

  // Bulk delete users (soft delete - just deactivate)
  const bulkDeleteUsers = async (userIds: string[]): Promise<BulkActionResult> => {
    // For safety, we just deactivate instead of hard delete
    return bulkToggleStatus(userIds, false);
  };

  // Export users to CSV
  const exportUsersToCSV = (userIds?: string[]) => {
    const usersToExport = userIds 
      ? users.filter(u => userIds.includes(u.id))
      : filteredUsers;

    const headers = ['Email', 'Nome', 'Organização', 'Role', 'Status', 'Último Login', 'Criado em', 'Perfis'];
    const rows = usersToExport.map(u => [
      u.email,
      u.display_name || '',
      u.organization || '',
      u.user_roles.map(r => r.role).join(', ') || 'user',
      u.is_active ? 'Ativo' : 'Inativo',
      u.last_login_at ? new Date(u.last_login_at).toLocaleString() : 'Nunca',
      new Date(u.created_at).toLocaleString(),
      u.access_profiles.map(p => p.profile_display_name).join(', '),
    ]);

    const csv = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    toast.success(t('admin.users.exportSuccess', { count: usersToExport.length }));
  };

  // Selection helpers
  const selectAll = () => setSelectedUserIds(filteredUsers.map(u => u.id));
  const selectPage = () => setSelectedUserIds(paginatedUsers.map(u => u.id));
  const clearSelection = () => setSelectedUserIds([]);
  const toggleSelection = (userId: string) => {
    setSelectedUserIds(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  // Get unique organizations for filter
  const organizations = [...new Set(users.map(u => u.organization).filter(Boolean))] as string[];

  useEffect(() => {
    loadUsers();
    loadAccessProfiles();
  }, [loadUsers, loadAccessProfiles]);

  return {
    users: paginatedUsers,
    filteredUsers,
    allUsers: users,
    accessProfiles,
    loading,
    selectedUserIds,
    filters,
    setFilters,
    actionInProgress,
    organizations,
    // Pagination
    pagination: {
      ...pagination,
      totalPages,
      totalItems,
    },
    goToPage,
    setPageSize,
    // Selection
    selectAll,
    selectPage,
    clearSelection,
    toggleSelection,
    // Bulk actions
    bulkToggleStatus,
    bulkChangeRole,
    bulkAssignProfile,
    bulkRemoveProfile,
    bulkDeleteUsers,
    exportUsersToCSV,
    // Reload
    refetch: loadUsers,
  };
}
