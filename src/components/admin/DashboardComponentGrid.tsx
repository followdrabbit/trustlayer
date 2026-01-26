import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Settings,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface DashboardComponentGridProps {
  components: DashboardComponent[];
  layoutColumns: number;
  onComponentsChange: (components: DashboardComponent[]) => void;
  onRemoveComponent: (index: number) => void;
  onToggleVisibility: (index: number) => void;
}

interface SortableComponentItemProps {
  component: DashboardComponent;
  index: number;
  layoutColumns: number;
  onToggleVisibility: (index: number) => void;
  onRemove: (index: number) => void;
  onWidthChange: (index: number, width: number) => void;
  onHeightChange: (index: number, height: number) => void;
}

function SortableComponentItem({
  component,
  index,
  layoutColumns,
  onToggleVisibility,
  onRemove,
  onWidthChange,
  onHeightChange,
}: SortableComponentItemProps) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];
  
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
  };

  const categoryColors: Record<string, string> = {
    kpi: 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20',
    chart: 'bg-green-500/10 text-green-600 dark:text-green-400 border-green-500/20',
    list: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20',
    control: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ 
        opacity: isDragging ? 0.5 : 1, 
        scale: 1,
      }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        'group relative flex items-stretch gap-0 rounded-lg border bg-card overflow-hidden transition-shadow',
        isDragging && 'shadow-lg ring-2 ring-primary/20',
        !component.isVisible && 'opacity-60'
      )}
    >
      {/* Drag Handle */}
      <div
        {...attributes}
        {...listeners}
        className="flex items-center justify-center px-2 bg-muted/50 border-r cursor-grab active:cursor-grabbing hover:bg-muted transition-colors"
      >
        <GripVertical className="h-4 w-4 text-muted-foreground" />
      </div>

      {/* Component Info */}
      <div className="flex-1 flex items-center gap-3 p-3 min-w-0">
        <Badge 
          variant="outline" 
          className={cn("shrink-0", categoryColors[meta.category])}
        >
          {meta.category}
        </Badge>
        
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">
            {t(meta.labelKey, component.componentType)}
          </p>
          <p className="text-xs text-muted-foreground">
            Posição: Linha {component.positionRow + 1}, Coluna {component.positionCol + 1}
          </p>
        </div>
      </div>

      {/* Size Controls */}
      <div className="flex items-center gap-2 px-3 border-l bg-muted/30">
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-xs text-muted-foreground">W:</span>
            </TooltipTrigger>
            <TooltipContent>Largura (colunas)</TooltipContent>
          </Tooltip>
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onWidthChange(index, Math.max(1, component.width - 1))}
              disabled={component.width <= 1}
            >
              <Minimize2 className="h-3 w-3" />
            </Button>
            <span className="w-6 text-center text-sm font-medium">{component.width}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onWidthChange(index, Math.min(layoutColumns, component.width + 1))}
              disabled={component.width >= layoutColumns}
            >
              <Maximize2 className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <div className="w-px h-6 bg-border" />

        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="text-xs text-muted-foreground">H:</span>
            </TooltipTrigger>
            <TooltipContent>Altura (linhas)</TooltipContent>
          </Tooltip>
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onHeightChange(index, Math.max(1, component.height - 1))}
              disabled={component.height <= 1}
            >
              <Minimize2 className="h-3 w-3" />
            </Button>
            <span className="w-6 text-center text-sm font-medium">{component.height}</span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onHeightChange(index, Math.min(4, component.height + 1))}
              disabled={component.height >= 4}
            >
              <Maximize2 className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 px-2 border-l">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => onToggleVisibility(index)}
            >
              {component.isVisible ? (
                <Eye className="h-4 w-4" />
              ) : (
                <EyeOff className="h-4 w-4" />
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            {component.isVisible ? 'Ocultar componente' : 'Exibir componente'}
          </TooltipContent>
        </Tooltip>
        
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => onRemove(index)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>Remover componente</TooltipContent>
        </Tooltip>
      </div>
    </motion.div>
  );
}

function ComponentDragOverlay({ component }: { component: DashboardComponent }) {
  const { t } = useTranslation();
  const meta = COMPONENT_TYPE_METADATA[component.componentType];

  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border-2 border-primary bg-card shadow-xl">
      <GripVertical className="h-4 w-4 text-primary" />
      <Badge variant="outline">{meta.category}</Badge>
      <span className="font-medium text-sm">
        {t(meta.labelKey, component.componentType)}
      </span>
    </div>
  );
}

export function DashboardComponentGrid({
  components,
  layoutColumns,
  onComponentsChange,
  onRemoveComponent,
  onToggleVisibility,
}: DashboardComponentGridProps) {
  const { t } = useTranslation();
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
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

      const newComponents = arrayMove(components, oldIndex, newIndex);
      
      // Update position_row based on new order
      const updatedComponents = newComponents.map((c, i) => ({
        ...c,
        positionRow: i,
      }));

      onComponentsChange(updatedComponents);
    }
  };

  const handleWidthChange = (index: number, width: number) => {
    const updated = components.map((c, i) =>
      i === index ? { ...c, width } : c
    );
    onComponentsChange(updated);
  };

  const handleHeightChange = (index: number, height: number) => {
    const updated = components.map((c, i) =>
      i === index ? { ...c, height } : c
    );
    onComponentsChange(updated);
  };

  if (components.length === 0) {
    return null;
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={sortableIds} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {components.map((component, index) => (
            <SortableComponentItem
              key={component.id || `temp-${index}`}
              component={component}
              index={index}
              layoutColumns={layoutColumns}
              onToggleVisibility={onToggleVisibility}
              onRemove={onRemoveComponent}
              onWidthChange={handleWidthChange}
              onHeightChange={handleHeightChange}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay>
        {activeComponent && <ComponentDragOverlay component={activeComponent} />}
      </DragOverlay>
    </DndContext>
  );
}
