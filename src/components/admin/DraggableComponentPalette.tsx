import { useState, useMemo } from 'react';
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
  ChevronDown,
  ChevronUp,
  Sparkles,
  Info,
  Search,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import { DraggablePaletteItem } from './DraggablePaletteItem';

interface DraggableComponentPaletteProps {
  onAddComponent: (type: DashboardComponentType) => void;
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

export function DraggableComponentPalette({ onAddComponent }: DraggableComponentPaletteProps) {
  const { t } = useTranslation();
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['kpi', 'chart', 'list', 'control']);
  const [searchQuery, setSearchQuery] = useState('');

  const toggleCategory = (category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  // Filter components based on search
  const filteredByCategory = useMemo(() => {
    if (!searchQuery.trim()) return componentsByCategory;

    const query = searchQuery.toLowerCase();
    return Object.entries(componentsByCategory).reduce((acc, [category, types]) => {
      const filtered = types.filter((type) => {
        const meta = COMPONENT_TYPE_METADATA[type];
        const label = t(meta.labelKey, type).toLowerCase();
        const desc = componentDescriptions[type].toLowerCase();
        return label.includes(query) || desc.includes(query) || type.includes(query);
      });
      if (filtered.length > 0) acc[category] = filtered;
      return acc;
    }, {} as Record<string, DashboardComponentType[]>);
  }, [searchQuery, t]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b bg-muted/30">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <h4 className="font-semibold text-sm">
            {t('admin.dashboards.palette.title', 'Componentes')}
          </h4>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder={t('admin.dashboards.palette.search', 'Buscar...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
      </div>

      {/* Components list */}
      <ScrollArea className="flex-1">
        <div className="p-3 space-y-2">
          {Object.entries(filteredByCategory).map(([category, types]) => {
            const catConfig = categoryConfig[category];
            const CategoryIcon = catConfig.icon;
            const isExpanded = expandedCategories.includes(category);

            return (
              <Collapsible
                key={category}
                open={isExpanded}
                onOpenChange={() => toggleCategory(category)}
              >
                <CollapsibleTrigger className="w-full">
                  <div
                    className={cn(
                      'flex items-center justify-between w-full px-3 py-2 rounded-lg transition-colors hover:bg-muted/50',
                      isExpanded && catConfig.bgColor
                    )}
                  >
                    <div className="flex items-center gap-2">
                      <CategoryIcon className={cn('h-4 w-4', catConfig.color)} />
                      <span className="font-medium text-xs">
                        {t(catConfig.labelKey, category)}
                      </span>
                      <Badge variant="secondary" className="text-[9px] px-1.5 py-0">
                        {types.length}
                      </Badge>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="h-3.5 w-3.5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                    )}
                  </div>
                </CollapsibleTrigger>

                <CollapsibleContent>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-1.5 pt-2 pb-1"
                  >
                    {types.map((type, index) => (
                      <motion.div
                        key={type}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.03 }}
                      >
                        <DraggablePaletteItem 
                          type={type} 
                          onAdd={onAddComponent}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </CollapsibleContent>
              </Collapsible>
            );
          })}

          {Object.keys(filteredByCategory).length === 0 && (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                {t('admin.dashboards.palette.noResults', 'Nenhum componente encontrado')}
              </p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Help text */}
      <div className="p-3 border-t bg-muted/30">
        <div className="flex items-start gap-2">
          <Info className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            {t('admin.dashboards.palette.dragHint', 'Arraste para o canvas ou clique duas vezes para adicionar')}
          </p>
        </div>
      </div>
    </div>
  );
}
