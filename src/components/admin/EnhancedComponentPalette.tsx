import { useState, useMemo, useCallback } from 'react';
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
  Search,
  Star,
  StarOff,
  Clock,
  GripVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface EnhancedComponentPaletteProps {
  onAddComponent: (type: DashboardComponentType) => void;
  recentlyUsed?: DashboardComponentType[];
  favorites?: DashboardComponentType[];
  onToggleFavorite?: (type: DashboardComponentType) => void;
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

// All component types for search
const allComponentTypes = Object.keys(COMPONENT_TYPE_METADATA) as DashboardComponentType[];

export function EnhancedComponentPalette({
  onAddComponent,
  recentlyUsed = [],
  favorites = [],
  onToggleFavorite,
  compact = false,
}: EnhancedComponentPaletteProps) {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<string[]>(['favorites', 'kpi', 'chart']);
  const [hoveredComponent, setHoveredComponent] = useState<DashboardComponentType | null>(null);

  // Filter components based on search
  const filteredComponents = useMemo(() => {
    if (!searchQuery.trim()) return null;
    
    const query = searchQuery.toLowerCase();
    return allComponentTypes.filter(type => {
      const meta = COMPONENT_TYPE_METADATA[type];
      const description = componentDescriptions[type];
      return (
        type.toLowerCase().includes(query) ||
        t(meta.labelKey, type).toLowerCase().includes(query) ||
        description.toLowerCase().includes(query) ||
        meta.category.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, t]);

  const toggleCategory = useCallback((category: string) => {
    setExpandedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  }, []);

  const handleAddComponent = useCallback((type: DashboardComponentType) => {
    onAddComponent(type);
  }, [onAddComponent]);

  const renderComponentCard = (type: DashboardComponentType, index: number, showFavorite = true) => {
    const meta = COMPONENT_TYPE_METADATA[type];
    const Icon = componentIcons[type];
    const catConfig = categoryConfig[meta.category];
    const isHovered = hoveredComponent === type;
    const isFavorite = favorites.includes(type);

    return (
      <motion.div
        key={type}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.02 }}
      >
        <Card
          className={cn(
            'cursor-pointer transition-all hover:shadow-md hover:border-primary/50 group',
            isHovered && 'ring-1 ring-primary'
          )}
          onClick={() => handleAddComponent(type)}
          onMouseEnter={() => setHoveredComponent(type)}
          onMouseLeave={() => setHoveredComponent(null)}
        >
          <CardContent className="p-2.5">
            <div className="flex items-start gap-2">
              <div className="flex flex-col items-center gap-1">
                <GripVertical className="h-3 w-3 text-muted-foreground/30 cursor-grab" />
                <div
                  className={cn(
                    'h-8 w-8 rounded-lg flex items-center justify-center shrink-0 border transition-transform group-hover:scale-105',
                    catConfig.bgColor
                  )}
                >
                  <Icon className={cn('h-4 w-4', catConfig.color)} />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-1">
                  <p className="font-medium text-xs truncate">
                    {t(meta.labelKey, type)}
                  </p>
                  {showFavorite && onToggleFavorite && (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          className={cn(
                            'h-5 w-5 rounded flex items-center justify-center transition-colors',
                            isFavorite 
                              ? 'text-yellow-500 hover:text-yellow-600' 
                              : 'text-muted-foreground/30 hover:text-muted-foreground opacity-0 group-hover:opacity-100'
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(type);
                          }}
                        >
                          {isFavorite ? (
                            <Star className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <StarOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="left">
                        {isFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>
                <p className="text-[10px] text-muted-foreground line-clamp-2 mt-0.5">
                  {componentDescriptions[type]}
                </p>
                <div className="flex items-center gap-1 mt-1.5">
                  <Badge variant="outline" className="text-[8px] px-1 h-4">
                    {meta.defaultWidth}×{meta.defaultHeight}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {allComponentTypes.map((type) => {
          const Icon = componentIcons[type];
          const meta = COMPONENT_TYPE_METADATA[type];
          const catConfig = categoryConfig[meta.category];
          
          return (
            <Tooltip key={type}>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn('gap-2 text-xs', catConfig.bgColor)}
                  onClick={() => handleAddComponent(type)}
                >
                  <Icon className="h-3 w-3" />
                  <Plus className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <p className="font-medium">{t(meta.labelKey, type)}</p>
                <p className="text-xs text-muted-foreground">{componentDescriptions[type]}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with Search */}
      <div className="p-3 border-b space-y-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <h4 className="font-medium text-sm">
            {t('admin.dashboards.palette.title', 'Paleta de Componentes')}
          </h4>
        </div>
        
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('admin.dashboards.palette.search', 'Buscar componentes...')}
            className="h-8 pl-8 text-sm"
          />
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-3 space-y-3">
          {/* Search Results */}
          {filteredComponents && (
            <AnimatePresence>
              {filteredComponents.length > 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <Search className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">
                      {filteredComponents.length} resultado(s)
                    </span>
                  </div>
                  <div className="grid gap-2">
                    {filteredComponents.map((type, index) => renderComponentCard(type, index))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-8"
                >
                  <Search className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">Nenhum componente encontrado</p>
                </motion.div>
              )}
            </AnimatePresence>
          )}

          {/* Normal Category View */}
          {!filteredComponents && (
            <>
              {/* Favorites Section */}
              {favorites.length > 0 && (
                <Collapsible
                  open={expandedCategories.includes('favorites')}
                  onOpenChange={() => toggleCategory('favorites')}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-between h-auto py-2 px-3',
                        expandedCategories.includes('favorites') && 'bg-yellow-500/10'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        <span className="font-medium text-sm">Favoritos</span>
                        <Badge variant="secondary" className="text-[10px]">
                          {favorites.length}
                        </Badge>
                      </div>
                      {expandedCategories.includes('favorites') ? (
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
                      className="grid gap-2 p-2"
                    >
                      {favorites.map((type, index) => renderComponentCard(type, index, true))}
                    </motion.div>
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* Recently Used Section */}
              {recentlyUsed.length > 0 && (
                <Collapsible
                  open={expandedCategories.includes('recent')}
                  onOpenChange={() => toggleCategory('recent')}
                >
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className={cn(
                        'w-full justify-between h-auto py-2 px-3',
                        expandedCategories.includes('recent') && 'bg-muted'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span className="font-medium text-sm">Usados recentemente</span>
                        <Badge variant="secondary" className="text-[10px]">
                          {recentlyUsed.length}
                        </Badge>
                      </div>
                      {expandedCategories.includes('recent') ? (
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
                      className="grid gap-2 p-2"
                    >
                      {recentlyUsed.slice(0, 4).map((type, index) => renderComponentCard(type, index, false))}
                    </motion.div>
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* Category Sections */}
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
                        className="grid gap-2 p-2"
                      >
                        {types.map((type, index) => renderComponentCard(type, index))}
                      </motion.div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </>
          )}
        </div>
      </ScrollArea>

      {/* Footer Hint */}
      <div className="p-3 border-t">
        <div className="p-2 rounded-lg bg-muted/50 border border-dashed">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">
              {t('admin.dashboards.palette.dragHint', 'Arraste ou clique em um componente para adicioná-lo ao canvas.')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
