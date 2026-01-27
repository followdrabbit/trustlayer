import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Briefcase,
  Shield,
  Wrench,
  Gauge,
  BarChart2,
  Check,
  Layers,
  Eye,
  Sparkles,
  Play,
  Hash,
  TrendingUp,
  PieChart,
  Radar,
  AreaChart,
  AlertTriangle,
  Map,
  Filter,
  CalendarRange,
  Activity,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  DashboardTemplate,
  DASHBOARD_TEMPLATES,
  TEMPLATE_CATEGORIES,
  getTemplatesByCategory,
} from '@/lib/dashboardTemplates';
import {
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface TemplateGalleryProps {
  onSelect: (template: DashboardTemplate) => void;
  selectedId?: string;
}

// Icon mapping for templates
const templateIcons: Record<string, React.ElementType> = {
  'layout-dashboard': LayoutDashboard,
  'briefcase': Briefcase,
  'shield': Shield,
  'wrench': Wrench,
  'gauge': Gauge,
  'chart-bar': BarChart2,
};

// Icon mapping for components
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

// Color mapping - Using semantic theme tokens
const colorClasses: Record<string, { bg: string; border: string; text: string; accent: string }> = {
  primary: { 
    bg: 'bg-primary/5', 
    border: 'border-primary/20', 
    text: 'text-primary',
    accent: 'bg-primary'
  },
  blue: { 
    bg: 'bg-primary/5', 
    border: 'border-primary/20', 
    text: 'text-primary',
    accent: 'bg-primary'
  },
  green: { 
    bg: 'bg-success/10', 
    border: 'border-success/30', 
    text: 'text-success',
    accent: 'bg-success'
  },
  purple: { 
    bg: 'bg-accent/50', 
    border: 'border-accent', 
    text: 'text-accent-foreground',
    accent: 'bg-accent'
  },
  orange: { 
    bg: 'bg-warning/10', 
    border: 'border-warning/30', 
    text: 'text-warning',
    accent: 'bg-warning'
  },
  cyan: { 
    bg: 'bg-secondary', 
    border: 'border-secondary', 
    text: 'text-secondary-foreground',
    accent: 'bg-secondary'
  },
};

// Category label keys for i18n
const CATEGORY_LABEL_KEYS = {
  executive: 'templateGallery.categories.executive',
  operational: 'templateGallery.categories.operational',
  technical: 'templateGallery.categories.technical',
  minimal: 'templateGallery.categories.minimal',
} as const;

const categoryColors: Record<string, string> = {
  kpi: 'bg-primary',
  chart: 'bg-success',
  list: 'bg-warning',
  control: 'bg-accent',
};

// Interactive Template Card with animated preview
function TemplateCard({
  template,
  isSelected,
  onSelect,
  index,
}: {
  template: DashboardTemplate;
  isSelected: boolean;
  onSelect: () => void;
  index: number;
}) {
  const { t } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);
  const Icon = templateIcons[template.icon] || LayoutDashboard;
  const colors = colorClasses[template.color] || colorClasses.primary;
  const catLabelKey = CATEGORY_LABEL_KEYS[template.category as keyof typeof CATEGORY_LABEL_KEYS];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, type: 'spring', stiffness: 300, damping: 25 }}
    >
      <Card
        className={cn(
          'cursor-pointer transition-all duration-300 relative overflow-hidden group',
          isSelected && 'ring-2 ring-primary shadow-lg',
          isHovered && !isSelected && 'shadow-md scale-[1.02]'
        )}
        onClick={onSelect}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Color accent bar */}
        <div className={cn('absolute top-0 left-0 right-0 h-1', colors.accent)} />

        {/* Selected indicator */}
        <AnimatePresence>
          {isSelected && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute top-3 right-3 h-6 w-6 rounded-full bg-primary flex items-center justify-center z-10"
            >
              <Check className="h-4 w-4 text-primary-foreground" />
            </motion.div>
          )}
        </AnimatePresence>

        <CardContent className="p-0">
          {/* Header */}
          <div className={cn('p-4 border-b', colors.bg)}>
            <div className="flex items-start gap-3">
              <div className={cn(
                'h-12 w-12 rounded-xl flex items-center justify-center border-2 transition-transform duration-300',
                colors.border, colors.text,
                isHovered && 'scale-110'
              )}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-base truncate">
                  {t(template.nameKey, template.id)}
                </h3>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-0.5">
                  {t(template.descriptionKey, `Template ${template.id}`)}
                </p>
              </div>
            </div>
          </div>

          {/* Visual Preview - Animated Grid */}
          <div className="p-4 bg-muted/30 min-h-[120px]">
            <div 
              className="grid gap-1.5" 
              style={{ 
                gridTemplateColumns: `repeat(${Math.min(template.layoutConfig.columns, 4)}, 1fr)` 
              }}
            >
              {template.components.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-6 text-center">
                  <Sparkles className="h-8 w-8 text-muted-foreground/30 mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {t('admin.dashboards.templates.emptyCanvas', 'Canvas em branco')}
                  </p>
                  <p className="text-xs text-muted-foreground/70">
                    {t('admin.dashboards.templates.emptyHint', 'Adicione seus próprios componentes')}
                  </p>
                </div>
              ) : (
                template.components.slice(0, 8).map((comp, i) => {
                  const CompIcon = componentIcons[comp.componentType];
                  const meta = COMPONENT_TYPE_METADATA[comp.componentType];
                  const catColor = categoryColors[meta.category];

                  return (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: isHovered ? i * 0.05 : 0 }}
                      className={cn(
                        'rounded-md border bg-card p-2 flex items-center justify-center transition-all',
                        isHovered && 'shadow-sm'
                      )}
                      style={{ 
                        gridColumn: `span ${Math.min(comp.width, template.layoutConfig.columns)}`,
                        minHeight: comp.height * 28,
                      }}
                    >
                      <div className="flex flex-col items-center gap-1">
                        <div className={cn('h-1.5 w-1.5 rounded-full', catColor)} />
                        <CompIcon className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>

            {template.components.length > 8 && (
              <p className="text-xs text-muted-foreground text-center mt-2">
                {t('templateGallery.moreComponents', { count: template.components.length - 8 })}
              </p>
            )}
          </div>

          {/* Footer with metadata */}
          <div className="px-4 py-3 border-t flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs gap-1">
                <Layers className="h-3 w-3" />
                {template.layoutConfig.columns} col
              </Badge>
              <Badge variant="outline" className="text-xs">
                {template.components.length} comp
              </Badge>
            </div>
            <Badge 
              variant="secondary" 
              className={cn('text-xs', colors.text, colors.bg)}
            >
              {catLabelKey ? t(catLabelKey) : template.category}
            </Badge>
          </div>

          {/* Hover overlay with preview action */}
          <AnimatePresence>
            {isHovered && !isSelected && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent flex items-end justify-center pb-6"
              >
                <Button size="sm" className="gap-2 shadow-lg">
                  <Play className="h-4 w-4" />
                  {t('templateGallery.useTemplate')}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function TemplateGallery({
  onSelect,
  selectedId,
}: TemplateGalleryProps) {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredTemplates = useMemo(
    () => getTemplatesByCategory(activeCategory),
    [activeCategory]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">
          {t('admin.dashboards.templates.galleryTitle', 'Escolha um template')}
        </h2>
        <p className="text-muted-foreground">
          {t('admin.dashboards.templates.gallerySubtitle', 'Comece com um template pré-configurado ou crie do zero')}
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {TEMPLATE_CATEGORIES.map((cat) => {
          const catLabelKey = cat.id === 'all' 
            ? 'common.all' 
            : CATEGORY_LABEL_KEYS[cat.id as keyof typeof CATEGORY_LABEL_KEYS];
          const isActive = activeCategory === cat.id;
          
          return (
            <Button
              key={cat.id}
              variant={isActive ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'transition-all duration-200',
                isActive && 'shadow-md scale-105'
              )}
            >
              {catLabelKey ? t(catLabelKey) : cat.id}
            </Button>
          );
        })}
      </div>

      {/* Template Grid */}
      <motion.div 
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        layout
      >
        <AnimatePresence mode="popLayout">
          {filteredTemplates.map((template, index) => (
            <TemplateCard
              key={template.id}
              template={template}
              isSelected={selectedId === template.id}
              onSelect={() => onSelect(template)}
              index={index}
            />
          ))}
        </AnimatePresence>
      </motion.div>

      {/* Selected template indicator */}
      <AnimatePresence>
        {selectedId && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex items-center justify-center gap-2 p-4 rounded-lg bg-primary/10 border border-primary/20"
          >
            <Check className="h-5 w-5 text-primary" />
            <span className="font-medium">
              {t('templateGallery.selected', { id: selectedId })}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
