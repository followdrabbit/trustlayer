import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  DragMoveEvent,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverEvent,
  useDroppable,
  Modifier,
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
  Settings,
  Plus,
  Grid3X3,
  Target,
  PanelLeftClose,
  PanelLeft,
  Magnet,
  Undo2,
  Redo2,
  ZoomIn,
  Copy,
  ZoomOut,
  Maximize2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignHorizontalDistributeCenter,
  AlignVerticalDistributeCenter,
  AlignStartVertical,
  AlignCenterVertical,
  AlignEndVertical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  DashboardComponentType,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';
import { DraggableComponentPalette } from './DraggableComponentPalette';
import { PaletteItemDragOverlay } from './DraggablePaletteItem';
import { useHistoryState, useHistoryKeyboardShortcuts } from '@/hooks/useHistoryState';
import { CanvasMinimap } from './CanvasMinimap';
import { useMarqueeSelection, MarqueeOverlay, rectsIntersect } from './MarqueeSelection';
import { SnapLinesOverlay, useSnapLines, getComponentBounds, type SnapLineInfo } from './SnapLines';
import { toast } from 'sonner';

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
  kpi: { bg: 'bg-primary/10', border: 'border-primary/40', text: 'text-primary' },
  chart: { bg: 'bg-success/10', border: 'border-success/40', text: 'text-success' },
  list: { bg: 'bg-warning/20', border: 'border-warning/40', text: 'text-warning' },
  control: { bg: 'bg-accent', border: 'border-accent', text: 'text-accent-foreground' },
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
  isPartOfMultiSelect,
  onSelect,
}: {
  component: DashboardComponent;
  index: number;
  layoutColumns: number;
  onToggleVisibility: (index: number) => void;
  onRemove: (index: number) => void;
  onUpdate: (index: number, updates: Partial<DashboardComponent>) => void;
  isSelected: boolean;
  isPartOfMultiSelect: boolean;
  onSelect: (index: number, event: React.MouseEvent) => void;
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
      data-component="true"
      data-component-index={index}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{
        opacity: isDragging ? 0.5 : component.isVisible ? 1 : 0.5,
        scale: 1,
      }}
      className={cn(
        'group relative rounded-xl border-2 bg-card overflow-hidden transition-all',
        isSelected 
          ? isPartOfMultiSelect 
            ? 'ring-2 ring-primary/70 border-primary/70 shadow-md' 
            : 'ring-2 ring-primary border-primary shadow-lg'
          : 'border-border hover:border-primary/50 hover:shadow-md',
        isDragging && 'shadow-2xl z-50',
        colors.bg
      )}
      onClick={(e) => { e.stopPropagation(); onSelect(index, e); }}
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
          <TooltipContent>{component.isVisible ? t('canvasEditor.hide') : t('canvasEditor.show')}</TooltipContent>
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
          <TooltipContent>{t('canvasEditor.remove')}</TooltipContent>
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
            {t('canvasEditor.hidden')}
          </Badge>
        </div>
      )}
    </motion.div>
  );
}

// Drag overlay for existing components
function ComponentDragOverlay({ component }: { component: DashboardComponent }) {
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

// Droppable canvas area
function DroppableCanvasArea({ 
  children, 
  isEmpty, 
  isOver 
}: { 
  children: React.ReactNode; 
  isEmpty: boolean; 
  isOver: boolean;
}) {
  const { t } = useTranslation();
  const { setNodeRef, isOver: dropIsOver } = useDroppable({
    id: 'canvas-drop-zone',
  });

  const showDropIndicator = isOver || dropIsOver;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'relative rounded-xl border-2 border-dashed transition-all duration-200 min-h-[300px]',
        isEmpty ? 'bg-muted/20' : 'bg-muted/10',
        showDropIndicator && 'border-primary bg-primary/5 ring-2 ring-primary/20'
      )}
    >
      {/* Drop indicator overlay */}
      <AnimatePresence>
        {showDropIndicator && isEmpty && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-primary/5 backdrop-blur-sm rounded-xl z-10 pointer-events-none"
          >
            <div className="flex flex-col items-center gap-2 text-primary">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center"
              >
                <Target className="h-8 w-8" />
              </motion.div>
              <p className="font-medium text-sm">
                {t('admin.dashboards.canvas.dropHere', 'Solte aqui para adicionar')}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </div>
  );
}

// Grid size for snap-to-grid functionality
const GRID_SIZE = 16;

