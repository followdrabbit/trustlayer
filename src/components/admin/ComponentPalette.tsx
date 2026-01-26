import { useState } from 'react';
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
  Plus,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { cn } from '@/lib/utils';
import {
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface ComponentPaletteProps {
  onAddComponent: (type: DashboardComponentType) => void;
  compact?: boolean;
}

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

const categoryConfig: Record<string, {
  icon: React.ElementType;
  labelKey: string;
  color: string;
  bgColor: string;
}> = {
  kpi: {
    icon: Hash,
    labelKey: 'admin.dashboards.categories.kpi',
    color: 'text-blue-600 dark:text-blue-400',
    bgColor: 'bg-blue-500/10 border-blue-500/20',
  },
  chart: {
    icon: BarChart2,
    labelKey: 'admin.dashboards.categories.chart',
    color: 'text-green-600 dark:text-green-400',
    bgColor: 'bg-green-500/10 border-green-500/20',
  },
  list: {
    icon: AlertTriangle,
    labelKey: 'admin.dashboards.categories.list',
    color: 'text-orange-600 dark:text-orange-400',
    bgColor: 'bg-orange-500/10 border-orange-500/20',
  },
  control: {
    icon: Layers,
    labelKey: 'admin.dashboards.categories.control',
    color: 'text-purple-600 dark:text-purple-400',
    bgColor: 'bg-purple-500/10 border-purple-500/20',
  },
};

const componentDescriptions: Record<DashboardComponentType, string> = {
  kpi_card: 'Exibe métricas numéricas em destaque',
  chart_bar: 'Gráfico de barras para comparações',
  chart_line: 'Gráfico de linhas para tendências',
  chart_pie: 'Gráfico de pizza para proporções',
  chart_radar: 'Gráfico radar para múltiplas dimensões',
  chart_area: 'Gráfico de área para volumes',
  gaps_list: 'Lista de gaps e vulnerabilidades',
  roadmap_grid: 'Roadmap de melhorias',
  framework_selector: 'Seletor de frameworks',
  domain_switcher: 'Alternador de domínios',
  period_comparison: 'Comparação entre períodos',
  maturity_trend: 'Tendência de maturidade',
  domain_indicators: 'Indicadores por domínio',
};

// Group components by category
const componentsByCategory = Object.entries(COMPONENT_TYPE_METADATA).reduce(
  (acc, [type, meta]) => {
    const category = meta.category;
    if (!acc[category]) acc[category] = [];
    acc[category].push(type as DashboardComponentType);
    return acc;
  },
  {} as Record<string, DashboardComponentType[]>
);

export function ComponentPalette({ onAddComponent, compact = false }: ComponentPaletteProps) {
  const { t } = useTranslation();
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['kpi', 'chart']);
  const [hoveredComponent, setHoveredComponent] = useState<DashboardComponentType | null>(null);

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {Object.entries(COMPONENT_TYPE_METADATA).map(([type, meta]) => {
          const Icon = componentIcons[type as DashboardComponentType];
          const catConfig = categoryConfig[meta.category];
          
          return (
            <Tooltip key={type}>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn('gap-2 text-xs', catConfig.bgColor)}
                  onClick={() => onAddComponent(type as DashboardComponentType)}
                >
                  <Icon className="h-3 w-3" />
                  <Plus className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="font-medium">{t(meta.labelKey, type)}</p>
                <p className="text-xs text-muted-foreground">
                  {componentDescriptions[type as DashboardComponentType]}
                </p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-4 w-4 text-primary" />
        <h4 className="font-medium text-sm">
          {t('admin.dashboards.palette.title', 'Paleta de Componentes')}
        </h4>
      </div>

      {Object.entries(componentsByCategory).map(([category, types]) => {
        const catConfig = categoryConfig[category];
        const CategoryIcon = catConfig.icon;
        const isExpanded = expandedCategories.includes(category);

        return (
          <Collapsible
            key={category}
            open={isExpanded}
            onOpenChange={() => toggleCategory(category)}
          >
            <CollapsibleTrigger asChild>
              <Button
                variant="ghost"
                className={cn(
                  'w-full justify-between h-auto py-2 px-3',
                  isExpanded && catConfig.bgColor
                )}
              >
                <div className="flex items-center gap-2">
                  <CategoryIcon className={cn('h-4 w-4', catConfig.color)} />
                  <span className="font-medium text-sm">
                    {t(catConfig.labelKey, category)}
                  </span>
                  <Badge variant="secondary" className="text-[10px]">
                    {types.length}
                  </Badge>
                </div>
                {isExpanded ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </Button>
            </CollapsibleTrigger>

            <CollapsibleContent>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-2 gap-2 p-2"
              >
                {types.map((type, index) => {
                  const meta = COMPONENT_TYPE_METADATA[type];
                  const Icon = componentIcons[type];
                  const isHovered = hoveredComponent === type;

                  return (
                    <motion.div
                      key={type}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                    >
                      <Card
                        className={cn(
                          'cursor-pointer transition-all hover:shadow-md hover:border-primary/50',
                          isHovered && 'ring-1 ring-primary'
                        )}
                        onClick={() => onAddComponent(type)}
                        onMouseEnter={() => setHoveredComponent(type)}
                        onMouseLeave={() => setHoveredComponent(null)}
                      >
                        <CardContent className="p-3">
                          <div className="flex items-start gap-2">
                            <div
                              className={cn(
                                'h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border',
                                catConfig.bgColor
                              )}
                            >
                              <Icon className={cn('h-4 w-4', catConfig.color)} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-xs truncate">
                                {t(meta.labelKey, type)}
                              </p>
                              <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">
                                {componentDescriptions[type]}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>

                          <div className="flex items-center gap-1 mt-2">
                            <Badge variant="outline" className="text-[9px] px-1">
                              {meta.defaultWidth}×{meta.defaultHeight}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </motion.div>
            </CollapsibleContent>
          </Collapsible>
        );
      })}

      <div className="p-2 rounded-lg bg-muted/50 border border-dashed">
        <div className="flex items-start gap-2">
          <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground">
            {t('admin.dashboards.palette.hint', 'Clique em um componente para adicioná-lo ao dashboard. Você pode reorganizá-los depois.')}
          </p>
        </div>
      </div>
    </div>
  );
}
