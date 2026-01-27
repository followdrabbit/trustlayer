import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Settings2,
  Maximize2,
  Minimize2,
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
  ChevronLeft,
  ChevronRight,
  Move,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface DashboardVisualGridProps {
  components: DashboardComponent[];
  layoutColumns: number;
  onComponentsChange: (components: DashboardComponent[]) => void;
  onRemoveComponent: (index: number) => void;
  onToggleVisibility: (index: number) => void;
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

const categoryColors: Record<string, string> = {
  kpi: 'bg-primary/20 border-primary/40 text-primary',
  chart: 'bg-success/20 border-success/40 text-success',
  list: 'bg-warning/20 border-warning/40 text-warning',
  control: 'bg-accent border-accent text-accent-foreground',
};

interface GridCellProps {
  component: DashboardComponent;
  index: number;
  layoutColumns: number;
  onToggleVisibility: (index: number) => void;
  onRemove: (index: number) => void;
  onUpdateComponent: (index: number, updates: Partial<DashboardComponent>) => void;
  isSelected: boolean;
  onSelect: (index: number) => void;
}

function GridCell({
  component,
  index,
  layoutColumns,
  onToggleVisibility,
  onRemove,
  onUpdateComponent,
  isSelected,
  onSelect,
}: GridCellProps) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: component.id || `temp-${index}` });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    gridColumn: `span ${Math.min(component.width, layoutColumns)}`,
    gridRow: `span ${component.height}`,
  };

  const handleResize = (direction: 'width' | 'height', delta: number) => {
    if (direction === 'width') {
      const newWidth = Math.max(1, Math.min(layoutColumns, component.width + delta));
      onUpdateComponent(index, { width: newWidth });
    } else {
      const newHeight = Math.max(1, Math.min(4, component.height + delta));
      onUpdateComponent(index, { height: newHeight });
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: isDragging ? 0.5 : component.isVisible ? 1 : 0.4,
        scale: 1,
      }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={cn(
        'group relative rounded-lg border-2 bg-card overflow-hidden transition-all cursor-pointer',
        isSelected ? 'ring-2 ring-primary border-primary' : 'border-border hover:border-primary/50',
        isDragging && 'shadow-xl z-50',
        !component.isVisible && 'opacity-50',
        categoryColors[meta.category]
      )}
      onClick={() => onSelect(index)}
    >
      {/* Header with drag handle */}
      <div
        className="flex items-center gap-2 px-3 py-2 bg-background/80 backdrop-blur-sm border-b"
        {...attributes}
        {...listeners}
      >
        <Move className="h-3 w-3 text-muted-foreground cursor-grab active:cursor-grabbing" />
        <Icon className="h-4 w-4" />
        <span className="text-xs font-medium truncate flex-1">
          {component.title || t(meta.labelKey, component.componentType)}
        </span>
        <Badge variant="secondary" className="text-[9px] px-1.5 py-0">
          {component.width}×{component.height}
        </Badge>
      </div>

      {/* Content Preview */}
      <div className="p-3 min-h-[60px] flex items-center justify-center">
        <div className="text-center">
          <Icon className="h-8 w-8 mx-auto mb-1 opacity-30" />
          <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
            {meta.category}
          </p>
        </div>
      </div>

      {/* Resize Controls - Show on hover/select */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none"
          >
            {/* Width resize handles */}
            <button
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
              onClick={(e) => { e.stopPropagation(); handleResize('width', -1); }}
            >
              <ChevronLeft className="h-3 w-3" />
            </button>
            <button
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
              onClick={(e) => { e.stopPropagation(); handleResize('width', 1); }}
            >
              <ChevronRight className="h-3 w-3" />
            </button>

            {/* Height resize handles */}
            <button
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
              onClick={(e) => { e.stopPropagation(); handleResize('height', -1); }}
            >
              <ChevronUp className="h-3 w-3" />
            </button>
            <button
              className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-5 h-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform"
              onClick={(e) => { e.stopPropagation(); handleResize('height', 1); }}
            >
              <ChevronDown className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Quick Actions */}
      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => { e.stopPropagation(); onToggleVisibility(index); }}
            >
              {component.isVisible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {component.isVisible 
              ? t('dashboardEditor.component.hide')
              : t('dashboardEditor.component.show')
            }
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="h-6 w-6 text-destructive"
              onClick={(e) => { e.stopPropagation(); onRemove(index); }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{t('dashboardEditor.component.remove')}</TooltipContent>
        </Tooltip>
      </div>

      {/* Visibility Indicator */}
      {!component.isVisible && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
          <Badge variant="secondary" className="text-xs">
            <EyeOff className="h-3 w-3 mr-1" />
            {t('dashboardEditor.component.hidden')}
          </Badge>
        </div>
      )}
    </motion.div>
  );
}

function DragOverlayContent({ component }: { component: DashboardComponent }) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];

  return (
    <div className="rounded-lg border-2 border-primary bg-card shadow-2xl p-4 min-w-[150px]">
      <div className="flex items-center gap-2">
        <Icon className="h-5 w-5 text-primary" />
        <span className="font-medium text-sm">
          {t(meta.labelKey, component.componentType)}
        </span>
      </div>
    </div>
  );
}

