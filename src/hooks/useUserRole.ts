import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';

type AppRole = 'admin' | 'moderator' | 'user';

interface UserRoleState {
  roles: AppRole[];
  isAdmin: boolean;
  isModerator: boolean;
  loading: boolean;
  error: string | null;
}

export function useUserRole() {
  const { user, loading: authLoading } = useAuth();
  const [state, setState] = useState<UserRoleState>({
    roles: [],
    isAdmin: false,
    isModerator: false,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      setState({
        roles: [],
        isAdmin: false,
        isModerator: false,
        loading: false,
        error: null,
      });
      return;
    }

    const fetchRoles = async () => {
      try {
        const { data, error } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id);

        if (error) {
          console.error('Error fetching user roles:', error);
          setState(prev => ({
            ...prev,
            loading: false,
            error: error.message,
          }));
          return;
        }

        const roles = (data || []).map(r => r.role as AppRole);
        setState({
          roles,
          isAdmin: roles.includes('admin'),
          isModerator: roles.includes('moderator'),
          loading: false,
          error: null,
        });
      } catch (err) {
        console.error('Error in fetchRoles:', err);
        setState(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to fetch roles',
        }));
      }
    };

    fetchRoles();
  }, [user, authLoading]);

  const hasRole = (role: AppRole): boolean => {
    return state.roles.includes(role);
  };

  const hasAnyRole = (roles: AppRole[]): boolean => {
    return roles.some(role => state.roles.includes(role));
  };

  return {
    ...state,
    hasRole,
    hasAnyRole,
  };
}
