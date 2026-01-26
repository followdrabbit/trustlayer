import { useDraggable } from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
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
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import {
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface DraggablePaletteItemProps {
  type: DashboardComponentType;
  onAdd?: (type: DashboardComponentType) => void;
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

const categoryColors: Record<string, { bg: string; border: string; text: string }> = {
  kpi: { bg: 'bg-blue-500/10', border: 'border-blue-500/40', text: 'text-blue-600 dark:text-blue-400' },
  chart: { bg: 'bg-green-500/10', border: 'border-green-500/40', text: 'text-green-600 dark:text-green-400' },
  list: { bg: 'bg-orange-500/10', border: 'border-orange-500/40', text: 'text-orange-600 dark:text-orange-400' },
  control: { bg: 'bg-purple-500/10', border: 'border-purple-500/40', text: 'text-purple-600 dark:text-purple-400' },
};

export function DraggablePaletteItem({ type, onAdd }: DraggablePaletteItemProps) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[type];
  const Icon = componentIcons[type];
  const colors = categoryColors[meta.category];

  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${type}`,
    data: {
      type: 'palette-item',
      componentType: type,
    },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
  } : undefined;

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={cn(
        'relative flex items-center gap-2 p-2 rounded-lg border-2 cursor-grab active:cursor-grabbing transition-all',
        'hover:shadow-md hover:scale-[1.02]',
        isDragging && 'opacity-50 shadow-lg z-50',
        colors.bg,
        colors.border
      )}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onDoubleClick={() => onAdd?.(type)}
    >
      <div className="flex items-center gap-2 flex-1 min-w-0">
        <GripVertical className="h-3 w-3 text-muted-foreground shrink-0" />
        <div className={cn('h-7 w-7 rounded flex items-center justify-center shrink-0', colors.bg, colors.border, 'border')}>
          <Icon className={cn('h-4 w-4', colors.text)} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium truncate">
            {t(meta.labelKey, type)}
          </p>
          <p className="text-[10px] text-muted-foreground">
            {meta.defaultWidth}×{meta.defaultHeight}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

// Overlay shown while dragging
export function PaletteItemDragOverlay({ type }: { type: DashboardComponentType }) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[type];
  const Icon = componentIcons[type];
  const colors = categoryColors[meta.category];

  return (
    <div className={cn(
      'flex items-center gap-3 p-3 rounded-xl border-2 border-primary bg-card shadow-2xl',
      colors.bg
    )}>
      <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', colors.bg, colors.border, 'border')}>
        <Icon className={cn('h-5 w-5', colors.text)} />
      </div>
      <div>
        <p className="font-medium text-sm">{t(meta.labelKey, type)}</p>
        <p className="text-xs text-muted-foreground">{meta.defaultWidth}×{meta.defaultHeight}</p>
      </div>
      <Badge variant="default" className="ml-auto">
        Soltar no canvas
      </Badge>
    </div>
  );
}
