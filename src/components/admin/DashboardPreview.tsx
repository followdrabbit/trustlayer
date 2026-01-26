import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  BarChart2,
  TrendingUp,
  PieChart,
  Activity,
  AlertTriangle,
  Map,
  Filter,
  Layers,
  CalendarRange,
  Hash,
  Radar,
  AreaChart,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  DashboardComponentType,
  DashboardLayoutConfig,
  DashboardFiltersConfig,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface DashboardPreviewProps {
  name: string;
  color: string;
  layoutConfig: DashboardLayoutConfig;
  filtersConfig: DashboardFiltersConfig;
  components: DashboardComponent[];
}

// Icon mapping for component types
const componentIcons: Record<DashboardComponentType, React.ElementType> = {
  kpi_card: Hash,
  chart_bar: BarChart2,
  chart_line: TrendingUp,
  chart_pie: PieChart,
  chart_radar: Radar,
  chart_area: AreaChart,
  gaps_list: AlertTriangle,
  roadmap_grid: Map,
  framework_selector: Filter,
  domain_switcher: Layers,
  period_comparison: CalendarRange,
  maturity_trend: TrendingUp,
  domain_indicators: Activity,
};

// Color mapping for preview
const colorClasses: Record<string, string> = {
  primary: 'bg-primary/10 border-primary/20 text-primary',
  blue: 'bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400',
  green: 'bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400',
  purple: 'bg-purple-500/10 border-purple-500/20 text-purple-600 dark:text-purple-400',
  orange: 'bg-orange-500/10 border-orange-500/20 text-orange-600 dark:text-orange-400',
  red: 'bg-destructive/10 border-destructive/20 text-destructive',
  yellow: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600 dark:text-yellow-400',
  pink: 'bg-pink-500/10 border-pink-500/20 text-pink-600 dark:text-pink-400',
  cyan: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-600 dark:text-cyan-400',
  indigo: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-600 dark:text-indigo-400',
};

const categoryColors: Record<string, string> = {
  kpi: 'bg-blue-500/20 text-blue-600 dark:text-blue-400',
  chart: 'bg-green-500/20 text-green-600 dark:text-green-400',
  list: 'bg-orange-500/20 text-orange-600 dark:text-orange-400',
  control: 'bg-purple-500/20 text-purple-600 dark:text-purple-400',
};

// Mock content for different component types
function ComponentPreviewContent({ 
  type, 
  width, 
  height 
}: { 
  type: DashboardComponentType; 
  width: number;
  height: number;
}) {
  const Icon = componentIcons[type];
  const meta = COMPONENT_TYPE_METADATA[type];
  const isSmall = width === 1 && height === 1;
  
  switch (meta.category) {
    case 'kpi':
      return (
        <div className="flex flex-col items-center justify-center h-full gap-1">
          <Icon className={cn("text-muted-foreground", isSmall ? "h-5 w-5" : "h-6 w-6")} />
          <div className={cn("font-bold", isSmall ? "text-lg" : "text-2xl")}>85%</div>
          <div className="text-xs text-muted-foreground">Score</div>
        </div>
      );
    case 'chart':
      return (
        <div className="flex items-center justify-center h-full">
          <div className="flex items-end gap-1 h-12">
            {[40, 65, 45, 80, 55, 70].slice(0, isSmall ? 4 : 6).map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: i * 0.05, duration: 0.3 }}
                className="w-3 bg-primary/40 rounded-t"
              />
            ))}
          </div>
        </div>
      );
    case 'list':
      return (
        <div className="flex flex-col gap-1 h-full justify-center px-2">
          {[1, 2, 3].slice(0, isSmall ? 2 : 3).map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
              <Skeleton className="h-2 flex-1" />
            </div>
          ))}
        </div>
      );
    case 'control':
      return (
        <div className="flex items-center justify-center h-full gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <Skeleton className="h-6 w-20 rounded" />
        </div>
      );
    default:
      return <Icon className="h-6 w-6 text-muted-foreground" />;
  }
}

