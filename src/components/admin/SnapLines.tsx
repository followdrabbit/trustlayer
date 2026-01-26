import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

export interface SnapLineInfo {
  type: 'horizontal' | 'vertical';
  position: number; // in pixels
  start: number; // start position perpendicular to line
  end: number; // end position perpendicular to line
  alignment: 'start' | 'center' | 'end';
}

export interface ComponentBounds {
  index: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
}

interface SnapLinesProps {
  snapLines: SnapLineInfo[];
  containerRect: DOMRect | null;
  zoomLevel: number;
}

// Threshold for snap detection (in pixels)
export const SNAP_THRESHOLD = 8;

// Calculate component bounds from DOM element
export function getComponentBounds(
  element: HTMLElement,
  containerRect: DOMRect,
  scrollLeft: number = 0,
  scrollTop: number = 0,
  zoomLevel: number = 100
): ComponentBounds {
  const rect = element.getBoundingClientRect();
  const scale = zoomLevel / 100;
  
  const left = (rect.left - containerRect.left + scrollLeft) / scale;
  const top = (rect.top - containerRect.top + scrollTop) / scale;
  const width = rect.width / scale;
  const height = rect.height / scale;
  
  return {
    index: parseInt(element.getAttribute('data-component-index') || '-1', 10),
    left,
    top,
    right: left + width,
    bottom: top + height,
    centerX: left + width / 2,
    centerY: top + height / 2,
    width,
    height,
  };
}

// Calculate snap lines based on dragging component and other components
export function calculateSnapLines(
  draggingBounds: ComponentBounds | null,
  otherBounds: ComponentBounds[],
  threshold: number = SNAP_THRESHOLD
): SnapLineInfo[] {
  if (!draggingBounds || otherBounds.length === 0) return [];

  const snapLines: SnapLineInfo[] = [];

  otherBounds.forEach((other) => {
    if (other.index === draggingBounds.index) return;

    // Vertical lines (for horizontal alignment)
    // Left edge alignment
    if (Math.abs(draggingBounds.left - other.left) <= threshold) {
      snapLines.push({
        type: 'vertical',
        position: other.left,
        start: Math.min(draggingBounds.top, other.top),
        end: Math.max(draggingBounds.bottom, other.bottom),
        alignment: 'start',
      });
    }

    // Right edge alignment
    if (Math.abs(draggingBounds.right - other.right) <= threshold) {
      snapLines.push({
        type: 'vertical',
        position: other.right,
        start: Math.min(draggingBounds.top, other.top),
        end: Math.max(draggingBounds.bottom, other.bottom),
        alignment: 'end',
      });
    }

    // Center alignment (vertical)
    if (Math.abs(draggingBounds.centerX - other.centerX) <= threshold) {
      snapLines.push({
        type: 'vertical',
        position: other.centerX,
        start: Math.min(draggingBounds.top, other.top),
        end: Math.max(draggingBounds.bottom, other.bottom),
        alignment: 'center',
      });
    }

    // Left to right alignment
    if (Math.abs(draggingBounds.left - other.right) <= threshold) {
      snapLines.push({
        type: 'vertical',
        position: other.right,
        start: Math.min(draggingBounds.top, other.top),
        end: Math.max(draggingBounds.bottom, other.bottom),
        alignment: 'start',
      });
    }

    // Right to left alignment
    if (Math.abs(draggingBounds.right - other.left) <= threshold) {
      snapLines.push({
        type: 'vertical',
        position: other.left,
        start: Math.min(draggingBounds.top, other.top),
        end: Math.max(draggingBounds.bottom, other.bottom),
        alignment: 'end',
      });
    }

    // Horizontal lines (for vertical alignment)
    // Top edge alignment
    if (Math.abs(draggingBounds.top - other.top) <= threshold) {
      snapLines.push({
        type: 'horizontal',
        position: other.top,
        start: Math.min(draggingBounds.left, other.left),
        end: Math.max(draggingBounds.right, other.right),
        alignment: 'start',
      });
    }

    // Bottom edge alignment
    if (Math.abs(draggingBounds.bottom - other.bottom) <= threshold) {
      snapLines.push({
        type: 'horizontal',
        position: other.bottom,
        start: Math.min(draggingBounds.left, other.left),
        end: Math.max(draggingBounds.right, other.right),
        alignment: 'end',
      });
    }

    // Center alignment (horizontal)
    if (Math.abs(draggingBounds.centerY - other.centerY) <= threshold) {
      snapLines.push({
        type: 'horizontal',
        position: other.centerY,
        start: Math.min(draggingBounds.left, other.left),
        end: Math.max(draggingBounds.right, other.right),
        alignment: 'center',
      });
    }

    // Top to bottom alignment
    if (Math.abs(draggingBounds.top - other.bottom) <= threshold) {
      snapLines.push({
        type: 'horizontal',
        position: other.bottom,
        start: Math.min(draggingBounds.left, other.left),
        end: Math.max(draggingBounds.right, other.right),
        alignment: 'start',
      });
    }

    // Bottom to top alignment
    if (Math.abs(draggingBounds.bottom - other.top) <= threshold) {
      snapLines.push({
        type: 'horizontal',
        position: other.top,
        start: Math.min(draggingBounds.left, other.left),
        end: Math.max(draggingBounds.right, other.right),
        alignment: 'end',
      });
    }
  });

  // Deduplicate snap lines that are very close together
  const deduped = snapLines.reduce<SnapLineInfo[]>((acc, line) => {
    const existing = acc.find(
      (l) =>
        l.type === line.type &&
        Math.abs(l.position - line.position) < 2 &&
        l.alignment === line.alignment
    );
    if (existing) {
      // Extend the existing line
      existing.start = Math.min(existing.start, line.start);
      existing.end = Math.max(existing.end, line.end);
    } else {
      acc.push({ ...line });
    }
    return acc;
  }, []);

  return deduped;
}

