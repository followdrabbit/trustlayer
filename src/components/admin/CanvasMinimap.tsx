import React, { useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, Minimize2, Maximize2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import {
  DashboardComponent,
  COMPONENT_TYPE_METADATA,
} from '@/lib/dashboardConfig';

interface CanvasMinimapProps {
  components: DashboardComponent[];
  layoutColumns: number;
  selectedIndices: number[];
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  zoomLevel: number;
  onNavigate: (scrollTop: number, scrollLeft: number) => void;
  isVisible: boolean;
  onToggleVisibility: () => void;
  isMinimized: boolean;
  onToggleMinimize: () => void;
}

const categoryColors: Record<string, string> = {
  kpi: 'bg-blue-500',
  chart: 'bg-green-500',
  list: 'bg-orange-500',
  control: 'bg-purple-500',
};

export function CanvasMinimap({
  components,
  layoutColumns,
  selectedIndices,
  scrollContainerRef,
  zoomLevel,
  onNavigate,
  isVisible,
  onToggleVisibility,
  isMinimized,
  onToggleMinimize,
}: CanvasMinimapProps) {
  const minimapRef = useRef<HTMLDivElement>(null);

  // Calculate minimap dimensions
  const MINIMAP_WIDTH = 180;
  const CELL_SIZE = Math.floor(MINIMAP_WIDTH / layoutColumns);
  
  // Calculate number of rows based on components
  const maxRow = useMemo(() => {
    if (components.length === 0) return 1;
    let row = 0;
    let col = 0;
    components.forEach((comp) => {
      if (col + comp.width > layoutColumns) {
        row += 1;
        col = 0;
      }
      row = Math.max(row, Math.floor(col / layoutColumns));
      col += comp.width;
    });
    return Math.max(1, Math.ceil(components.length / layoutColumns) + 1);
  }, [components, layoutColumns]);

  const MINIMAP_HEIGHT = Math.min(200, maxRow * CELL_SIZE + 20);

  // Calculate viewport indicator position and size
  const viewportIndicator = useMemo(() => {
    if (!scrollContainerRef.current) {
      return { x: 0, y: 0, width: MINIMAP_WIDTH, height: MINIMAP_HEIGHT };
    }

    const container = scrollContainerRef.current;
    const contentWidth = container.scrollWidth;
    const contentHeight = container.scrollHeight;
    const viewWidth = container.clientWidth;
    const viewHeight = container.clientHeight;

    // Scale factor from content to minimap
    const scaleX = MINIMAP_WIDTH / contentWidth;
    const scaleY = MINIMAP_HEIGHT / contentHeight;

    return {
      x: container.scrollLeft * scaleX,
      y: container.scrollTop * scaleY,
      width: Math.max(20, viewWidth * scaleX),
      height: Math.max(15, viewHeight * scaleY),
    };
  }, [scrollContainerRef.current?.scrollLeft, scrollContainerRef.current?.scrollTop, 
      scrollContainerRef.current?.scrollWidth, scrollContainerRef.current?.scrollHeight,
      scrollContainerRef.current?.clientWidth, scrollContainerRef.current?.clientHeight,
      MINIMAP_HEIGHT]);

  // Handle click on minimap to navigate
  const handleMinimapClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!scrollContainerRef.current || !minimapRef.current) return;

    const rect = minimapRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;

    const container = scrollContainerRef.current;
    const contentWidth = container.scrollWidth;
    const contentHeight = container.scrollHeight;

    // Scale from minimap to content
    const scaleX = contentWidth / MINIMAP_WIDTH;
    const scaleY = contentHeight / MINIMAP_HEIGHT;

    // Center the viewport on click position
    const targetScrollLeft = (clickX * scaleX) - (container.clientWidth / 2);
    const targetScrollTop = (clickY * scaleY) - (container.clientHeight / 2);

    onNavigate(
      Math.max(0, Math.min(targetScrollTop, contentHeight - container.clientHeight)),
      Math.max(0, Math.min(targetScrollLeft, contentWidth - container.clientWidth))
    );
  }, [scrollContainerRef, onNavigate, MINIMAP_HEIGHT]);

  // Calculate component positions in minimap
  const componentRects = useMemo(() => {
    const rects: { x: number; y: number; width: number; height: number; category: string; isSelected: boolean }[] = [];
    let currentRow = 0;
    let currentCol = 0;

    components.forEach((comp, index) => {
      // Check if component fits in current row
      if (currentCol + comp.width > layoutColumns) {
        currentRow += 1;
        currentCol = 0;
      }

      const meta = COMPONENT_TYPE_METADATA[comp.componentType];
      
      rects.push({
        x: currentCol * CELL_SIZE + 2,
        y: currentRow * CELL_SIZE * comp.height + 2,
        width: comp.width * CELL_SIZE - 4,
        height: comp.height * CELL_SIZE - 4,
        category: meta.category,
        isSelected: selectedIndices.includes(index),
      });

      currentCol += comp.width;
      if (currentCol >= layoutColumns) {
        currentRow += 1;
        currentCol = 0;
      }
    });

    return rects;
  }, [components, layoutColumns, CELL_SIZE, selectedIndices]);

  if (!isVisible) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="absolute bottom-4 right-4 z-20"
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="secondary"
              size="icon"
              className="h-10 w-10 rounded-xl shadow-lg"
              onClick={onToggleVisibility}
            >
              <Map className="h-5 w-5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">Mostrar mini-mapa</TooltipContent>
        </Tooltip>
      </motion.div>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className={cn(
          "absolute bottom-4 right-4 z-20 rounded-xl border bg-card/95 backdrop-blur-sm shadow-xl overflow-hidden",
          isMinimized ? "w-auto" : ""
        )}
        style={{ width: isMinimized ? 'auto' : MINIMAP_WIDTH + 8 }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-2 py-1.5 bg-muted/50 border-b">
          <div className="flex items-center gap-1.5">
            <Map className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
              Mini-mapa
            </span>
          </div>
          <div className="flex items-center gap-0.5">
            {!isMinimized && (
              <Badge variant="outline" className="text-[9px] px-1 py-0 h-4">
                {zoomLevel}%
              </Badge>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                  onClick={onToggleMinimize}
                >
                  {isMinimized ? (
                    <Maximize2 className="h-3 w-3" />
                  ) : (
                    <Minimize2 className="h-3 w-3" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="text-[10px]">
                {isMinimized ? 'Expandir' : 'Minimizar'}
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5"
                  onClick={onToggleVisibility}
                >
                  <X className="h-3 w-3" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="left" className="text-[10px]">Fechar</TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Minimap content */}
        <AnimatePresence>
          {!isMinimized && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <div
                ref={minimapRef}
                className="relative cursor-crosshair p-1"
                style={{ height: MINIMAP_HEIGHT }}
                onClick={handleMinimapClick}
              >
                {/* Grid background */}
                <div 
                  className="absolute inset-1 rounded bg-muted/30"
                  style={{
                    backgroundImage: `
                      linear-gradient(to right, hsl(var(--border) / 0.2) 1px, transparent 1px),
                      linear-gradient(to bottom, hsl(var(--border) / 0.2) 1px, transparent 1px)
                    `,
                    backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
                  }}
                />

                {/* Component rectangles */}
                {componentRects.map((rect, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={cn(
                      "absolute rounded-sm transition-all duration-150",
                      categoryColors[rect.category] || 'bg-primary',
                      rect.isSelected ? 'ring-1 ring-primary ring-offset-1 ring-offset-background' : 'opacity-60'
                    )}
                    style={{
                      left: rect.x,
                      top: rect.y,
                      width: rect.width,
                      height: rect.height,
                    }}
                  />
                ))}

                {/* Viewport indicator */}
                <motion.div
                  className="absolute border-2 border-primary bg-primary/10 rounded pointer-events-none"
                  animate={{
                    left: viewportIndicator.x,
                    top: viewportIndicator.y,
                    width: viewportIndicator.width,
                    height: viewportIndicator.height,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />

                {/* Empty state */}
                {components.length === 0 && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-[9px] text-muted-foreground">Vazio</span>
                  </div>
                )}
              </div>

              {/* Footer info */}
              <div className="px-2 py-1 bg-muted/30 border-t flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground">
                  {components.length} componentes
                </span>
                <span className="text-[9px] text-muted-foreground">
                  Clique para navegar
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