// Single component preview card
function ComponentPreviewCard({ 
  component, 
  dashboardColor 
}: { 
  component: DashboardComponent; 
  dashboardColor: string;
}) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];
  
  if (!component.isVisible) {
    return null;
  }
  
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={cn(
        'rounded-lg border bg-card overflow-hidden flex flex-col',
        component.height > 1 ? 'row-span-2' : ''
      )}
      style={{ 
        gridColumn: `span ${component.width}`,
        gridRow: `span ${component.height}`,
        minHeight: component.height * 60,
      }}
    >
      <div className="flex items-center gap-2 px-2 py-1.5 border-b bg-muted/30">
        <Icon className="h-3 w-3 text-muted-foreground" />
        <span className="text-xs font-medium truncate flex-1">
          {component.title || t(meta.labelKey, component.componentType)}
        </span>
        <Badge variant="secondary" className={cn("text-[10px] px-1 py-0", categoryColors[meta.category])}>
          {meta.category}
        </Badge>
      </div>
      <div className="flex-1 p-2">
        <ComponentPreviewContent 
          type={component.componentType} 
          width={component.width}
          height={component.height}
        />
      </div>
    </motion.div>
  );
}

// Filter bar preview
function FilterBarPreview({ 
  filtersConfig, 
  dashboardColor 
}: { 
  filtersConfig: DashboardFiltersConfig;
  dashboardColor: string;
}) {
  const { t } = useTranslation();
  
  const hasFilters = filtersConfig.showDomainSwitcher || 
                     filtersConfig.showFrameworkSelector || 
                     filtersConfig.showExport;
  
  if (!hasFilters) return null;
  
  return (
    <div className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30 mb-3">
      {filtersConfig.showDomainSwitcher && (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-card border text-xs">
          <Layers className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground">Domínio</span>
        </div>
      )}
      {filtersConfig.showFrameworkSelector && (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-card border text-xs">
          <Filter className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground">Frameworks</span>
        </div>
      )}
      {filtersConfig.showExport && (
        <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded bg-card border text-xs">
          <span className="text-muted-foreground">
            Exportar {filtersConfig.exportFormat?.toUpperCase() || 'HTML'}
          </span>
        </div>
      )}
    </div>
  );
}

export function DashboardPreview({
  name,
  color,
  layoutConfig,
  filtersConfig,
  components,
}: DashboardPreviewProps) {
  const { t } = useTranslation();
  
  const visibleComponents = useMemo(
    () => components.filter(c => c.isVisible),
    [components]
  );
  
  const gridStyle = useMemo(() => ({
    display: 'grid',
    gridTemplateColumns: `repeat(${layoutConfig.columns}, minmax(0, 1fr))`,
    gap: `${layoutConfig.gap}px`,
  }), [layoutConfig]);
  
  const colorClass = colorClasses[color] || colorClasses.primary;
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className={cn("py-3 border-b", colorClass)}>
        <CardTitle className="text-sm flex items-center gap-2">
          <Activity className="h-4 w-4" />
          {name || t('admin.dashboards.preview.untitled', 'Dashboard sem nome')}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3">
        <FilterBarPreview filtersConfig={filtersConfig} dashboardColor={color} />
        
        {visibleComponents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center border-2 border-dashed rounded-lg">
            <Activity className="h-8 w-8 text-muted-foreground/30 mb-2" />
            <p className="text-sm text-muted-foreground">
              {t('admin.dashboards.preview.noComponents', 'Adicione componentes para visualizar o preview')}
            </p>
          </div>
        ) : (
          <div style={gridStyle}>
            {visibleComponents
              .sort((a, b) => a.positionRow - b.positionRow || a.positionCol - b.positionCol)
              .map((component, index) => (
                <ComponentPreviewCard
                  key={component.id || `preview-${index}`}
                  component={component}
                  dashboardColor={color}
                />
              ))}
          </div>
        )}
        
        <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
          <span>{layoutConfig.columns} colunas • gap {layoutConfig.gap}px</span>
          <span>{visibleComponents.length} componentes visíveis</span>
        </div>
      </CardContent>
    </Card>
  );
}
