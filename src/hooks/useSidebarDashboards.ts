import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Json } from '@/integrations/supabase/types';

export interface SidebarDashboard {
  id: string;
  dashboardKey: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  isSystem: boolean;
  isEnabled: boolean;
  displayOrder: number;
}

// Parse JSON config safely
function parseJsonConfig<T>(json: Json | null | undefined, defaultValue: T): T {
  if (!json) return defaultValue;
  if (typeof json === 'object') return json as T;
  return defaultValue;
}

export function useSidebarDashboards() {
  const [dashboards, setDashboards] = useState<SidebarDashboard[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchDashboards = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('custom_dashboards')
        .select('id, dashboard_key, name, description, icon, color, is_system, is_enabled, display_order')
        .eq('is_enabled', true)
        .order('display_order', { ascending: true });

      if (fetchError) {
        throw fetchError;
      }

      const transformedDashboards: SidebarDashboard[] = (data || []).map(row => ({
        id: row.id,
        dashboardKey: row.dashboard_key,
        name: row.name,
        description: row.description || undefined,
        icon: row.icon,
        color: row.color,
        isSystem: row.is_system,
        isEnabled: row.is_enabled,
        displayOrder: row.display_order,
      }));

      setDashboards(transformedDashboards);
    } catch (err) {
      console.error('Error fetching sidebar dashboards:', err);
      setError(err instanceof Error ? err : new Error('Failed to fetch dashboards'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboards();
  }, [fetchDashboards]);

  // Subscribe to realtime changes
  useEffect(() => {
    const channel = supabase
      .channel('sidebar-dashboards-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'custom_dashboards',
        },
        () => {
          // Refetch dashboards when any change occurs
          fetchDashboards();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchDashboards]);

  return {
    dashboards,
    isLoading,
    error,
    refetch: fetchDashboards,
  };
}
