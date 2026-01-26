import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import {
  X,
  Minus,
  Maximize2,
  Minimize2,
  Square,
  LayoutDashboard,
  Keyboard,
  GripHorizontal,
  RotateCcw,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { KeyboardShortcutsHelp, KeyboardShortcutsBadge } from './KeyboardShortcutsHelp';

type WindowState = 'fullscreen' | 'maximized' | 'normal' | 'minimized';
type ResizeDirection = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw' | null;
type SnapZone = 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | null;

interface WindowPosition {
  x: number;
  y: number;
}

interface WindowSize {
  width: number;
  height: number;
}

interface WindowPreferences {
  windowState: WindowState;
  position: WindowPosition;
  size: WindowSize;
}

const MIN_WIDTH = 600;
const MIN_HEIGHT = 400;
const SNAP_THRESHOLD = 20;
const SNAP_EDGE_SIZE = 8;
const STORAGE_KEY = 'dashboard-editor-window-preferences';

// Load preferences from localStorage
const loadWindowPreferences = (): WindowPreferences | null => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const prefs = JSON.parse(stored) as WindowPreferences;
      // Validate stored values are within current viewport
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      
      // Ensure position is visible
      if (prefs.position.x > vw - 100 || prefs.position.y > vh - 100) {
        prefs.position = { x: 0, y: 0 };
      }
      
      // Ensure size fits viewport
      if (prefs.size.width > vw - 32) {
        prefs.size.width = Math.max(MIN_WIDTH, vw - 128);
      }
      if (prefs.size.height > vh - 32) {
        prefs.size.height = Math.max(MIN_HEIGHT, vh - 128);
      }
      
      return prefs;
    }
  } catch (e) {
    console.warn('Failed to load window preferences:', e);
  }
  return null;
};

// Save preferences to localStorage
const saveWindowPreferences = (prefs: WindowPreferences): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (e) {
    console.warn('Failed to save window preferences:', e);
  }
};

// Clear preferences from localStorage
const clearWindowPreferences = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.warn('Failed to clear window preferences:', e);
  }
};

interface FullscreenEditorShellProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  headerActions?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  showKeyboardShortcuts?: boolean;
  unsavedChanges?: boolean;
  onClose?: () => void;
}

