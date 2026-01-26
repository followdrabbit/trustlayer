import { useState, useEffect, useCallback } from 'react';
import { 
  CustomDashboard, 
  DashboardComponent,
  DashboardAccessProfile,
  getAllDashboards, 
  getDashboardWithComponents,
  createDashboard,
  updateDashboard,
  deleteDashboard,
  addDashboardComponent,
  updateDashboardComponent,
  deleteDashboardComponent,
  getDashboardAccessProfiles,
  setDashboardAccess,
  removeDashboardAccess,
} from '@/lib/dashboardConfig';

export function useDashboardConfig() {
  const [dashboards, setDashboards] = useState<CustomDashboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboards = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getAllDashboards();
      setDashboards(data);
    } catch (err) {
      setError('Failed to load dashboards');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboards();
  }, [loadDashboards]);

  const handleCreateDashboard = useCallback(async (
    dashboard: Omit<CustomDashboard, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const result = await createDashboard(dashboard);
    if (result) {
      await loadDashboards();
      return result;
    }
    return null;
  }, [loadDashboards]);

  const handleUpdateDashboard = useCallback(async (
    id: string, 
    updates: Partial<CustomDashboard>
  ) => {
    const success = await updateDashboard(id, updates);
    if (success) {
      await loadDashboards();
    }
    return success;
  }, [loadDashboards]);

  const handleDeleteDashboard = useCallback(async (id: string) => {
    const success = await deleteDashboard(id);
    if (success) {
      await loadDashboards();
    }
    return success;
  }, [loadDashboards]);

  return {
    dashboards,
    loading,
    error,
    reload: loadDashboards,
    createDashboard: handleCreateDashboard,
    updateDashboard: handleUpdateDashboard,
    deleteDashboard: handleDeleteDashboard,
  };
}

export function useDashboardDetail(dashboardKey: string | null) {
  const [dashboard, setDashboard] = useState<CustomDashboard | null>(null);
  const [accessProfiles, setAccessProfiles] = useState<DashboardAccessProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (!dashboardKey) {
      setDashboard(null);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);
    try {
      const data = await getDashboardWithComponents(dashboardKey);
      setDashboard(data);
      
      if (data) {
        const profiles = await getDashboardAccessProfiles(data.id);
        setAccessProfiles(profiles);
      }
    } catch (err) {
      setError('Failed to load dashboard');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [dashboardKey]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleAddComponent = useCallback(async (
    component: Omit<DashboardComponent, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const result = await addDashboardComponent(component);
    if (result) {
      await loadDashboard();
      return result;
    }
    return null;
  }, [loadDashboard]);

  const handleUpdateComponent = useCallback(async (
    id: string, 
    updates: Partial<DashboardComponent>
  ) => {
    const success = await updateDashboardComponent(id, updates);
    if (success) {
      await loadDashboard();
    }
    return success;
  }, [loadDashboard]);

  const handleDeleteComponent = useCallback(async (id: string) => {
    const success = await deleteDashboardComponent(id);
    if (success) {
      await loadDashboard();
    }
    return success;
  }, [loadDashboard]);

  const handleSetAccess = useCallback(async (
    profileId: string, 
    canView: boolean, 
    canExport: boolean
  ) => {
    if (!dashboard) return false;
    const success = await setDashboardAccess(dashboard.id, profileId, canView, canExport);
    if (success) {
      const profiles = await getDashboardAccessProfiles(dashboard.id);
      setAccessProfiles(profiles);
    }
    return success;
  }, [dashboard]);

  const handleRemoveAccess = useCallback(async (profileId: string) => {
    if (!dashboard) return false;
    const success = await removeDashboardAccess(dashboard.id, profileId);
    if (success) {
      const profiles = await getDashboardAccessProfiles(dashboard.id);
      setAccessProfiles(profiles);
    }
    return success;
  }, [dashboard]);

  return {
    dashboard,
    accessProfiles,
    loading,
    error,
    reload: loadDashboard,
    addComponent: handleAddComponent,
    updateComponent: handleUpdateComponent,
    deleteComponent: handleDeleteComponent,
    setAccess: handleSetAccess,
    removeAccess: handleRemoveAccess,
  };
}