// Custom snap-to-grid modifier
const createSnapModifier = (gridSize: number, enabled: boolean): Modifier => {
  return ({ transform }) => {
    if (!enabled) return transform;
    
    return {
      ...transform,
      x: Math.round(transform.x / gridSize) * gridSize,
      y: Math.round(transform.y / gridSize) * gridSize,
    };
  };
};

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
  const [activePaletteType, setActivePaletteType] = useState<DashboardComponentType | null>(null);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [showPalette, setShowPalette] = useState(true);
  const [isOverCanvas, setIsOverCanvas] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [showSnapLines, setShowSnapLines] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [showMinimap, setShowMinimap] = useState(true);
  const [minimapMinimized, setMinimapMinimized] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useCallback((node: HTMLDivElement | null) => {
    if (node) {
      canvasNodeRef.current = node;
      (scrollContainerRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
    }
  }, []);
  const canvasNodeRef = useRef<HTMLDivElement | null>(null);

  // Zoom presets
  const ZOOM_LEVELS = [50, 75, 100, 125, 150, 200];
  const MIN_ZOOM = 50;
  const MAX_ZOOM = 200;
  const ZOOM_STEP = 25;

  // Zoom handlers
  const zoomIn = useCallback(() => {
    setZoomLevel((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
  }, []);

  const zoomOut = useCallback(() => {
    setZoomLevel((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP));
  }, []);

  const resetZoom = useCallback(() => {
    setZoomLevel(100);
  }, []);

  const setZoom = useCallback((level: number) => {
    setZoomLevel(Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, level)));
  }, []);

  // History state for undo/redo
  const {
    state: historyComponents,
    setState: setHistoryComponents,
    undo,
    redo,
    canUndo,
    canRedo,
    historyLength,
    futureLength,
  } = useHistoryState<DashboardComponent[]>(components, {
    onUndo: () => toast.info(t('canvasEditor.undone'), { description: t('canvasEditor.changeReverted'), duration: 1500 }),
    onRedo: () => toast.info(t('canvasEditor.redone'), { description: t('canvasEditor.changeReapplied'), duration: 1500 }),
  });

  // Sync history state with parent when history changes
  useEffect(() => {
    if (historyComponents !== components) {
      onComponentsChange(historyComponents);
    }
  }, [historyComponents]);

  // Sync external changes to history (without adding to history stack)
  useEffect(() => {
    if (JSON.stringify(components) !== JSON.stringify(historyComponents)) {
      setHistoryComponents(components, true);
    }
  }, [components]);

  // Enable keyboard shortcuts
  useHistoryKeyboardShortcuts(undo, redo, canUndo, canRedo, true);

  // Handle selection with shift for multi-select
  const handleSelect = useCallback((index: number, event: React.MouseEvent) => {
    if (event.shiftKey) {
      // Multi-select: toggle the index in the selection
      setSelectedIndices((prev) => {
        if (prev.includes(index)) {
          return prev.filter((i) => i !== index);
        }
        return [...prev, index];
      });
    } else if (event.ctrlKey || event.metaKey) {
      // Ctrl/Cmd click: add to selection without removing others
      setSelectedIndices((prev) => {
        if (prev.includes(index)) {
          return prev.filter((i) => i !== index);
        }
        return [...prev, index];
      });
    } else {
      // Normal click: single select
      setSelectedIndices([index]);
    }
  }, []);

  // Duplicate selected components
  const duplicateSelectedComponents = useCallback(() => {
    if (selectedIndices.length === 0) return;

    const sortedIndices = [...selectedIndices].sort((a, b) => a - b);
    const duplicatedComponents: DashboardComponent[] = [];

    sortedIndices.forEach((idx) => {
      const original = components[idx];
      if (original) {
        duplicatedComponents.push({
          ...original,
          id: `${original.componentType}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          title: original.title ? `${original.title} (cópia)` : undefined,
        });
      }
    });

    if (duplicatedComponents.length > 0) {
      const newComponents = [...components, ...duplicatedComponents];
      onComponentsChange(newComponents);
      
      // Select the newly duplicated components
      const newIndices = duplicatedComponents.map((_, i) => components.length + i);
      setSelectedIndices(newIndices);
      
      toast.success(
        duplicatedComponents.length > 1
          ? `${duplicatedComponents.length} componentes duplicados`
          : 'Componente duplicado',
        { description: 'Pressione Ctrl+D para duplicar novamente' }
      );
    }
  }, [components, selectedIndices, onComponentsChange]);

  // Alignment functions for selected components
  const alignComponents = useCallback((alignment: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    if (selectedIndices.length < 2) return;

    const selectedComponents = selectedIndices.map((idx) => ({
      index: idx,
      component: components[idx],
    }));

    // Find the common width to align (use the smallest width as reference)
    const widths = selectedComponents.map((sc) => sc.component.width);
    const minWidth = Math.min(...widths);
    const maxWidth = Math.max(...widths);

    let updatedComponents = [...components];

    if (alignment === 'left') {
      // Align all to the minimum width (smallest)
      selectedComponents.forEach(({ index }) => {
        updatedComponents[index] = { ...updatedComponents[index], width: minWidth };
      });
      toast.success('Componentes alinhados à esquerda', { description: `Largura: ${minWidth}` });
    } else if (alignment === 'right') {
      // Align all to the maximum width (largest)
      selectedComponents.forEach(({ index }) => {
        updatedComponents[index] = { ...updatedComponents[index], width: maxWidth };
      });
      toast.success('Componentes alinhados à direita', { description: `Largura: ${maxWidth}` });
    } else if (alignment === 'center') {
      // Set all to the average/median width
      const avgWidth = Math.round(widths.reduce((a, b) => a + b, 0) / widths.length);
      const centeredWidth = Math.max(1, Math.min(layoutColumns, avgWidth));
      selectedComponents.forEach(({ index }) => {
        updatedComponents[index] = { ...updatedComponents[index], width: centeredWidth };
      });
      toast.success('Componentes centralizados', { description: `Largura: ${centeredWidth}` });
    } else if (alignment === 'top') {
      // Set all to minimum height
      const heights = selectedComponents.map((sc) => sc.component.height);
      const minHeight = Math.min(...heights);
      selectedComponents.forEach(({ index }) => {
        updatedComponents[index] = { ...updatedComponents[index], height: minHeight };
      });
      toast.success('Alturas alinhadas ao topo', { description: `Altura: ${minHeight}` });
    } else if (alignment === 'bottom') {
      // Set all to maximum height
      const heights = selectedComponents.map((sc) => sc.component.height);
      const maxHeight = Math.max(...heights);
      selectedComponents.forEach(({ index }) => {
        updatedComponents[index] = { ...updatedComponents[index], height: maxHeight };
      });
      toast.success('Alturas alinhadas à base', { description: `Altura: ${maxHeight}` });
    } else if (alignment === 'middle') {
      // Set all to average height
      const heights = selectedComponents.map((sc) => sc.component.height);
      const avgHeight = Math.round(heights.reduce((a, b) => a + b, 0) / heights.length);
      const centeredHeight = Math.max(1, Math.min(4, avgHeight));
      selectedComponents.forEach(({ index }) => {
        updatedComponents[index] = { ...updatedComponents[index], height: centeredHeight };
      });
      toast.success('Alturas centralizadas', { description: `Altura: ${centeredHeight}` });
    }

    onComponentsChange(updatedComponents);
  }, [components, selectedIndices, onComponentsChange, layoutColumns]);

  // Distribute components uniformly (equal widths or heights)
  const distributeComponents = useCallback((direction: 'horizontal' | 'vertical') => {
    if (selectedIndices.length < 2) return;

    let updatedComponents = [...components];

    if (direction === 'horizontal') {
      // Calculate total available width and distribute equally
      const totalWidth = layoutColumns;
      const equalWidth = Math.max(1, Math.floor(totalWidth / selectedIndices.length));
      
      selectedIndices.forEach((idx) => {
        updatedComponents[idx] = { ...updatedComponents[idx], width: equalWidth };
      });
      toast.success('Larguras distribuídas uniformemente', { description: `Largura: ${equalWidth} cada` });
    } else {
      // Distribute heights equally (1-4 range)
      const equalHeight = 2; // Default balanced height
      selectedIndices.forEach((idx) => {
        updatedComponents[idx] = { ...updatedComponents[idx], height: equalHeight };
      });
      toast.success('Alturas distribuídas uniformemente', { description: `Altura: ${equalHeight} cada` });
    }

    onComponentsChange(updatedComponents);
  }, [components, selectedIndices, onComponentsChange, layoutColumns]);

  // Match size of first selected component to all others
  const matchSize = useCallback((dimension: 'width' | 'height' | 'both') => {
    if (selectedIndices.length < 2) return;

    const referenceComponent = components[selectedIndices[0]];
    if (!referenceComponent) return;

    let updatedComponents = [...components];

    selectedIndices.forEach((idx) => {
      if (dimension === 'width' || dimension === 'both') {
        updatedComponents[idx] = { ...updatedComponents[idx], width: referenceComponent.width };
      }
      if (dimension === 'height' || dimension === 'both') {
        updatedComponents[idx] = { ...updatedComponents[idx], height: referenceComponent.height };
      }
    });

    const sizeText = dimension === 'both' 
      ? `${referenceComponent.width}×${referenceComponent.height}`
      : dimension === 'width' ? `Largura: ${referenceComponent.width}` : `Altura: ${referenceComponent.height}`;

    toast.success('Tamanhos igualados', { description: sizeText });
    onComponentsChange(updatedComponents);
  }, [components, selectedIndices, onComponentsChange]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

      // Duplicate selected components (Ctrl+D)
      if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
        event.preventDefault();
        duplicateSelectedComponents();
        return;
      }

      // Delete selected components
      if ((event.key === 'Delete' || event.key === 'Backspace') && selectedIndices.length > 0) {
        event.preventDefault();
        // Remove in reverse order to maintain correct indices
        const sortedIndices = [...selectedIndices].sort((a, b) => b - a);
        sortedIndices.forEach((idx) => onRemoveComponent(idx));
        setSelectedIndices([]);
        toast.info(
          selectedIndices.length > 1 
            ? `${selectedIndices.length} componentes removidos` 
            : 'Componente removido'
        );
        return;
      }

      // Escape to deselect all
      if (event.key === 'Escape') {
        setSelectedIndices([]);
        return;
      }

      // Select all (Ctrl+A)
      if ((event.ctrlKey || event.metaKey) && event.key === 'a') {
        event.preventDefault();
        setSelectedIndices(components.map((_, i) => i));
        toast.info(`${components.length} componentes selecionados`);
        return;
      }

      // Zoom shortcuts (Ctrl/Cmd + Plus/Minus)
      if ((event.ctrlKey || event.metaKey) && (event.key === '+' || event.key === '=')) {
        event.preventDefault();
        zoomIn();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key === '-') {
        event.preventDefault();
        zoomOut();
        return;
      }

      // Reset zoom (Ctrl/Cmd + 0)
      if ((event.ctrlKey || event.metaKey) && event.key === '0') {
        event.preventDefault();
        resetZoom();
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndices, onRemoveComponent, zoomIn, zoomOut, resetZoom, components.length, duplicateSelectedComponents]);

  // Handle mouse wheel zoom (Ctrl + Scroll)
  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      
      // Check if mouse is over the canvas area
      const canvasNode = canvasNodeRef.current;
      if (!canvasNode) return;
      
      const rect = canvasNode.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        return;
      }

      event.preventDefault();
      
      // Zoom in/out based on scroll direction
      if (event.deltaY < 0) {
        zoomIn();
      } else {
        zoomOut();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    return () => window.removeEventListener('wheel', handleWheel);
  }, [zoomIn, zoomOut]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  // Snap modifier with current state
  const snapModifier = useMemo(
    () => createSnapModifier(GRID_SIZE, snapEnabled),
    [snapEnabled]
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
    const { active } = event;
    const activeIdStr = String(active.id);

    // Check if dragging from palette
    if (activeIdStr.startsWith('palette-')) {
      const componentType = activeIdStr.replace('palette-', '') as DashboardComponentType;
      setActivePaletteType(componentType);
      setActiveId(null);
    } else {
      // Dragging existing component
      setActiveId(activeIdStr);
      setActivePaletteType(null);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { over } = event;
    setIsOverCanvas(over?.id === 'canvas-drop-zone' || sortableIds.includes(String(over?.id)));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    // Check if dropping from palette
    if (String(active.id).startsWith('palette-') && over) {
      const componentType = String(active.id).replace('palette-', '') as DashboardComponentType;
      onAddComponent(componentType);
    } else if (over && active.id !== over.id) {
      // Reordering existing components
      const oldIndex = sortableIds.indexOf(String(active.id));
      const newIndex = sortableIds.indexOf(String(over.id));

      if (oldIndex !== -1 && newIndex !== -1) {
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
    }

    setActiveId(null);
    setActivePaletteType(null);
    setIsOverCanvas(false);
  };

  const handleUpdate = (index: number, updates: Partial<DashboardComponent>) => {
    const updated = components.map((c, i) => (i === index ? { ...c, ...updates } : c));
    onComponentsChange(updated);
  };

  const handleCanvasClick = () => {
    setSelectedIndices([]);
  };

  // Handle minimap navigation
  const handleMinimapNavigate = useCallback((scrollTop: number, scrollLeft: number) => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollTop,
        left: scrollLeft,
        behavior: 'smooth',
      });
    }
  }, []);

  // Grid container ref for marquee selection
  const gridContainerRef = useRef<HTMLDivElement>(null);

  // Handle marquee selection complete
  const handleMarqueeSelectionComplete = useCallback((selectionRect: DOMRect) => {
    if (!gridContainerRef.current) return;
    
    const componentElements = gridContainerRef.current.querySelectorAll('[data-component="true"]');
    const newSelectedIndices: number[] = [];
    
    componentElements.forEach((element) => {
      const index = parseInt(element.getAttribute('data-component-index') || '-1', 10);
      if (index < 0) return;
      
      const elementRect = element.getBoundingClientRect();
      const containerRect = gridContainerRef.current!.getBoundingClientRect();
      
      // Get element position relative to grid container
      const scale = zoomLevel / 100;
      const relativeRect = new DOMRect(
        (elementRect.left - containerRect.left + (scrollContainerRef.current?.scrollLeft || 0)) / scale,
        (elementRect.top - containerRect.top + (scrollContainerRef.current?.scrollTop || 0)) / scale,
        elementRect.width / scale,
        elementRect.height / scale
      );
      
      if (rectsIntersect(selectionRect, relativeRect)) {
        newSelectedIndices.push(index);
      }
    });
    
    if (newSelectedIndices.length > 0) {
      setSelectedIndices(newSelectedIndices);
      toast.info(`${newSelectedIndices.length} componentes selecionados`);
    }
  }, [zoomLevel]);

  // Marquee selection hook
  const { isSelecting, marqueeRect, handleMouseDown: handleMarqueeMouseDown } = useMarqueeSelection({
    containerRef: gridContainerRef,
    onSelectionComplete: handleMarqueeSelectionComplete,
    isEnabled: components.length > 0,
    zoomLevel,
  });

  // Find the active component index
  const activeComponentIndex = useMemo(() => {
    if (!activeId) return null;
    const index = components.findIndex((c, i) => (c.id || `temp-${i}`) === activeId);
    return index >= 0 ? index : null;
  }, [activeId, components]);

  // Snap lines hook
  const { snapLines, containerRect, updateSnapLines, clearSnapLines } = useSnapLines(
    !!activeId && !activePaletteType,
    activeComponentIndex,
    gridContainerRef,
    scrollContainerRef,
    zoomLevel
  );

  // Update snap lines during drag
  const handleDragMove = useCallback((event: DragMoveEvent) => {
    if (showSnapLines && activeId && !activePaletteType) {
      // Use requestAnimationFrame for performance
      requestAnimationFrame(() => {
        updateSnapLines();
      });
    }
  }, [showSnapLines, activeId, activePaletteType, updateSnapLines]);

  // Clear snap lines when drag ends
  useEffect(() => {
    if (!activeId) {
      clearSnapLines();
    }
  }, [activeId, clearSnapLines]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      modifiers={[snapModifier]}
      onDragStart={handleDragStart}
      onDragMove={handleDragMove}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="h-full flex">
        {/* Side palette */}
        <AnimatePresence mode="wait">
          {showPalette && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="border-r bg-card overflow-hidden"
            >
              <DraggableComponentPalette onAddComponent={onAddComponent} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main canvas area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="flex items-center justify-between p-3 border-b bg-muted/30">
            <div className="flex items-center gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setShowPalette(!showPalette)}
                  >
                    {showPalette ? (
                      <PanelLeftClose className="h-4 w-4" />
                    ) : (
                      <PanelLeft className="h-4 w-4" />
                    )}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {showPalette 
                    ? t('dashboardEditor.toolbar.hidePalette')
                    : t('dashboardEditor.toolbar.showPalette')
                  }
                </TooltipContent>
              </Tooltip>
              
              <div className="h-4 w-px bg-border mx-1" />
              
              {/* Snap to grid toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={snapEnabled ? 'secondary' : 'ghost'}
                    size="sm"
                    className={cn('h-8 gap-1.5 text-xs', snapEnabled && 'bg-primary/10 text-primary')}
                    onClick={() => setSnapEnabled(!snapEnabled)}
                  >
                    <Magnet className="h-3.5 w-3.5" />
                    {t('dashboardEditor.toolbar.snap')}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {snapEnabled 
                    ? t('dashboardEditor.toolbar.disableSnap')
                    : t('dashboardEditor.toolbar.enableSnap')
                  }
                </TooltipContent>
              </Tooltip>
              
              {/* Show snap lines toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={showSnapLines ? 'secondary' : 'ghost'}
                    size="sm"
                    className={cn('h-8 gap-1.5 text-xs', showSnapLines && 'bg-primary/10 text-primary')}
                    onClick={() => setShowSnapLines(!showSnapLines)}
                  >
                    <Target className="h-3.5 w-3.5" />
                    {t('dashboardEditor.toolbar.guides')}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {showSnapLines 
                    ? t('dashboardEditor.toolbar.hideSnapLines')
                    : t('dashboardEditor.toolbar.showSnapLines')
                  }
                </TooltipContent>
              </Tooltip>
              
              {/* Show grid toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant={showGrid ? 'secondary' : 'ghost'}
                    size="sm"
                    className={cn('h-8 gap-1.5 text-xs', showGrid && 'bg-primary/10 text-primary')}
                    onClick={() => setShowGrid(!showGrid)}
                  >
                    <Grid3X3 className="h-3.5 w-3.5" />
                    {t('dashboardEditor.toolbar.grid')}
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {showGrid 
                    ? t('dashboardEditor.toolbar.hideGrid')
                    : t('dashboardEditor.toolbar.showGrid')
                  }
                </TooltipContent>
              </Tooltip>
              
              <div className="h-4 w-px bg-border mx-1" />
              
              {/* Undo/Redo buttons */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={undo}
                    disabled={!canUndo}
                  >
                    <Undo2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {t('dashboardEditor.toolbar.undoTooltip')}
                  {historyLength > 0 && <span className="ml-1 opacity-70">({historyLength})</span>}
                </TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={redo}
                    disabled={!canRedo}
                  >
                    <Redo2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  {t('dashboardEditor.toolbar.redoTooltip')}
                  {futureLength > 0 && <span className="ml-1 opacity-70">({futureLength})</span>}
                </TooltipContent>
              </Tooltip>
              
              <div className="h-4 w-px bg-border mx-1" />
              
              {/* Zoom controls */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={zoomOut}
                    disabled={zoomLevel <= MIN_ZOOM}
                  >
                    <ZoomOut className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Zoom out (Ctrl+-)</TooltipContent>
              </Tooltip>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2 text-xs font-medium min-w-[60px]"
                  >
                    {zoomLevel}%
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="min-w-[100px]">
                  {ZOOM_LEVELS.map((level) => (
                    <DropdownMenuItem
                      key={level}
                      onClick={() => setZoom(level)}
                      className={cn(
                        'justify-center',
                        zoomLevel === level && 'bg-primary/10 text-primary font-medium'
                      )}
                    >
                      {level}%
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={zoomIn}
                    disabled={zoomLevel >= MAX_ZOOM}
                  >
                    <ZoomIn className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Zoom in (Ctrl++)</TooltipContent>
              </Tooltip>
              
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={resetZoom}
                    disabled={zoomLevel === 100}
                  >
                    <Maximize2 className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Reset zoom (Ctrl+0)</TooltipContent>
              </Tooltip>
              
              <div className="h-4 w-px bg-border mx-1" />
              
              <span className="text-sm font-medium">Canvas</span>
              <Badge variant="outline" className="text-xs">
                {layoutColumns} colunas
              </Badge>
            </div>
            <div className="flex items-center gap-3">
              {(canUndo || canRedo) && (
                <Badge variant="outline" className="text-[10px] gap-1">
                  <Undo2 className="h-3 w-3" />
                  {historyLength} | {futureLength}
                </Badge>
              )}
              {snapEnabled && (
                <Badge variant="secondary" className="text-[10px] gap-1">
                  <Magnet className="h-3 w-3" />
                  {GRID_SIZE}px
                </Badge>
              )}
              {showSnapLines && (
                <Badge variant="secondary" className="text-[10px] gap-1">
                  <Target className="h-3 w-3" />
                  Guias
                </Badge>
              )}
              <span className="text-xs text-muted-foreground">
                {components.length} componentes
              </span>
            </div>
          </div>

          {/* Canvas Grid */}
          <div 
            ref={canvasRef}
            className={cn(
              "flex-1 p-4 overflow-auto transition-all relative",
              showGrid && "canvas-grid-bg"
            )} 
            onClick={handleCanvasClick}
            style={showGrid ? {
              backgroundImage: `
                linear-gradient(to right, hsl(var(--border) / 0.3) 1px, transparent 1px),
                linear-gradient(to bottom, hsl(var(--border) / 0.3) 1px, transparent 1px)
              `,
              backgroundSize: `${GRID_SIZE * (zoomLevel / 100)}px ${GRID_SIZE * (zoomLevel / 100)}px`,
            } : undefined}
          >
            <div 
              className="transition-transform duration-200 origin-top-left"
              style={{ 
                transform: `scale(${zoomLevel / 100})`,
                width: `${100 / (zoomLevel / 100)}%`,
              }}
            >
              <DroppableCanvasArea isEmpty={components.length === 0} isOver={isOverCanvas}>
              {components.length === 0 ? (
                <div className="h-full min-h-[300px] flex flex-col items-center justify-center p-8">
                  <Layers className="h-16 w-16 text-muted-foreground/20 mb-4" />
                  <h3 className="text-lg font-medium text-muted-foreground mb-2">
                    Canvas vazio
                  </h3>
                  <p className="text-sm text-muted-foreground/70 text-center max-w-xs mb-4">
                    Arraste componentes da paleta lateral para começar
                  </p>
                  <div className="flex items-center gap-2 mb-4">
                    {snapEnabled && (
                      <Badge variant="outline" className="text-[10px] gap-1">
                        <Magnet className="h-3 w-3" />
                        Snap: {GRID_SIZE}px
                      </Badge>
                    )}
                    {showGrid && (
                      <Badge variant="outline" className="text-[10px] gap-1">
                        <Grid3X3 className="h-3 w-3" />
                        Grade visível
                      </Badge>
                    )}
                  </div>
                  <Button 
                    variant="outline" 
                    onClick={() => setShowPalette(true)} 
                    className="gap-2"
                  >
                    <Plus className="h-4 w-4" />
                    Abrir paleta
                  </Button>
                </div>
              ) : (
                <SortableContext items={sortableIds} strategy={rectSortingStrategy}>
                  <div
                    ref={gridContainerRef}
                    className="grid gap-4 p-4 relative"
                    style={{ gridTemplateColumns: `repeat(${layoutColumns}, minmax(0, 1fr))` }}
                    onMouseDown={handleMarqueeMouseDown}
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
                          isSelected={selectedIndices.includes(index)}
                          isPartOfMultiSelect={selectedIndices.length > 1 && selectedIndices.includes(index)}
                          onSelect={handleSelect}
                        />
                      ))}
                    </AnimatePresence>
                    
                    {/* Marquee selection overlay */}
                    <MarqueeOverlay 
                      marqueeRect={marqueeRect} 
                      isSelecting={isSelecting} 
                      zoomLevel={zoomLevel}
                    />
                    
                    {/* Snap lines overlay */}
                    {showSnapLines && (
                      <SnapLinesOverlay
                        snapLines={snapLines}
                        containerRect={containerRect}
                        zoomLevel={zoomLevel}
                      />
                    )}
                  </div>
                </SortableContext>
              )}
            </DroppableCanvasArea>
            </div>

            {/* Minimap */}
            <CanvasMinimap
              components={components}
              layoutColumns={layoutColumns}
              selectedIndices={selectedIndices}
              scrollContainerRef={scrollContainerRef}
              zoomLevel={zoomLevel}
              onNavigate={handleMinimapNavigate}
              isVisible={showMinimap}
              onToggleVisibility={() => setShowMinimap(!showMinimap)}
              isMinimized={minimapMinimized}
              onToggleMinimize={() => setMinimapMinimized(!minimapMinimized)}
            />
          </div>

          {/* Selected component properties */}
          <AnimatePresence>
            {selectedIndices.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="p-3 border-t bg-muted/30"
              >
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center gap-2">
                    <Settings className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      {selectedIndices.length === 1 ? 'Propriedades' : `${selectedIndices.length} selecionados`}
                    </span>
                  </div>
                  
                  {selectedIndices.length === 1 && components[selectedIndices[0]] && (
                    <>
                      <div className="flex items-center gap-2">
                        <Label className="text-xs">Título:</Label>
                        <Input
                          value={components[selectedIndices[0]].title || ''}
                          onChange={(e) => handleUpdate(selectedIndices[0], { title: e.target.value })}
                          placeholder="Título do componente"
                          className="h-7 text-xs w-40"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Label className="text-xs">Dimensões:</Label>
                        <Badge variant="outline">
                          {components[selectedIndices[0]].width}×{components[selectedIndices[0]].height}
                        </Badge>
                      </div>
                    </>
                  )}
                  
                  {selectedIndices.length > 1 && (
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Alignment controls */}
                      <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-muted/50">
                        <span className="text-[10px] text-muted-foreground mr-1">Largura:</span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => alignComponents('left')}
                            >
                              <AlignLeft className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Usar menor largura</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => alignComponents('center')}
                            >
                              <AlignCenter className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Usar largura média</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => alignComponents('right')}
                            >
                              <AlignRight className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Usar maior largura</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => distributeComponents('horizontal')}
                            >
                              <AlignHorizontalDistributeCenter className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Distribuir larguras uniformemente</TooltipContent>
                        </Tooltip>
                      </div>

                      {/* Height alignment */}
                      <div className="flex items-center gap-1 px-2 py-1 rounded-md bg-muted/50">
                        <span className="text-[10px] text-muted-foreground mr-1">Altura:</span>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => alignComponents('top')}
                            >
                              <AlignStartVertical className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Usar menor altura</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => alignComponents('middle')}
                            >
                              <AlignCenterVertical className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Usar altura média</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => alignComponents('bottom')}
                            >
                              <AlignEndVertical className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Usar maior altura</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6"
                              onClick={() => distributeComponents('vertical')}
                            >
                              <AlignVerticalDistributeCenter className="h-3.5 w-3.5" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent className="text-[10px]">Distribuir alturas uniformemente</TooltipContent>
                        </Tooltip>
                      </div>

                      {/* Match size dropdown */}
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="h-7 text-xs gap-1"
                          >
                            <Target className="h-3 w-3" />
                            Igualar
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuItem onClick={() => matchSize('width')}>
                            <AlignLeft className="h-3.5 w-3.5 mr-2" />
                            Igualar larguras
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => matchSize('height')}>
                            <AlignStartVertical className="h-3.5 w-3.5 mr-2" />
                            Igualar alturas
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => matchSize('both')}>
                            <Grid3X3 className="h-3.5 w-3.5 mr-2" />
                            Igualar tamanhos
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <div className="h-4 w-px bg-border" />

                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs gap-1"
                        onClick={duplicateSelectedComponents}
                      >
                        <Copy className="h-3 w-3" />
                        Duplicar ({selectedIndices.length})
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-7 text-xs gap-1 text-destructive hover:text-destructive"
                        onClick={() => {
                          const sortedIndices = [...selectedIndices].sort((a, b) => b - a);
                          sortedIndices.forEach((idx) => onRemoveComponent(idx));
                          setSelectedIndices([]);
                          toast.info(`${selectedIndices.length} componentes removidos`);
                        }}
                      >
                        <Trash2 className="h-3 w-3" />
                        Remover
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => setSelectedIndices([])}
                      >
                        Limpar
                      </Button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Help text */}
          <div className="p-2 border-t text-center">
            <p className="text-[10px] text-muted-foreground">
              💡 <kbd className="px-1 py-0.5 rounded bg-muted text-[9px]">Arrastar</kbd> Seleção retangular • 
              <kbd className="px-1 py-0.5 rounded bg-muted text-[9px] ml-1">Shift+Click</kbd> Multi-seleção • 
              <kbd className="px-1 py-0.5 rounded bg-muted text-[9px] ml-1">Ctrl+A</kbd> Selecionar todos • 
              <kbd className="px-1 py-0.5 rounded bg-muted text-[9px] ml-1">Ctrl+D</kbd> Duplicar • 
              <kbd className="px-1 py-0.5 rounded bg-muted text-[9px] ml-1">Del</kbd> Remover
            </p>
          </div>
        </div>
      </div>

      {/* Drag overlay */}
      <DragOverlay>
        {activePaletteType && (
          <PaletteItemDragOverlay type={activePaletteType} />
        )}
        {activeComponent && (
          <ComponentDragOverlay component={activeComponent} />
        )}
      </DragOverlay>
    </DndContext>
  );
}