export function FullscreenEditorShell({
  open,
  onOpenChange,
  title,
  subtitle,
  icon,
  badge,
  headerActions,
  footer,
  children,
  className,
  showKeyboardShortcuts = true,
  unsavedChanges = false,
  onClose,
}: FullscreenEditorShellProps) {
  const { t } = useTranslation();
  const [isInitialized, setIsInitialized] = useState(false);
  const [windowState, setWindowState] = useState<WindowState>('fullscreen');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState<WindowPosition>({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number; posX: number; posY: number } | null>(null);
  
  // Snap state
  const [snapZone, setSnapZone] = useState<SnapZone>(null);
  const [isSnapping, setIsSnapping] = useState(false);
  const [preSnapState, setPreSnapState] = useState<{
    position: WindowPosition;
    size: WindowSize;
    windowState: WindowState;
  } | null>(null);
  
  // Resize state
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDirection, setResizeDirection] = useState<ResizeDirection>(null);
  const [size, setSize] = useState<WindowSize>({ width: 0, height: 0 });
  const [resizeStart, setResizeStart] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
    posX: number;
    posY: number;
  } | null>(null);
  
  const windowRef = useRef<HTMLDivElement>(null);

  // Load preferences on mount
  useEffect(() => {
    if (!open || isInitialized) return;
    
    const prefs = loadWindowPreferences();
    if (prefs) {
      setWindowState(prefs.windowState);
      // Only apply position/size for non-fullscreen states
      if (prefs.windowState !== 'fullscreen') {
        setPosition(prefs.position);
        if (prefs.size.width > 0 && prefs.size.height > 0) {
          setSize(prefs.size);
        }
      } else {
        // Ensure fullscreen has reset position
        setPosition({ x: 0, y: 0 });
        setSize({ width: 0, height: 0 });
      }
    }
    setIsInitialized(true);
  }, [open, isInitialized]);

  // Save preferences when they change (debounced)
  useEffect(() => {
    if (!isInitialized || isDragging || isResizing) return;
    
    const timeoutId = setTimeout(() => {
      saveWindowPreferences({
        windowState,
        position,
        size,
      });
    }, 300);
    
    return () => clearTimeout(timeoutId);
  }, [windowState, position, size, isInitialized, isDragging, isResizing]);

  // Reset initialization when closed
  useEffect(() => {
    if (!open) {
      setIsInitialized(false);
    }
  }, [open]);

  // Initialize size when switching to normal mode
  useEffect(() => {
    if (windowState === 'normal' && size.width === 0) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setSize({
        width: Math.max(MIN_WIDTH, vw - 128),
        height: Math.max(MIN_HEIGHT, vh - 128),
      });
    }
  }, [windowState, size.width]);

  // Reset position when changing window state
  useEffect(() => {
    if (windowState === 'fullscreen') {
      setPosition({ x: 0, y: 0 });
    }
    if (windowState !== 'normal') {
      setSize({ width: 0, height: 0 });
    }
  }, [windowState]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!open) return;
      
      if (e.key === 'Escape' && !e.shiftKey) {
        if (windowState === 'minimized') {
          setWindowState('fullscreen');
        } else {
          handleClose();
        }
      }
      
      // F11 for fullscreen toggle
      if (e.key === 'F11') {
        e.preventDefault();
        toggleMaximize();
      }
      
      // Ctrl+Shift+? for shortcuts help
      if (e.key === '?' && e.ctrlKey && e.shiftKey) {
        e.preventDefault();
        setShowShortcuts(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, windowState]);

  // Detect snap zone based on cursor position
  const detectSnapZone = useCallback((clientX: number, clientY: number): SnapZone => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    
    const nearLeft = clientX <= SNAP_THRESHOLD;
    const nearRight = clientX >= vw - SNAP_THRESHOLD;
    const nearTop = clientY <= SNAP_THRESHOLD;
    const nearBottom = clientY >= vh - SNAP_THRESHOLD;
    
    // Corner zones (priority)
    if (nearTop && nearLeft) return 'top-left';
    if (nearTop && nearRight) return 'top-right';
    if (nearBottom && nearLeft) return 'bottom-left';
    if (nearBottom && nearRight) return 'bottom-right';
    
    // Edge zones
    if (nearTop) return 'top';
    if (nearBottom) return 'bottom';
    if (nearLeft) return 'left';
    if (nearRight) return 'right';
    
    return null;
  }, []);

  // Apply snap to a specific zone with smooth animation
  const applySnap = useCallback((zone: SnapZone) => {
    if (!zone) return;
    
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const margin = 8;
    
    // Store current state before snapping (for restore on unsnap)
    if (!preSnapState && windowState !== 'fullscreen') {
      setPreSnapState({
        position: { ...position },
        size: { ...size },
        windowState,
      });
    }
    
    // Enable snap animation
    setIsSnapping(true);
    
    switch (zone) {
      case 'top':
        // Maximize
        setWindowState('maximized');
        setPosition({ x: 0, y: 0 });
        break;
      case 'left':
        // Snap to left half
        setWindowState('normal');
        setPosition({ x: -64 + margin, y: -64 + margin });
        setSize({ width: vw / 2 - margin * 2, height: vh - margin * 2 - 64 });
        break;
      case 'right':
        // Snap to right half
        setWindowState('normal');
        setPosition({ x: vw / 2 - 64 + margin, y: -64 + margin });
        setSize({ width: vw / 2 - margin * 2, height: vh - margin * 2 - 64 });
        break;
      case 'bottom':
        // Snap to bottom half
        setWindowState('normal');
        setPosition({ x: -64 + margin, y: vh / 2 - 64 + margin });
        setSize({ width: vw - margin * 2 - 64, height: vh / 2 - margin * 2 });
        break;
      case 'top-left':
        // Snap to top-left quarter
        setWindowState('normal');
        setPosition({ x: -64 + margin, y: -64 + margin });
        setSize({ width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 });
        break;
      case 'top-right':
        // Snap to top-right quarter
        setWindowState('normal');
        setPosition({ x: vw / 2 - 64 + margin, y: -64 + margin });
        setSize({ width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 });
        break;
      case 'bottom-left':
        // Snap to bottom-left quarter
        setWindowState('normal');
        setPosition({ x: -64 + margin, y: vh / 2 - 64 + margin });
        setSize({ width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 });
        break;
      case 'bottom-right':
        // Snap to bottom-right quarter
        setWindowState('normal');
        setPosition({ x: vw / 2 - 64 + margin, y: vh / 2 - 64 + margin });
        setSize({ width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 });
        break;
    }
    
    setSnapZone(null);
    
    // Disable snap animation after transition completes
    setTimeout(() => setIsSnapping(false), 400);
  }, [position, size, windowState, preSnapState]);

  // Handle drag events
  useEffect(() => {
    if (!isDragging || !dragStart) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      
      const newX = dragStart.posX + deltaX;
      const newY = dragStart.posY + deltaY;
      
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const editorWidth = windowRef.current?.offsetWidth || 800;
      
      const minVisibleTitleBar = 100;
      const maxX = vw - minVisibleTitleBar;
      const minX = -editorWidth + minVisibleTitleBar;
      const maxY = vh - 48;
      const minY = 0;
      
      setPosition({
        x: Math.max(minX, Math.min(maxX, newX)),
        y: Math.max(minY, Math.min(maxY, newY)),
      });
      
      // Detect snap zone while dragging
      const detectedZone = detectSnapZone(e.clientX, e.clientY);
      setSnapZone(detectedZone);
    };

    const handleMouseUp = (e: MouseEvent) => {
      // Apply snap if in a snap zone
      const finalZone = detectSnapZone(e.clientX, e.clientY);
      if (finalZone) {
        applySnap(finalZone);
      }
      
      setIsDragging(false);
      setDragStart(null);
      setSnapZone(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, detectSnapZone, applySnap]);

  // Handle resize events
  useEffect(() => {
    if (!isResizing || !resizeStart || !resizeDirection) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;
      
      let newWidth = resizeStart.width;
      let newHeight = resizeStart.height;
      let newPosX = resizeStart.posX;
      let newPosY = resizeStart.posY;
      
      // Handle horizontal resizing
      if (resizeDirection.includes('e')) {
        newWidth = Math.max(MIN_WIDTH, resizeStart.width + deltaX);
      }
      if (resizeDirection.includes('w')) {
        const proposedWidth = resizeStart.width - deltaX;
        if (proposedWidth >= MIN_WIDTH) {
          newWidth = proposedWidth;
          newPosX = resizeStart.posX + deltaX;
        }
      }
      
      // Handle vertical resizing
      if (resizeDirection.includes('s')) {
        newHeight = Math.max(MIN_HEIGHT, resizeStart.height + deltaY);
      }
      if (resizeDirection.includes('n')) {
        const proposedHeight = resizeStart.height - deltaY;
        if (proposedHeight >= MIN_HEIGHT) {
          newHeight = proposedHeight;
          newPosY = resizeStart.posY + deltaY;
        }
      }
      
      // Apply bounds
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      newWidth = Math.min(newWidth, vw - 32);
      newHeight = Math.min(newHeight, vh - 32);
      
      setSize({ width: newWidth, height: newHeight });
      setPosition({ x: newPosX, y: newPosY });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeDirection(null);
      setResizeStart(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, resizeStart, resizeDirection]);

  // Prevent body scroll when open
  useEffect(() => {
    if (open && windowState !== 'minimized') {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [open, windowState]);

  const handleClose = useCallback(() => {
    if (onClose) {
      onClose();
    } else {
      onOpenChange(false);
    }
  }, [onClose, onOpenChange]);

  const toggleMaximize = useCallback(() => {
    setIsTransitioning(true);
    setPosition({ x: 0, y: 0 });
    setWindowState(prev => {
      if (prev === 'fullscreen') return 'maximized';
      if (prev === 'maximized') return 'normal';
      return 'fullscreen';
    });
    setTimeout(() => setIsTransitioning(false), 300);
  }, []);

  const handleMinimize = useCallback(() => {
    setIsTransitioning(true);
    setWindowState('minimized');
    setTimeout(() => setIsTransitioning(false), 300);
  }, []);

  const handleRestore = useCallback(() => {
    setIsTransitioning(true);
    setPosition({ x: 0, y: 0 });
    setWindowState('fullscreen');
    setTimeout(() => setIsTransitioning(false), 300);
  }, []);

  const handleResetPreferences = useCallback(() => {
    setIsTransitioning(true);
    clearWindowPreferences();
    setWindowState('fullscreen');
    setPosition({ x: 0, y: 0 });
    setSize({ width: 0, height: 0 });
    setPreSnapState(null);
    setTimeout(() => setIsTransitioning(false), 300);
  }, []);

  const handleTitleBarMouseDown = useCallback((e: React.MouseEvent) => {
    if (windowState === 'fullscreen' || windowState === 'minimized') return;
    if ((e.target as HTMLElement).closest('button')) return;
    
    e.preventDefault();
    setIsDragging(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      posX: position.x,
      posY: position.y,
    });
  }, [windowState, position]);

  const handleTitleBarDoubleClick = useCallback((e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    toggleMaximize();
  }, [toggleMaximize]);

  const handleResizeMouseDown = useCallback((direction: ResizeDirection) => (e: React.MouseEvent) => {
    if (windowState !== 'normal') return;
    
    e.preventDefault();
    e.stopPropagation();
    
    const currentWidth = windowRef.current?.offsetWidth || size.width;
    const currentHeight = windowRef.current?.offsetHeight || size.height;
    
    setIsResizing(true);
    setResizeDirection(direction);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: currentWidth,
      height: currentHeight,
      posX: position.x,
      posY: position.y,
    });
  }, [windowState, position, size]);

  const getWindowStyles = (): string => {
    switch (windowState) {
      case 'fullscreen':
        return 'inset-0';
      case 'maximized':
        return 'inset-2 rounded-xl shadow-2xl';
      case 'normal':
        return 'rounded-xl shadow-2xl';
      case 'minimized':
        return 'bottom-4 right-4 w-80 h-14 rounded-lg shadow-xl';
      default:
        return 'inset-0';
    }
  };

  const getWindowIcon = () => {
    switch (windowState) {
      case 'fullscreen':
        return <Minimize2 className="h-3.5 w-3.5" />;
      case 'maximized':
        return <Square className="h-3 w-3" />;
      case 'normal':
        return <Maximize2 className="h-3.5 w-3.5" />;
      default:
        return <Maximize2 className="h-3.5 w-3.5" />;
    }
  };

  const isDraggable = windowState === 'maximized' || windowState === 'normal';
  const isResizable = windowState === 'normal';

  // Calculate inline styles for positioned window
  const getPositionStyles = (): React.CSSProperties => {
    if (windowState === 'fullscreen') {
      // Explicit fullscreen - no position offsets, let inset-0 handle it
      return {
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      };
    }
    if (windowState === 'normal') {
      return {
        top: `calc(4rem + ${position.y}px)`,
        left: `calc(4rem + ${position.x}px)`,
        width: size.width > 0 ? `${size.width}px` : `calc(100vw - 8rem)`,
        height: size.height > 0 ? `${size.height}px` : `calc(100vh - 8rem)`,
      };
    }
    if (windowState === 'maximized') {
      return {
        top: `calc(0.5rem + ${position.y}px)`,
        left: `calc(0.5rem + ${position.x}px)`,
        right: `calc(0.5rem - ${position.x}px)`,
        bottom: `calc(0.5rem - ${position.y}px)`,
      };
    }
    return {};
  };

  const getResizeCursor = (direction: ResizeDirection): string => {
    switch (direction) {
      case 'n':
      case 's':
        return 'cursor-ns-resize';
      case 'e':
      case 'w':
        return 'cursor-ew-resize';
      case 'ne':
      case 'sw':
        return 'cursor-nesw-resize';
      case 'nw':
      case 'se':
        return 'cursor-nwse-resize';
      default:
        return '';
    }
  };

  if (!open) return null;

  // Minimized view
  if (windowState === 'minimized') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 100, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 100, scale: 0.9 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed bottom-4 right-4 z-50 w-80 h-14 bg-card border rounded-lg shadow-xl cursor-pointer hover:shadow-2xl transition-shadow"
        onClick={handleRestore}
      >
        <div className="flex items-center justify-between h-full px-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
              {icon || <LayoutDashboard className="h-4 w-4 text-primary" />}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{title}</p>
              {unsavedChanges && (
                <p className="text-xs text-amber-600 dark:text-amber-400">
                  {t('admin.dashboards.unsavedChanges', 'Alterações não salvas')}
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                handleRestore();
              }}
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </Button>
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-7 w-7 text-muted-foreground hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                handleClose();
              }}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </motion.div>
    );
  }

  // Get snap zone preview styles
  const getSnapPreviewStyles = (): React.CSSProperties => {
    const margin = 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    
    switch (snapZone) {
      case 'top':
        return { inset: margin };
      case 'left':
        return { top: margin, left: margin, bottom: margin, width: vw / 2 - margin * 2 };
      case 'right':
        return { top: margin, right: margin, bottom: margin, width: vw / 2 - margin * 2 };
      case 'bottom':
        return { left: margin, right: margin, bottom: margin, height: vh / 2 - margin * 2 };
      case 'top-left':
        return { top: margin, left: margin, width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 };
      case 'top-right':
        return { top: margin, right: margin, width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 };
      case 'bottom-left':
        return { bottom: margin, left: margin, width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 };
      case 'bottom-right':
        return { bottom: margin, right: margin, width: vw / 2 - margin * 2, height: vh / 2 - margin * 2 };
      default:
        return {};
    }
  };

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {windowState !== 'fullscreen' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            onClick={handleClose}
          />
        )}
      </AnimatePresence>

      {/* Snap Zone Preview */}
      <AnimatePresence mode="wait">
        {isDragging && snapZone && (
          <motion.div
            key={snapZone}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ 
              opacity: 1, 
              scale: 1,
              transition: {
                type: 'spring',
                damping: 18,
                stiffness: 400,
                mass: 0.6
              }
            }}
            exit={{ 
              opacity: 0, 
              scale: 0.95,
              transition: {
                duration: 0.15,
                ease: 'easeOut'
              }
            }}
            style={getSnapPreviewStyles()}
            className="fixed z-45 rounded-xl border-2 border-primary bg-primary/15 backdrop-blur-sm pointer-events-none shadow-lg shadow-primary/10"
          >
            {/* Subtle pulse animation for active zone */}
            <motion.div
              className="absolute inset-0 rounded-xl border-2 border-primary/30"
              animate={{
                opacity: [0.5, 0.8, 0.5],
                scale: [1, 1.005, 1],
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editor Window */}
      <motion.div
        ref={windowRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
        }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={
          isSnapping
            ? {
                type: 'spring',
                damping: 28,
                stiffness: 350,
                mass: 0.9,
              }
            : isDragging || isResizing
            ? { duration: 0 }
            : {
                type: 'spring',
                damping: 25,
                stiffness: 300,
              }
        }
        style={getPositionStyles()}
        className={cn(
          'fixed z-50 bg-background border flex flex-col overflow-hidden',
          getWindowStyles(),
          isTransitioning && 'transition-all duration-300 ease-out',
          isSnapping && 'transition-[border-radius,box-shadow] duration-300 ease-out',
          (isDragging || isResizing) && 'select-none',
          className
        )}
      >
        {/* Resize Handles - Only in normal mode */}
        {isResizable && (
          <>
            {/* Edge handles */}
            <div
              className={cn(
                "absolute top-0 left-3 right-3 h-1.5 z-10",
                getResizeCursor('n'),
                "hover:bg-primary/20 transition-colors"
              )}
              onMouseDown={handleResizeMouseDown('n')}
            />
            <div
              className={cn(
                "absolute bottom-0 left-3 right-3 h-1.5 z-10",
                getResizeCursor('s'),
                "hover:bg-primary/20 transition-colors"
              )}
              onMouseDown={handleResizeMouseDown('s')}
            />
            <div
              className={cn(
                "absolute left-0 top-3 bottom-3 w-1.5 z-10",
                getResizeCursor('w'),
                "hover:bg-primary/20 transition-colors"
              )}
              onMouseDown={handleResizeMouseDown('w')}
            />
            <div
              className={cn(
                "absolute right-0 top-3 bottom-3 w-1.5 z-10",
                getResizeCursor('e'),
                "hover:bg-primary/20 transition-colors"
              )}
              onMouseDown={handleResizeMouseDown('e')}
            />
            
            {/* Corner handles */}
            <div
              className={cn(
                "absolute top-0 left-0 w-3 h-3 z-20",
                getResizeCursor('nw'),
                "hover:bg-primary/30 transition-colors rounded-tl-xl"
              )}
              onMouseDown={handleResizeMouseDown('nw')}
            />
            <div
              className={cn(
                "absolute top-0 right-0 w-3 h-3 z-20",
                getResizeCursor('ne'),
                "hover:bg-primary/30 transition-colors rounded-tr-xl"
              )}
              onMouseDown={handleResizeMouseDown('ne')}
            />
            <div
              className={cn(
                "absolute bottom-0 left-0 w-3 h-3 z-20",
                getResizeCursor('sw'),
                "hover:bg-primary/30 transition-colors rounded-bl-xl"
              )}
              onMouseDown={handleResizeMouseDown('sw')}
            />
            <div
              className={cn(
                "absolute bottom-0 right-0 w-3 h-3 z-20",
                getResizeCursor('se'),
                "hover:bg-primary/30 transition-colors rounded-br-xl"
              )}
              onMouseDown={handleResizeMouseDown('se')}
            >
              {/* Visual resize grip indicator */}
              <svg
                className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 text-muted-foreground/40"
                viewBox="0 0 10 10"
                fill="currentColor"
              >
                <circle cx="8" cy="2" r="1" />
                <circle cx="8" cy="5" r="1" />
                <circle cx="8" cy="8" r="1" />
                <circle cx="5" cy="5" r="1" />
                <circle cx="5" cy="8" r="1" />
                <circle cx="2" cy="8" r="1" />
              </svg>
            </div>
          </>
        )}

        {/* Window Title Bar */}
        <div 
          className={cn(
            "flex items-center justify-between h-12 px-4 border-b bg-muted/30 flex-shrink-0 select-none",
            isDraggable && !isDragging && "cursor-grab",
            isDragging && "cursor-grabbing"
          )}
          onMouseDown={handleTitleBarMouseDown}
          onDoubleClick={handleTitleBarDoubleClick}
        >
          {/* Left - Title */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Drag Handle Indicator */}
            {isDraggable && (
              <div className="hidden sm:flex items-center text-muted-foreground/50 mr-1">
                <GripHorizontal className="h-4 w-4" />
              </div>
            )}
            <div className="h-8 w-8 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
              {icon || <LayoutDashboard className="h-4 w-4 text-primary" />}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-medium truncate">{title}</span>
                {unsavedChanges && (
                  <span className="text-amber-600 dark:text-amber-400">•</span>
                )}
                {badge}
              </div>
              {subtitle && (
                <span className="text-xs text-muted-foreground truncate block">
                  {subtitle}
                </span>
              )}
            </div>
          </div>

          {/* Center - Additional Actions */}
          <div className="flex items-center gap-2">
            {headerActions}
          </div>

          {/* Right - Window Controls */}
          <div className="flex items-center gap-1">
            {showKeyboardShortcuts && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setShowShortcuts(true)}
                  >
                    <Keyboard className="h-4 w-4" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom">
                  <KeyboardShortcutsBadge keys={['Ctrl', 'Shift', '?']} /> {t('admin.dashboards.keyboardShortcuts', 'Atalhos')}
                </TooltipContent>
              </Tooltip>
            )}
            
            <div className="w-px h-5 bg-border mx-1" />

            {/* Reset Preferences */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-muted"
                  onClick={handleResetPreferences}
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                {t('admin.dashboards.resetWindow', 'Resetar janela')}
              </TooltipContent>
            </Tooltip>
            
            {/* Minimize */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-muted"
                  onClick={handleMinimize}
                >
                  <Minus className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                {t('admin.dashboards.minimize', 'Minimizar')}
              </TooltipContent>
            </Tooltip>

            {/* Maximize/Restore */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-muted"
                  onClick={toggleMaximize}
                >
                  {getWindowIcon()}
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <KeyboardShortcutsBadge keys={['F11']} />
                {windowState === 'fullscreen' 
                  ? t('admin.dashboards.restore', 'Restaurar')
                  : t('admin.dashboards.maximize', 'Maximizar')
                }
              </TooltipContent>
            </Tooltip>

            {/* Close */}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive"
                  onClick={handleClose}
                >
                  <X className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <KeyboardShortcutsBadge keys={['Esc']} /> {t('common.close', 'Fechar')}
              </TooltipContent>
            </Tooltip>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="border-t bg-muted/30 flex-shrink-0">
            {footer}
          </div>
        )}
      </motion.div>

      {/* Keyboard Shortcuts Dialog */}
      {showKeyboardShortcuts && (
        <KeyboardShortcutsHelp
          open={showShortcuts}
          onOpenChange={setShowShortcuts}
        />
      )}
    </>
  );
}

// Minimized dock for multiple editors
export function EditorDock({
  editors,
}: {
  editors: Array<{
    id: string;
    title: string;
    unsavedChanges?: boolean;
    onRestore: () => void;
    onClose: () => void;
  }>;
}) {
  if (editors.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-4 right-4 z-50 flex flex-col gap-2"
    >
      {editors.map((editor) => (
        <motion.div
          key={editor.id}
          layout
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20 }}
          className="flex items-center gap-2 h-10 px-3 bg-card border rounded-lg shadow-lg hover:shadow-xl transition-shadow cursor-pointer"
          onClick={editor.onRestore}
        >
          <LayoutDashboard className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium truncate max-w-40">
            {editor.title}
          </span>
          {editor.unsavedChanges && (
            <span className="text-amber-600 dark:text-amber-400 text-lg">•</span>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 ml-auto hover:text-destructive"
            onClick={(e) => {
              e.stopPropagation();
              editor.onClose();
            }}
          >
            <X className="h-3 w-3" />
          </Button>
        </motion.div>
      ))}
    </motion.div>
  );
}
