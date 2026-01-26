import { useState, useMemo, useCallback } from 'react';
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
  useDroppable,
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
  Settings,
  Plus,
  Grid3X3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface CanvasEditorProps {
  components: DashboardComponent[];
  layoutColumns: number;
  onComponentsChange: (components: DashboardComponent[]) => void;
  onRemoveComponent: (index: number) => void;
  onToggleVisibility: (index: number) => void;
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

const categoryColors: Record<string, { bg: string; border: string; text: string }> = {
  kpi: { bg: 'bg-blue-500/10', border: 'border-blue-500/40', text: 'text-blue-600 dark:text-blue-400' },
  chart: { bg: 'bg-green-500/10', border: 'border-green-500/40', text: 'text-green-600 dark:text-green-400' },
  list: { bg: 'bg-orange-500/10', border: 'border-orange-500/40', text: 'text-orange-600 dark:text-orange-400' },
  control: { bg: 'bg-purple-500/10', border: 'border-purple-500/40', text: 'text-purple-600 dark:text-purple-400' },
};

// Draggable canvas cell
function CanvasCell({
  component,
  index,
  layoutColumns,
  onToggleVisibility,
  onRemove,
  onUpdate,
  isSelected,
  onSelect,
}: {
  component: DashboardComponent;
  index: number;
  layoutColumns: number;
  onToggleVisibility: (index: number) => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, updates: Partial<DashboardComponent>) => void;
  isSelected: boolean;
  onSelect: (index: number) => void;
}) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];
  const colors = categoryColors[meta.category];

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
      onUpdate(index, { width: newWidth });
    } else {
      const newHeight = Math.max(1, Math.min(4, component.height + delta));
      onUpdate(index, { height: newHeight });
    }
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: isDragging ? 0.5 : component.isVisible ? 1 : 0.5,
        scale: 1,
      }}
      className={cn(
        'group relative rounded-xl border-2 bg-card overflow-hidden transition-all',
        isSelected ? 'ring-2 ring-primary border-primary shadow-lg' : 'border-border hover:border-primary/50 hover:shadow-md',
        isDragging && 'shadow-2xl z-50',
        colors.bg
      )}
      onClick={(e) => { e.stopPropagation(); onSelect(index); }}
    >
      {/* Drag handle */}
      <div
        className={cn(
          'flex items-center gap-2 px-3 py-2 border-b cursor-grab active:cursor-grabbing transition-colors',
          colors.bg
        )}
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
        <Icon className={cn('h-4 w-4', colors.text)} />
        <span className="text-xs font-medium truncate flex-1">
          {component.title || t(meta.labelKey, component.componentType)}
        </span>
        <Badge variant="outline" className="text-[9px] px-1.5">
          {component.width}×{component.height}
        </Badge>
      </div>

      {/* Content area */}
      <div className="p-4 flex items-center justify-center min-h-[80px]">
        <div className="text-center">
          <Icon className={cn('h-10 w-10 mx-auto mb-2', colors.text, 'opacity-50')} />
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {meta.category}
          </p>
        </div>
      </div>

      {/* Quick actions */}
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
          <TooltipContent>{component.isVisible ? 'Ocultar' : 'Mostrar'}</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="h-6 w-6 text-destructive hover:text-destructive"
              onClick={(e) => { e.stopPropagation(); onRemove(index); }}
            >
              <Trash2 className="h-3 w-3" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Remover</TooltipContent>
        </Tooltip>
      </div>

      {/* Resize handles */}
      <AnimatePresence>
        {isSelected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none"
          >
            <button
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform shadow-md"
              onClick={(e) => { e.stopPropagation(); handleResize('width', -1); }}
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform shadow-md"
              onClick={(e) => { e.stopPropagation(); handleResize('width', 1); }}
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform shadow-md"
              onClick={(e) => { e.stopPropagation(); handleResize('height', -1); }}
            >
              <ChevronUp className="h-4 w-4" />
            </button>
            <button
              className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center pointer-events-auto hover:scale-110 transition-transform shadow-md"
              onClick={(e) => { e.stopPropagation(); handleResize('height', 1); }}
            >
              <ChevronDown className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hidden overlay */}
      {!component.isVisible && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <Badge variant="secondary">
            <EyeOff className="h-3 w-3 mr-1" />
            Oculto
          </Badge>
        </div>
      )}
    </motion.div>
  );
}

// Drag overlay
function DragOverlayContent({ component }: { component: DashboardComponent }) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  const Icon = componentIcons[component.componentType];
  const colors = categoryColors[meta.category];

  return (
    <div className={cn(
      'rounded-xl border-2 border-primary bg-card shadow-2xl p-4 min-w-[180px]',
      colors.bg
    )}>
      <div className="flex items-center gap-3">
        <div className={cn('h-10 w-10 rounded-lg flex items-center justify-center', colors.bg, colors.border, 'border')}>
          <Icon className={cn('h-5 w-5', colors.text)} />
        </div>
        <div>
          <p className="font-medium text-sm">{t(meta.labelKey, component.componentType)}</p>
          <p className="text-xs text-muted-foreground">{component.width}×{component.height}</p>
        </div>
      </div>
    </div>
  );
}

