import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Hash,
  BarChart2,
  TrendingUp,
  PieChart,
  Radar,
  AreaChart,
  AlertTriangle,
  Map,
  Filter,
  Layers,
  CalendarRange,
  Activity,
  GripVertical,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  DashboardComponentType,
  DashboardLayoutConfig,
  DashboardFiltersConfig,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface LivePreviewPanelProps {
  name: string;
  color: string;
  layoutConfig: DashboardLayoutConfig;
  filtersConfig: DashboardFiltersConfig;
  components: DashboardComponent[];
}

// Icon mapping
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

// Mock visualization for each category
function MockVisualization({ type }: { type: DashboardComponentType }) {
  const meta = COMPONENT_TYPE_METADATA[type];
  const Icon = componentIcons[type];

  switch (meta.category) {
    case 'kpi':
      return (
        <div className="flex flex-col items-center justify-center h-full gap-1 py-2">
          <div className="text-2xl font-bold">87%</div>
          <div className="text-xs text-muted-foreground">Score Geral</div>
        </div>
      );
    case 'chart':
      return (
        <div className="flex items-end justify-center gap-1 h-full py-3">
          {[35, 55, 42, 68, 52, 75, 60].map((h, i) => (
            <motion.div
              key={i}
              initial={{ height: 0 }}
              animate={{ height: `${h}%` }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              className="w-2 bg-primary/40 rounded-t"
            />
          ))}
        </div>
      );
    case 'list':
      return (
        <div className="flex flex-col gap-1.5 h-full justify-center px-2 py-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-orange-500/60" />
              <div className="h-2 flex-1 bg-muted-foreground/20 rounded" />
            </div>
          ))}
        </div>
      );
    case 'control':
      return (
        <div className="flex items-center justify-center h-full gap-2 py-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <div className="h-6 w-24 bg-muted rounded border" />
        </div>
      );
    default:
      return <Icon className="h-6 w-6 text-muted-foreground" />;
  }
}

// Component preview card
function ComponentPreview({ 
  component, 
  index 
}: { 
  component: DashboardComponent; 
  index: number;
}) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];
  
  if (!component.isVisible) return null;
  
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ delay: index * 0.03, duration: 0.2 }}
      className={cn(
        'rounded-lg border bg-card overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-shadow'
      )}
      style={{ 
        gridColumn: `span ${component.width}`,
        gridRow: `span ${component.height}`,
      }}
    >
      {/* Mini header */}
      <div className="flex items-center gap-1.5 px-2 py-1 border-b bg-muted/30">
        <Icon className="h-3 w-3 text-muted-foreground" />
        <span className="text-[10px] font-medium truncate flex-1">
          {component.title || t(meta.labelKey, component.componentType)}
        </span>
        <Badge 
          variant="secondary" 
          className={cn("text-[8px] px-1 py-0 h-3", categoryColors[meta.category])}
        >
          {meta.category}
        </Badge>
      </div>
      
      {/* Content */}
      <div className="flex-1 min-h-[50px]">
        <MockVisualization type={component.componentType} />
      </div>
    </motion.div>
  );
}

// Filter bar mock
function FilterBarMock({ filtersConfig }: { filtersConfig: DashboardFiltersConfig }) {
  const hasFilters = filtersConfig.showDomainSwitcher || 
                     filtersConfig.showFrameworkSelector || 
                     filtersConfig.showExport;
  
  if (!hasFilters) return null;
  
  return (
    <div className="flex items-center gap-2 p-2 rounded-lg border bg-muted/30 mb-3">
      {filtersConfig.showDomainSwitcher && (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-card border text-xs">
          <Layers className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground text-[10px]">Domínio</span>
        </div>
      )}
      {filtersConfig.showFrameworkSelector && (
        <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-card border text-xs">
          <Filter className="h-3 w-3 text-muted-foreground" />
          <span className="text-muted-foreground text-[10px]">Frameworks</span>
        </div>
      )}
      {filtersConfig.showExport && (
        <div className="ml-auto flex items-center gap-1.5 px-2 py-1 rounded bg-card border text-xs">
          <span className="text-muted-foreground text-[10px]">
            {filtersConfig.exportFormat?.toUpperCase() || 'HTML'}
          </span>
        </div>
      )}
    </div>
  );
}

export function LivePreviewPanel({
  name,
  color,
  layoutConfig,
  filtersConfig,
  components,
}: LivePreviewPanelProps) {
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
    <Card className="h-full flex flex-col overflow-hidden border-2">
      {/* Header */}
      <CardHeader className={cn("py-2 px-3 border-b flex-row items-center gap-2", colorClass)}>
        <Activity className="h-4 w-4" />
        <CardTitle className="text-sm flex-1">
          {name || t('admin.dashboards.preview.untitled', 'Dashboard sem nome')}
        </CardTitle>
        <Badge variant="outline" className="text-[10px]">
          Preview ao vivo
        </Badge>
      </CardHeader>
      
      {/* Content */}
      <CardContent className="flex-1 p-3 overflow-auto bg-muted/10">
        <FilterBarMock filtersConfig={filtersConfig} />
        
        {visibleComponents.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[150px] text-center border-2 border-dashed rounded-lg">
            <Activity className="h-10 w-10 text-muted-foreground/20 mb-3" />
            <p className="text-sm text-muted-foreground font-medium">
              {t('admin.dashboards.preview.noComponents', 'Nenhum componente')}
            </p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              Adicione componentes para ver o preview
            </p>
          </div>
        ) : (
          <div style={gridStyle}>
            <AnimatePresence mode="popLayout">
              {visibleComponents
                .sort((a, b) => a.positionRow - b.positionRow || a.positionCol - b.positionCol)
                .map((component, index) => (
                  <ComponentPreview
                    key={component.id || `preview-${index}`}
                    component={component}
                    index={index}
                  />
                ))}
            </AnimatePresence>
          </div>
        )}
      </CardContent>
      
      {/* Footer */}
      <div className="px-3 py-2 border-t bg-muted/30 flex items-center justify-between text-[10px] text-muted-foreground">
        <span>{layoutConfig.columns} colunas • gap {layoutConfig.gap}px</span>
        <span>{visibleComponents.length} componentes</span>
      </div>
    </Card>
  );
}
