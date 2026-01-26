import { supabase } from '@/integrations/supabase/client';
import { Json } from '@/integrations/supabase/types';

export type DashboardComponentType = 
  | 'kpi_card'
  | 'chart_bar'
  | 'chart_line'
  | 'chart_pie'
  | 'chart_radar'
  | 'chart_area'
  | 'gaps_list'
  | 'roadmap_grid'
  | 'framework_selector'
  | 'domain_switcher'
  | 'period_comparison'
  | 'maturity_trend'
  | 'domain_indicators';

export interface DashboardLayoutConfig {
  columns: number;
  gap: number;
}

export interface DashboardFiltersConfig {
  showDomainSwitcher: boolean;
  showFrameworkSelector: boolean;
  showExport: boolean;
  exportFormat?: 'html' | 'xlsx' | 'pdf';
}

export interface DashboardComponent {
  id: string;
  dashboardId: string;
  componentType: DashboardComponentType;
  title?: string;
  titleI18nKey?: string;
  config: Record<string, unknown>;
  positionRow: number;
  positionCol: number;
  width: number;
  height: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CustomDashboard {
  id: string;
  dashboardKey: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  isSystem: boolean;
  isEnabled: boolean;
  displayOrder: number;
  layoutConfig: DashboardLayoutConfig;
  filtersConfig: DashboardFiltersConfig;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
  components?: DashboardComponent[];
}

export interface DashboardAccessProfile {
  id: string;
  dashboardId: string;
  profileId: string;
  canView: boolean;
  canExport: boolean;
  createdAt: string;
}

// Component type metadata for UI
export const COMPONENT_TYPE_METADATA: Record<DashboardComponentType, {
  labelKey: string;
  icon: string;
  category: 'kpi' | 'chart' | 'list' | 'control';
  defaultWidth: number;
  defaultHeight: number;
}> = {
  kpi_card: { labelKey: 'admin.dashboards.components.kpiCard', icon: 'hash', category: 'kpi', defaultWidth: 1, defaultHeight: 1 },
  chart_bar: { labelKey: 'admin.dashboards.components.chartBar', icon: 'bar-chart-2', category: 'chart', defaultWidth: 2, defaultHeight: 1 },
  chart_line: { labelKey: 'admin.dashboards.components.chartLine', icon: 'trending-up', category: 'chart', defaultWidth: 2, defaultHeight: 1 },
  chart_pie: { labelKey: 'admin.dashboards.components.chartPie', icon: 'pie-chart', category: 'chart', defaultWidth: 1, defaultHeight: 1 },
  chart_radar: { labelKey: 'admin.dashboards.components.chartRadar', icon: 'radar', category: 'chart', defaultWidth: 1, defaultHeight: 1 },
  chart_area: { labelKey: 'admin.dashboards.components.chartArea', icon: 'area-chart', category: 'chart', defaultWidth: 2, defaultHeight: 1 },
  gaps_list: { labelKey: 'admin.dashboards.components.gapsList', icon: 'alert-triangle', category: 'list', defaultWidth: 2, defaultHeight: 1 },
  roadmap_grid: { labelKey: 'admin.dashboards.components.roadmapGrid', icon: 'map', category: 'list', defaultWidth: 2, defaultHeight: 1 },
  framework_selector: { labelKey: 'admin.dashboards.components.frameworkSelector', icon: 'filter', category: 'control', defaultWidth: 2, defaultHeight: 1 },
  domain_switcher: { labelKey: 'admin.dashboards.components.domainSwitcher', icon: 'layers', category: 'control', defaultWidth: 1, defaultHeight: 1 },
  period_comparison: { labelKey: 'admin.dashboards.components.periodComparison', icon: 'calendar-range', category: 'chart', defaultWidth: 2, defaultHeight: 1 },
  maturity_trend: { labelKey: 'admin.dashboards.components.maturityTrend', icon: 'trending-up', category: 'chart', defaultWidth: 2, defaultHeight: 1 },
  domain_indicators: { labelKey: 'admin.dashboards.components.domainIndicators', icon: 'activity', category: 'chart', defaultWidth: 2, defaultHeight: 1 },
};

// Available icons for dashboards
export const DASHBOARD_ICONS = [
  'layout-dashboard', 'briefcase', 'shield', 'wrench', 'chart-bar', 
  'pie-chart', 'trending-up', 'target', 'compass', 'gauge',
  'building-2', 'users', 'lock', 'eye', 'clipboard-check'
];

// Available colors for dashboards
export const DASHBOARD_COLORS = [
  'primary', 'blue', 'green', 'purple', 'orange', 'red', 'yellow', 'pink', 'cyan', 'indigo'
];

// Helper to parse JSON safely
function parseJsonConfig<T>(json: Json | null | undefined, defaultValue: T): T {
  if (!json) return defaultValue;
  if (typeof json === 'object') return json as T;
  return defaultValue;
}

// Transform database row to CustomDashboard
function transformDashboard(row: Record<string, unknown>): CustomDashboard {
  return {
    id: row.id as string,
    dashboardKey: row.dashboard_key as string,
    name: row.name as string,
    description: row.description as string | undefined,
    icon: row.icon as string,
    color: row.color as string,
    isSystem: row.is_system as boolean,
    isEnabled: row.is_enabled as boolean,
    displayOrder: row.display_order as number,
    layoutConfig: parseJsonConfig<DashboardLayoutConfig>(row.layout_config as Json, { columns: 2, gap: 6 }),
    filtersConfig: parseJsonConfig<DashboardFiltersConfig>(row.filters_config as Json, { 
      showDomainSwitcher: true, 
      showFrameworkSelector: true, 
      showExport: true 
    }),
    createdBy: row.created_by as string | undefined,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

// Transform database row to DashboardComponent
function transformComponent(row: Record<string, unknown>): DashboardComponent {
  return {
    id: row.id as string,
    dashboardId: row.dashboard_id as string,
    componentType: row.component_type as DashboardComponentType,
    title: row.title as string | undefined,
    titleI18nKey: row.title_i18n_key as string | undefined,
    config: parseJsonConfig<Record<string, unknown>>(row.config as Json, {}),
    positionRow: row.position_row as number,
    positionCol: row.position_col as number,
    width: row.width as number,
    height: row.height as number,
    isVisible: row.is_visible as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  };
}

// Fetch all dashboards
export async function getAllDashboards(): Promise<CustomDashboard[]> {
  const { data, error } = await supabase
    .from('custom_dashboards')
    .select('*')
    .order('display_order', { ascending: true });
  
  if (error) {
    console.error('Error fetching dashboards:', error);
    return [];
  }
  
  return (data || []).map(row => transformDashboard(row as Record<string, unknown>));
}

// Fetch single dashboard with components
export async function getDashboardWithComponents(dashboardKey: string): Promise<CustomDashboard | null> {
  const { data: dashboardData, error: dashboardError } = await supabase
    .from('custom_dashboards')
    .select('*')
    .eq('dashboard_key', dashboardKey)
    .single();
  
  if (dashboardError || !dashboardData) {
    console.error('Error fetching dashboard:', dashboardError);
    return null;
  }
  
  const dashboard = transformDashboard(dashboardData as Record<string, unknown>);
  
  const { data: componentsData, error: componentsError } = await supabase
    .from('dashboard_components')
    .select('*')
    .eq('dashboard_id', dashboard.id)
    .order('position_row', { ascending: true })
    .order('position_col', { ascending: true });
  
  if (componentsError) {
    console.error('Error fetching components:', componentsError);
  }
  
  dashboard.components = (componentsData || []).map(row => transformComponent(row as Record<string, unknown>));
  
  return dashboard;
}

// Create new dashboard
export async function createDashboard(dashboard: Omit<CustomDashboard, 'id' | 'createdAt' | 'updatedAt'>): Promise<CustomDashboard | null> {
  const { data, error } = await supabase
    .from('custom_dashboards')
    .insert({
      dashboard_key: dashboard.dashboardKey,
      name: dashboard.name,
      description: dashboard.description,
      icon: dashboard.icon,
      color: dashboard.color,
      is_system: dashboard.isSystem,
      is_enabled: dashboard.isEnabled,
      display_order: dashboard.displayOrder,
      layout_config: dashboard.layoutConfig as unknown as Json,
      filters_config: dashboard.filtersConfig as unknown as Json,
      created_by: dashboard.createdBy,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error creating dashboard:', error);
    return null;
  }
  
  return transformDashboard(data as Record<string, unknown>);
}

// Update dashboard
export async function updateDashboard(id: string, updates: Partial<CustomDashboard>): Promise<boolean> {
  const updateData: Record<string, unknown> = {};
  
  if (updates.name !== undefined) updateData.name = updates.name;
  if (updates.description !== undefined) updateData.description = updates.description;
  if (updates.icon !== undefined) updateData.icon = updates.icon;
  if (updates.color !== undefined) updateData.color = updates.color;
  if (updates.isEnabled !== undefined) updateData.is_enabled = updates.isEnabled;
  if (updates.displayOrder !== undefined) updateData.display_order = updates.displayOrder;
  if (updates.layoutConfig !== undefined) updateData.layout_config = updates.layoutConfig as unknown as Json;
  if (updates.filtersConfig !== undefined) updateData.filters_config = updates.filtersConfig as unknown as Json;
  
  const { error } = await supabase
    .from('custom_dashboards')
    .update(updateData)
    .eq('id', id);
  
  if (error) {
    console.error('Error updating dashboard:', error);
    return false;
  }
  
  return true;
}

// Delete dashboard (only non-system)
export async function deleteDashboard(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('custom_dashboards')
    .delete()
    .eq('id', id)
    .eq('is_system', false);
  
  if (error) {
    console.error('Error deleting dashboard:', error);
    return false;
  }
  
  return true;
}

// Add component to dashboard
export async function addDashboardComponent(component: Omit<DashboardComponent, 'id' | 'createdAt' | 'updatedAt'>): Promise<DashboardComponent | null> {
  const { data, error } = await supabase
    .from('dashboard_components')
    .insert({
      dashboard_id: component.dashboardId,
      component_type: component.componentType,
      title: component.title,
      title_i18n_key: component.titleI18nKey,
      config: component.config as unknown as Json,
      position_row: component.positionRow,
      position_col: component.positionCol,
      width: component.width,
      height: component.height,
      is_visible: component.isVisible,
    })
    .select()
    .single();
  
  if (error) {
    console.error('Error adding component:', error);
    return null;
  }
  
  return transformComponent(data as Record<string, unknown>);
}

// Update component
export async function updateDashboardComponent(id: string, updates: Partial<DashboardComponent>): Promise<boolean> {
  const updateData: Record<string, unknown> = {};
  
  if (updates.componentType !== undefined) updateData.component_type = updates.componentType;
  if (updates.title !== undefined) updateData.title = updates.title;
  if (updates.titleI18nKey !== undefined) updateData.title_i18n_key = updates.titleI18nKey;
  if (updates.config !== undefined) updateData.config = updates.config as unknown as Json;
  if (updates.positionRow !== undefined) updateData.position_row = updates.positionRow;
  if (updates.positionCol !== undefined) updateData.position_col = updates.positionCol;
  if (updates.width !== undefined) updateData.width = updates.width;
  if (updates.height !== undefined) updateData.height = updates.height;
  if (updates.isVisible !== undefined) updateData.is_visible = updates.isVisible;
  
  const { error } = await supabase
    .from('dashboard_components')
    .update(updateData)
    .eq('id', id);
  
  if (error) {
    console.error('Error updating component:', error);
    return false;
  }
  
  return true;
}

// Delete component
export async function deleteDashboardComponent(id: string): Promise<boolean> {
  const { error } = await supabase
    .from('dashboard_components')
    .delete()
    .eq('id', id);
  
  if (error) {
    console.error('Error deleting component:', error);
    return false;
  }
  
  return true;
}

// Get dashboard access profiles
export async function getDashboardAccessProfiles(dashboardId: string): Promise<DashboardAccessProfile[]> {
  const { data, error } = await supabase
    .from('dashboard_access_profiles')
    .select('*')
    .eq('dashboard_id', dashboardId);
  
  if (error) {
    console.error('Error fetching access profiles:', error);
    return [];
  }
  
  return (data || []).map(row => ({
    id: row.id,
    dashboardId: row.dashboard_id,
    profileId: row.profile_id,
    canView: row.can_view,
    canExport: row.can_export,
    createdAt: row.created_at,
  }));
}

// Set dashboard access for a profile
export async function setDashboardAccess(
  dashboardId: string, 
  profileId: string, 
  canView: boolean, 
  canExport: boolean
): Promise<boolean> {
  const { error } = await supabase
    .from('dashboard_access_profiles')
    .upsert({
      dashboard_id: dashboardId,
      profile_id: profileId,
      can_view: canView,
      can_export: canExport,
    }, {
      onConflict: 'dashboard_id,profile_id'
    });
  
  if (error) {
    console.error('Error setting dashboard access:', error);
    return false;
  }
  
  return true;
}

// Remove dashboard access for a profile
export async function removeDashboardAccess(dashboardId: string, profileId: string): Promise<boolean> {
  const { error } = await supabase
    .from('dashboard_access_profiles')
    .delete()
    .eq('dashboard_id', dashboardId)
    .eq('profile_id', profileId);
  
  if (error) {
    console.error('Error removing dashboard access:', error);
    return false;
  }
  
  return true;
}
