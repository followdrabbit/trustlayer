import { DashboardComponentType, DashboardLayoutConfig, DashboardFiltersConfig } from './dashboardConfig';

export interface DashboardTemplateComponent {
  componentType: DashboardComponentType;
  title?: string;
  titleI18nKey?: string;
  width: number;
  height: number;
  positionRow: number;
  positionCol: number;
}

export interface DashboardTemplate {
  id: string;
  nameKey: string;
  descriptionKey: string;
  icon: string;
  color: string;
  category: 'executive' | 'operational' | 'technical' | 'minimal';
  layoutConfig: DashboardLayoutConfig;
  filtersConfig: DashboardFiltersConfig;
  components: DashboardTemplateComponent[];
}

export const DASHBOARD_TEMPLATES: DashboardTemplate[] = [
  {
    id: 'blank',
    nameKey: 'admin.dashboards.templates.blank.name',
    descriptionKey: 'admin.dashboards.templates.blank.description',
    icon: 'layout-dashboard',
    color: 'primary',
    category: 'minimal',
    layoutConfig: { columns: 2, gap: 6 },
    filtersConfig: {
      showDomainSwitcher: true,
      showFrameworkSelector: true,
      showExport: true,
      exportFormat: 'html',
    },
    components: [],
  },
  {
    id: 'executive',
    nameKey: 'admin.dashboards.templates.executive.name',
    descriptionKey: 'admin.dashboards.templates.executive.description',
    icon: 'briefcase',
    color: 'blue',
    category: 'executive',
    layoutConfig: { columns: 2, gap: 6 },
    filtersConfig: {
      showDomainSwitcher: true,
      showFrameworkSelector: false,
      showExport: true,
      exportFormat: 'pdf',
    },
    components: [
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 0 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 1 },
      { componentType: 'maturity_trend', width: 2, height: 1, positionRow: 1, positionCol: 0 },
      { componentType: 'chart_pie', width: 1, height: 1, positionRow: 2, positionCol: 0 },
      { componentType: 'gaps_list', width: 1, height: 1, positionRow: 2, positionCol: 1 },
    ],
  },
  {
    id: 'grc',
    nameKey: 'admin.dashboards.templates.grc.name',
    descriptionKey: 'admin.dashboards.templates.grc.description',
    icon: 'shield',
    color: 'green',
    category: 'operational',
    layoutConfig: { columns: 2, gap: 6 },
    filtersConfig: {
      showDomainSwitcher: true,
      showFrameworkSelector: true,
      showExport: true,
      exportFormat: 'xlsx',
    },
    components: [
      { componentType: 'framework_selector', width: 2, height: 1, positionRow: 0, positionCol: 0 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 1, positionCol: 0 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 1, positionCol: 1 },
      { componentType: 'chart_radar', width: 1, height: 1, positionRow: 2, positionCol: 0 },
      { componentType: 'period_comparison', width: 1, height: 1, positionRow: 2, positionCol: 1 },
      { componentType: 'gaps_list', width: 2, height: 1, positionRow: 3, positionCol: 0 },
      { componentType: 'roadmap_grid', width: 2, height: 1, positionRow: 4, positionCol: 0 },
    ],
  },
  {
    id: 'specialist',
    nameKey: 'admin.dashboards.templates.specialist.name',
    descriptionKey: 'admin.dashboards.templates.specialist.description',
    icon: 'wrench',
    color: 'purple',
    category: 'technical',
    layoutConfig: { columns: 3, gap: 6 },
    filtersConfig: {
      showDomainSwitcher: true,
      showFrameworkSelector: true,
      showExport: true,
      exportFormat: 'html',
    },
    components: [
      { componentType: 'domain_switcher', width: 1, height: 1, positionRow: 0, positionCol: 0 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 1 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 2 },
      { componentType: 'domain_indicators', width: 2, height: 1, positionRow: 1, positionCol: 0 },
      { componentType: 'chart_bar', width: 1, height: 1, positionRow: 1, positionCol: 2 },
      { componentType: 'maturity_trend', width: 3, height: 1, positionRow: 2, positionCol: 0 },
      { componentType: 'gaps_list', width: 2, height: 1, positionRow: 3, positionCol: 0 },
      { componentType: 'chart_pie', width: 1, height: 1, positionRow: 3, positionCol: 2 },
    ],
  },
  {
    id: 'kpi-focused',
    nameKey: 'admin.dashboards.templates.kpiFocused.name',
    descriptionKey: 'admin.dashboards.templates.kpiFocused.description',
    icon: 'gauge',
    color: 'orange',
    category: 'executive',
    layoutConfig: { columns: 4, gap: 4 },
    filtersConfig: {
      showDomainSwitcher: true,
      showFrameworkSelector: false,
      showExport: true,
      exportFormat: 'pdf',
    },
    components: [
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 0 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 1 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 2 },
      { componentType: 'kpi_card', width: 1, height: 1, positionRow: 0, positionCol: 3 },
      { componentType: 'maturity_trend', width: 4, height: 1, positionRow: 1, positionCol: 0 },
      { componentType: 'period_comparison', width: 2, height: 1, positionRow: 2, positionCol: 0 },
      { componentType: 'chart_area', width: 2, height: 1, positionRow: 2, positionCol: 2 },
    ],
  },
  {
    id: 'analytics',
    nameKey: 'admin.dashboards.templates.analytics.name',
    descriptionKey: 'admin.dashboards.templates.analytics.description',
    icon: 'chart-bar',
    color: 'cyan',
    category: 'technical',
    layoutConfig: { columns: 2, gap: 6 },
    filtersConfig: {
      showDomainSwitcher: true,
      showFrameworkSelector: true,
      showExport: true,
      exportFormat: 'xlsx',
    },
    components: [
      { componentType: 'chart_bar', width: 1, height: 1, positionRow: 0, positionCol: 0 },
      { componentType: 'chart_line', width: 1, height: 1, positionRow: 0, positionCol: 1 },
      { componentType: 'chart_pie', width: 1, height: 1, positionRow: 1, positionCol: 0 },
      { componentType: 'chart_radar', width: 1, height: 1, positionRow: 1, positionCol: 1 },
      { componentType: 'chart_area', width: 2, height: 1, positionRow: 2, positionCol: 0 },
      { componentType: 'domain_indicators', width: 2, height: 1, positionRow: 3, positionCol: 0 },
    ],
  },
];

export const TEMPLATE_CATEGORIES = [
  { id: 'all', labelKey: 'admin.dashboards.templates.categories.all' },
  { id: 'executive', labelKey: 'admin.dashboards.templates.categories.executive' },
  { id: 'operational', labelKey: 'admin.dashboards.templates.categories.operational' },
  { id: 'technical', labelKey: 'admin.dashboards.templates.categories.technical' },
  { id: 'minimal', labelKey: 'admin.dashboards.templates.categories.minimal' },
] as const;

export function getTemplateById(id: string): DashboardTemplate | undefined {
  return DASHBOARD_TEMPLATES.find(t => t.id === id);
}

export function getTemplatesByCategory(category: string): DashboardTemplate[] {
  if (category === 'all') return DASHBOARD_TEMPLATES;
  return DASHBOARD_TEMPLATES.filter(t => t.category === category);
}
