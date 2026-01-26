import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  Briefcase,
  Shield,
  Wrench,
  Gauge,
  BarChart2,
  Check,
  Layers,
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

interface DashboardTemplateSelectorProps {
  onSelect: (template: DashboardTemplate) => void;
  selectedId?: string;
}

// Icon mapping
const templateIcons: Record<string, React.ElementType> = {
  'layout-dashboard': LayoutDashboard,
  'briefcase': Briefcase,
  'shield': Shield,
  'wrench': Wrench,
  'gauge': Gauge,
  'chart-bar': BarChart2,
};

// Color mapping
const colorClasses: Record<string, string> = {
  primary: 'bg-primary/10 border-primary/30 text-primary',
  blue: 'bg-blue-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400',
  green: 'bg-green-500/10 border-green-500/30 text-green-600 dark:text-green-400',
  purple: 'bg-purple-500/10 border-purple-500/30 text-purple-600 dark:text-purple-400',
  orange: 'bg-orange-500/10 border-orange-500/30 text-orange-600 dark:text-orange-400',
  cyan: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-600 dark:text-cyan-400',
};

const categoryLabels: Record<string, string> = {
  executive: 'Executivo',
  operational: 'Operacional',
  technical: 'Técnico',
  minimal: 'Mínimo',
};

export function DashboardTemplateSelector({
  onSelect,
  selectedId,
}: DashboardTemplateSelectorProps) {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredTemplates = useMemo(
    () => getTemplatesByCategory(activeCategory),
    [activeCategory]
  );

  return (
    <div className="space-y-4">
      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {TEMPLATE_CATEGORIES.map((cat) => (
          <Button
            key={cat.id}
            variant={activeCategory === cat.id ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveCategory(cat.id)}
            className="text-xs"
          >
            {t(cat.labelKey, cat.id === 'all' ? 'Todos' : categoryLabels[cat.id] || cat.id)}
          </Button>
        ))}
      </div>

      {/* Template Grid */}
      <div className="grid gap-3 grid-cols-2 md:grid-cols-3">
        {filteredTemplates.map((template, index) => {
          const Icon = templateIcons[template.icon] || LayoutDashboard;
          const isSelected = selectedId === template.id;
          const colorClass = colorClasses[template.color] || colorClasses.primary;

          return (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className={cn(
                  'cursor-pointer transition-all hover:shadow-md relative overflow-hidden',
                  isSelected && 'ring-2 ring-primary shadow-md'
                )}
                onClick={() => onSelect(template)}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
                
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center border', colorClass)}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">
                        {t(template.nameKey, template.id)}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {t(template.descriptionKey, `Template ${template.id}`)}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3">
                    <Badge variant="secondary" className="text-[10px]">
                      {template.layoutConfig.columns} col
                    </Badge>
                    <Badge variant="outline" className="text-[10px]">
                      {template.components.length} comp
                    </Badge>
                    <Badge 
                      variant="outline" 
                      className={cn("text-[10px] ml-auto", colorClass)}
                    >
                      {t(`admin.dashboards.templates.categories.${template.category}`, categoryLabels[template.category])}
                    </Badge>
                  </div>
                  
                  {/* Mini Preview */}
                  <div className="mt-3 p-2 rounded bg-muted/50 border">
                    <div 
                      className="grid gap-1" 
                      style={{ gridTemplateColumns: `repeat(${Math.min(template.layoutConfig.columns, 4)}, 1fr)` }}
                    >
                      {template.components.slice(0, 6).map((comp, i) => (
                        <div
                          key={i}
                          className="h-2 rounded-sm bg-muted-foreground/20"
                          style={{ 
                            gridColumn: `span ${Math.min(comp.width, template.layoutConfig.columns)}`,
                          }}
                        />
                      ))}
                      {template.components.length === 0 && (
                        <div className="col-span-full text-[10px] text-muted-foreground text-center py-1">
                          {t('admin.dashboards.templates.empty', 'Vazio')}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