export function DashboardVisualGrid({
  components,
  layoutColumns,
  onComponentsChange,
  onRemoveComponent,
  onToggleVisibility,
}: DashboardVisualGridProps) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const sortableIds = useMemo(
    () => components.map((c, i) => c.id || `temp-${i}`),
    [components]
  );

  const activeComponent = useMemo(
    () => components.find((c, i) => (c.id || `temp-${i}`) === activeId),
    [components, activeId]
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(String(event.active.id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      const oldIndex = sortableIds.indexOf(String(active.id));
      const newIndex = sortableIds.indexOf(String(over.id));

      const newComponents = [...components];
      const [removed] = newComponents.splice(oldIndex, 1);
      newComponents.splice(newIndex, 0, removed);

      const updatedComponents = newComponents.map((c, i) => ({
        ...c,
        positionRow: Math.floor(i / layoutColumns),
        positionCol: i % layoutColumns,
      }));

      onComponentsChange(updatedComponents);
    }
  };

  const handleUpdateComponent = (index: number, updates: Partial<DashboardComponent>) => {
    const updated = components.map((c, i) => (i === index ? { ...c, ...updates } : c));
    onComponentsChange(updated);
  };

  if (components.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg bg-muted/20">
        <Layers className="h-12 w-12 text-muted-foreground/30 mb-4" />
        <p className="text-muted-foreground text-center">
          {t('admin.dashboards.noComponents', 'Nenhum componente adicionado')}
        </p>
        <p className="text-sm text-muted-foreground/70 text-center mt-1">
          {t('admin.dashboards.addComponentHint', 'Use a paleta acima para adicionar componentes')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Grid Info */}
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {t('admin.dashboards.gridInfo', 'Grid')}: {layoutColumns} {t('admin.dashboards.columns', 'colunas')}
        </span>
        <span>
          {components.length} {t('admin.dashboards.components', 'componentes')}
          {components.filter(c => !c.isVisible).length > 0 && (
            <span className="ml-1 text-warning">
              ({components.filter(c => !c.isVisible).length} {t('admin.dashboards.hidden', 'ocultos')})
            </span>
          )}
        </span>
      </div>

      {/* Visual Grid */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
          <div
            className="grid gap-3 p-4 rounded-xl border-2 border-dashed bg-muted/10 min-h-[200px]"
            style={{ gridTemplateColumns: `repeat(${layoutColumns}, minmax(0, 1fr))` }}
          >
            <AnimatePresence mode="popLayout">
              {components.map((component, index) => (
                <GridCell
                  key={component.id || `temp-${index}`}
                  component={component}
                  index={index}
                  layoutColumns={layoutColumns}
                  onToggleVisibility={onToggleVisibility}
                  onRemove={onRemoveComponent}
                  onUpdateComponent={handleUpdateComponent}
                  isSelected={selectedIndex === index}
                  onSelect={setSelectedIndex}
                />
              ))}
            </AnimatePresence>
          </div>
        </SortableContext>

        <DragOverlay>
          {activeComponent && <DragOverlayContent component={activeComponent} />}
        </DragOverlay>
      </DndContext>

      {/* Selection Info */}
      <AnimatePresence>
        {selectedIndex !== null && components[selectedIndex] && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="p-3 rounded-lg bg-primary/5 border border-primary/20"
          >
            <ComponentPropertiesPanel
              component={components[selectedIndex]}
              onUpdate={(updates) => handleUpdateComponent(selectedIndex, updates)}
              layoutColumns={layoutColumns}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help Text */}
      <p className="text-xs text-muted-foreground">
        {t('admin.dashboards.visualGridHelp', '💡 Arraste para reordenar. Clique para selecionar e redimensionar. Use os controles para ajustar dimensões.')}
      </p>
    </div>
  );
}

// Component Properties Panel
function ComponentPropertiesPanel({
  component,
  onUpdate,
  layoutColumns,
}: {
  component: DashboardComponent;
  onUpdate: (updates: Partial<DashboardComponent>) => void;
  layoutColumns: number;
}) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];

  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-primary" />
        <span className="font-medium text-sm">
          {t(meta.labelKey, component.componentType)}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Label className="text-xs">Título:</Label>
        <Input
          value={component.title || ''}
          onChange={(e) => onUpdate({ title: e.target.value })}
          placeholder={t(meta.labelKey)}
          className="h-7 text-xs w-40"
        />
      </div>

      <div className="flex items-center gap-2">
        <Label className="text-xs">Largura:</Label>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => onUpdate({ width: Math.max(1, component.width - 1) })}
            disabled={component.width <= 1}
          >
            <Minimize2 className="h-3 w-3" />
          </Button>
          <span className="w-6 text-center text-sm font-medium">{component.width}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => onUpdate({ width: Math.min(layoutColumns, component.width + 1) })}
            disabled={component.width >= layoutColumns}
          >
            <Maximize2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Label className="text-xs">Altura:</Label>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => onUpdate({ height: Math.max(1, component.height - 1) })}
            disabled={component.height <= 1}
          >
            <Minimize2 className="h-3 w-3" />
          </Button>
          <span className="w-6 text-center text-sm font-medium">{component.height}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-6 w-6"
            onClick={() => onUpdate({ height: Math.min(4, component.height + 1) })}
            disabled={component.height >= 4}
          >
            <Maximize2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
    </div>
  );
}
