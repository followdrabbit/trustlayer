import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface MarqueeRect {
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
}

interface MarqueeSelectionProps {
  containerRef: React.RefObject<HTMLDivElement>;
  onSelectionComplete: (rect: DOMRect) => void;
  onSelectionChange?: (rect: DOMRect | null) => void;
  isEnabled: boolean;
  zoomLevel: number;
}

export function useMarqueeSelection({
  containerRef,
  onSelectionComplete,
  onSelectionChange,
  isEnabled,
  zoomLevel,
}: MarqueeSelectionProps) {
  const [isSelecting, setIsSelecting] = useState(false);
  const [marqueeRect, setMarqueeRect] = useState<MarqueeRect | null>(null);
  const startPointRef = useRef<{ x: number; y: number } | null>(null);

  const getRelativePosition = useCallback((e: MouseEvent | React.MouseEvent) => {
    if (!containerRef.current) return { x: 0, y: 0 };
    
    const rect = containerRef.current.getBoundingClientRect();
    const scrollLeft = containerRef.current.scrollLeft;
    const scrollTop = containerRef.current.scrollTop;
    
    // Account for zoom
    const scale = zoomLevel / 100;
    
    return {
      x: (e.clientX - rect.left + scrollLeft) / scale,
      y: (e.clientY - rect.top + scrollTop) / scale,
    };
  }, [containerRef, zoomLevel]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (!isEnabled) return;
    
    // Only start marquee on left mouse button and when clicking on empty space
    if (e.button !== 0) return;
    
    // Check if clicking on a component (has data-component attribute or is inside one)
    const target = e.target as HTMLElement;
    if (target.closest('[data-component="true"]')) return;
    
    const pos = getRelativePosition(e);
    startPointRef.current = pos;
    
    setMarqueeRect({
      startX: pos.x,
      startY: pos.y,
      currentX: pos.x,
      currentY: pos.y,
    });
    setIsSelecting(true);
    
    e.preventDefault();
  }, [isEnabled, getRelativePosition]);

  useEffect(() => {
    if (!isSelecting) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!startPointRef.current) return;
      
      const pos = getRelativePosition(e);
      
      setMarqueeRect((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          currentX: pos.x,
          currentY: pos.y,
        };
      });

      // Notify about selection change
      if (onSelectionChange && startPointRef.current) {
        const rect = calculateRect(startPointRef.current.x, startPointRef.current.y, pos.x, pos.y);
        onSelectionChange(rect);
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (startPointRef.current && marqueeRect) {
        const pos = getRelativePosition(e);
        const rect = calculateRect(
          marqueeRect.startX,
          marqueeRect.startY,
          pos.x,
          pos.y
        );
        
        // Only complete selection if the rect has some size
        if (rect.width > 5 && rect.height > 5) {
          onSelectionComplete(rect);
        }
      }
      
      setIsSelecting(false);
      setMarqueeRect(null);
      startPointRef.current = null;
      onSelectionChange?.(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isSelecting, marqueeRect, getRelativePosition, onSelectionComplete, onSelectionChange]);

  return {
    isSelecting,
    marqueeRect,
    handleMouseDown,
  };
}

function calculateRect(x1: number, y1: number, x2: number, y2: number): DOMRect {
  const left = Math.min(x1, x2);
  const top = Math.min(y1, y2);
  const width = Math.abs(x2 - x1);
  const height = Math.abs(y2 - y1);
  
  return new DOMRect(left, top, width, height);
}

interface MarqueeOverlayProps {
  marqueeRect: MarqueeRect | null;
  isSelecting: boolean;
  zoomLevel: number;
}

export function MarqueeOverlay({ marqueeRect, isSelecting, zoomLevel }: MarqueeOverlayProps) {
  if (!isSelecting || !marqueeRect) return null;

  const left = Math.min(marqueeRect.startX, marqueeRect.currentX);
  const top = Math.min(marqueeRect.startY, marqueeRect.currentY);
  const width = Math.abs(marqueeRect.currentX - marqueeRect.startX);
  const height = Math.abs(marqueeRect.currentY - marqueeRect.startY);

  // Apply zoom scale to the overlay position
  const scale = zoomLevel / 100;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className={cn(
          "absolute pointer-events-none z-30",
          "border-2 border-primary border-dashed",
          "bg-primary/10 backdrop-blur-[1px]",
          "rounded-sm"
        )}
        style={{
          left: left * scale,
          top: top * scale,
          width: width * scale,
          height: height * scale,
        }}
      >
        {/* Corner indicators */}
        <div className="absolute -top-1 -left-1 w-2 h-2 bg-primary rounded-full" />
        <div className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
        <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-primary rounded-full" />
        <div className="absolute -bottom-1 -right-1 w-2 h-2 bg-primary rounded-full" />
        
        {/* Size indicator */}
        {width > 50 && height > 30 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-medium text-primary bg-background/80 px-1.5 py-0.5 rounded">
              {Math.round(width)} × {Math.round(height)}
            </span>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// Utility function to check if a component rect intersects with the selection rect
export function rectsIntersect(rect1: DOMRect, rect2: DOMRect): boolean {
  return !(
    rect1.right < rect2.left ||
    rect1.left > rect2.right ||
    rect1.bottom < rect2.top ||
    rect1.top > rect2.bottom
  );
}