// Quick add sidebar content
function QuickAddPanel({ onAdd }: { onAdd: (type: DashboardComponentType) => void }) {
  const { t } = useTranslation();
  const groupedComponents = useMemo(() => {
    return Object.entries(COMPONENT_TYPE_METADATA).reduce((acc, [type, meta]) => {
      if (!acc[meta.category]) acc[meta.category] = [];
      acc[meta.category].push(type as DashboardComponentType);
      return acc;
    }, {} as Record<string, DashboardComponentType[]>);
  }, []);

  return (
    <div className="space-y-4 p-4">
      <div className="text-center mb-6">
        <h3 className="font-semibold">Adicionar Componente</h3>
        <p className="text-xs text-muted-foreground">Clique para adicionar ao canvas</p>
      </div>

      {Object.entries(groupedComponents).map(([category, types]) => {
        const colors = categoryColors[category];
        return (
          <div key={category}>
            <h4 className={cn('text-xs font-medium uppercase tracking-wider mb-2', colors.text)}>
              {category}
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {types.map((type) => {
                const meta = COMPONENT_TYPE_METADATA[type];
                const Icon = componentIcons[type];
                return (
                  <Button
                    key={type}
                    variant="outline"
                    className={cn('h-auto py-2 px-3 flex-col gap-1', colors.bg)}
                    onClick={() => onAdd(type)}
                  >
                    <Icon className={cn('h-5 w-5', colors.text)} />
                    <span className="text-[10px] text-center line-clamp-1">
                      {t(meta.labelKey, type)}
                    </span>
                  </Button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CanvasEditor({
  components,
  layoutColumns,
  onComponentsChange,
  onRemoveComponent,
  onToggleVisibility,
  onAddComponent,
}: CanvasEditorProps) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showAddPanel, setShowAddPanel] = useState(false);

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

  const handleUpdate = (index: number, updates: Partial<DashboardComponent>) => {
    const updated = components.map((c, i) => (i === index ? { ...c, ...updates } : c));
    onComponentsChange(updated);
  };

  const handleCanvasClick = () => {
    setSelectedIndex(null);
  };

  return (
    <div className="h-full flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-3 border-b bg-muted/30">
        <div className="flex items-center gap-2">
          <Grid3X3 className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium">Canvas</span>
          <Badge variant="outline" className="text-xs">
            {layoutColumns} colunas
          </Badge>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {components.length} componentes
          </span>
          <Sheet open={showAddPanel} onOpenChange={setShowAddPanel}>
            <SheetTrigger asChild>
              <Button size="sm" className="gap-1">
                <Plus className="h-4 w-4" />
                Adicionar
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] p-0">
              <SheetHeader className="p-4 border-b">
                <SheetTitle>Componentes</SheetTitle>
              </SheetHeader>
              <ScrollArea className="h-[calc(100vh-80px)]">
                <QuickAddPanel onAdd={(type) => {
                  onAddComponent(type);
                  setShowAddPanel(false);
                }} />
              </ScrollArea>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Canvas Grid */}
      <div className="flex-1 p-4 overflow-auto" onClick={handleCanvasClick}>
        {components.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center border-2 border-dashed rounded-xl bg-muted/20">
            <Layers className="h-16 w-16 text-muted-foreground/20 mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              Canvas vazio
            </h3>
            <p className="text-sm text-muted-foreground/70 text-center max-w-xs mb-4">
              Adicione componentes para começar a construir seu dashboard
            </p>
            <Button onClick={() => setShowAddPanel(true)} className="gap-2">
              <Plus className="h-4 w-4" />
              Adicionar componente
            </Button>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
              <div
                className="grid gap-4 min-h-[300px] p-4 rounded-xl border-2 border-dashed bg-muted/10"
                style={{ gridTemplateColumns: `repeat(${layoutColumns}, minmax(0, 1fr))` }}
              >
                <AnimatePresence mode="popLayout">
                  {components.map((component, index) => (
                    <CanvasCell
                      key={component.id || `temp-${index}`}
                      component={component}
                      index={index}
                      layoutColumns={layoutColumns}
                      onToggleVisibility={onToggleVisibility}
                      onRemove={onRemoveComponent}
                      onUpdate={handleUpdate}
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
        )}
      </div>

      {/* Selected component properties */}
      <AnimatePresence>
        {selectedIndex !== null && components[selectedIndex] && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="p-3 border-t bg-muted/30"
          >
            <div className="flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">Propriedades</span>
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">Título:</Label>
                <Input
                  value={components[selectedIndex].title || ''}
                  onChange={(e) => handleUpdate(selectedIndex, { title: e.target.value })}
                  placeholder="Título do componente"
                  className="h-7 text-xs w-40"
                />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">Dimensões:</Label>
                <Badge variant="outline">
                  {components[selectedIndex].width}×{components[selectedIndex].height}
                </Badge>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Help text */}
      <div className="p-2 border-t text-center">
        <p className="text-[10px] text-muted-foreground">
          💡 Arraste para reordenar • Clique para selecionar • Use os botões para redimensionar
        </p>
      </div>
    </div>
  );
}