// Visual snap line overlay component
export function SnapLinesOverlay({ snapLines, containerRect, zoomLevel }: SnapLinesProps) {
  const scale = zoomLevel / 100;

  if (!containerRect || snapLines.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {snapLines.map((line, index) => {
          const key = `${line.type}-${line.position.toFixed(0)}-${line.alignment}-${index}`;
          
          if (line.type === 'vertical') {
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, scaleY: 0.5 }}
                animate={{ opacity: 1, scaleY: 1 }}
                exit={{ opacity: 0, scaleY: 0.5 }}
                transition={{ duration: 0.1 }}
                className={cn(
                  'absolute w-px',
                  line.alignment === 'center' 
                    ? 'bg-primary' 
                    : 'bg-destructive'
                )}
                style={{
                  left: line.position * scale,
                  top: line.start * scale,
                  height: (line.end - line.start) * scale,
                }}
              >
                {/* Dashed effect */}
                <div 
                  className={cn(
                    'absolute inset-0',
                    line.alignment === 'center' 
                      ? 'bg-primary' 
                      : 'bg-destructive'
                  )}
                  style={{
                    background: line.alignment === 'center'
                      ? 'repeating-linear-gradient(to bottom, hsl(var(--primary)) 0, hsl(var(--primary)) 4px, transparent 4px, transparent 8px)'
                      : 'repeating-linear-gradient(to bottom, hsl(var(--destructive)) 0, hsl(var(--destructive)) 4px, transparent 4px, transparent 8px)',
                  }}
                />
                
                {/* Start/end markers */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    'absolute -left-[3px] top-0 w-[7px] h-[7px] rounded-full',
                    line.alignment === 'center' ? 'bg-primary' : 'bg-destructive'
                  )}
                />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    'absolute -left-[3px] bottom-0 w-[7px] h-[7px] rounded-full',
                    line.alignment === 'center' ? 'bg-primary' : 'bg-destructive'
                  )}
                />
              </motion.div>
            );
          } else {
            return (
              <motion.div
                key={key}
                initial={{ opacity: 0, scaleX: 0.5 }}
                animate={{ opacity: 1, scaleX: 1 }}
                exit={{ opacity: 0, scaleX: 0.5 }}
                transition={{ duration: 0.1 }}
                className={cn(
                  'absolute h-px',
                  line.alignment === 'center' 
                    ? 'bg-primary' 
                    : 'bg-destructive'
                )}
                style={{
                  top: line.position * scale,
                  left: line.start * scale,
                  width: (line.end - line.start) * scale,
                }}
              >
                {/* Dashed effect */}
                <div 
                  className="absolute inset-0"
                  style={{
                    background: line.alignment === 'center'
                      ? 'repeating-linear-gradient(to right, hsl(var(--primary)) 0, hsl(var(--primary)) 4px, transparent 4px, transparent 8px)'
                      : 'repeating-linear-gradient(to right, hsl(var(--destructive)) 0, hsl(var(--destructive)) 4px, transparent 4px, transparent 8px)',
                  }}
                />
                
                {/* Start/end markers */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    'absolute -top-[3px] left-0 w-[7px] h-[7px] rounded-full',
                    line.alignment === 'center' ? 'bg-primary' : 'bg-destructive'
                  )}
                />
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={cn(
                    'absolute -top-[3px] right-0 w-[7px] h-[7px] rounded-full',
                    line.alignment === 'center' ? 'bg-primary' : 'bg-destructive'
                  )}
                />
              </motion.div>
            );
          }
        })}
      </AnimatePresence>
    </div>
  );
}

// Hook to manage snap lines state during drag
export function useSnapLines(
  isDragging: boolean,
  activeIndex: number | null,
  gridContainerRef: React.RefObject<HTMLDivElement>,
  scrollContainerRef: React.RefObject<HTMLDivElement>,
  zoomLevel: number
) {
  const [snapLines, setSnapLines] = React.useState<SnapLineInfo[]>([]);
  const [containerRect, setContainerRect] = React.useState<DOMRect | null>(null);

  // Update container rect when dragging starts
  React.useEffect(() => {
    if (isDragging && gridContainerRef.current) {
      setContainerRect(gridContainerRef.current.getBoundingClientRect());
    } else {
      setSnapLines([]);
      setContainerRect(null);
    }
  }, [isDragging, gridContainerRef]);

  const updateSnapLines = React.useCallback(() => {
    if (!isDragging || activeIndex === null || !gridContainerRef.current || !containerRect) {
      return;
    }

    const componentElements = gridContainerRef.current.querySelectorAll('[data-component="true"]');
    const scrollLeft = scrollContainerRef.current?.scrollLeft || 0;
    const scrollTop = scrollContainerRef.current?.scrollTop || 0;

    const allBounds: ComponentBounds[] = [];
    let draggingBounds: ComponentBounds | null = null;

    componentElements.forEach((element) => {
      const bounds = getComponentBounds(
        element as HTMLElement,
        containerRect,
        scrollLeft,
        scrollTop,
        zoomLevel
      );
      
      if (bounds.index === activeIndex) {
        draggingBounds = bounds;
      }
      allBounds.push(bounds);
    });

    const otherBounds = allBounds.filter((b) => b.index !== activeIndex);
    const lines = calculateSnapLines(draggingBounds, otherBounds);
    setSnapLines(lines);
  }, [isDragging, activeIndex, gridContainerRef, containerRect, scrollContainerRef, zoomLevel]);

  return {
    snapLines,
    containerRect,
    updateSnapLines,
    clearSnapLines: () => setSnapLines([]),
  };
}
