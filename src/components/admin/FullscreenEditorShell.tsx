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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { KeyboardShortcutsHelp, KeyboardShortcutsBadge } from './KeyboardShortcutsHelp';

type WindowState = 'fullscreen' | 'maximized' | 'normal' | 'minimized';

interface WindowPosition {
  x: number;
  y: number;
}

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
  const [windowState, setWindowState] = useState<WindowState>('fullscreen');
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Drag state
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState<WindowPosition>({ x: 0, y: 0 });
  const [dragStart, setDragStart] = useState<{ x: number; y: number; posX: number; posY: number } | null>(null);
  const windowRef = useRef<HTMLDivElement>(null);

  // Reset position when changing window state
  useEffect(() => {
    if (windowState === 'fullscreen') {
      setPosition({ x: 0, y: 0 });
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

  // Handle drag events
  useEffect(() => {
    if (!isDragging || !dragStart) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;
      
      // Calculate new position with bounds checking
      const newX = dragStart.posX + deltaX;
      const newY = dragStart.posY + deltaY;
      
      // Get window dimensions for bounds
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;
      const editorWidth = windowRef.current?.offsetWidth || 800;
      const editorHeight = windowRef.current?.offsetHeight || 600;
      
      // Calculate bounds based on window state
      let inset = 0;
      if (windowState === 'maximized') inset = 8;
      if (windowState === 'normal') inset = 64;
      
      // Ensure at least 100px of the title bar is visible
      const minVisibleTitleBar = 100;
      const maxX = windowWidth - minVisibleTitleBar - inset;
      const minX = -editorWidth + minVisibleTitleBar + inset;
      const maxY = windowHeight - 48 - inset; // 48px for title bar height
      const minY = inset;
      
      setPosition({
        x: Math.max(minX, Math.min(maxX, newX)),
        y: Math.max(minY, Math.min(maxY, newY)),
      });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setDragStart(null);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, windowState]);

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
    setPosition({ x: 0, y: 0 }); // Reset position on state change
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

  const handleTitleBarMouseDown = useCallback((e: React.MouseEvent) => {
    // Only allow dragging in maximized or normal mode
    if (windowState === 'fullscreen' || windowState === 'minimized') return;
    
    // Don't start drag if clicking on buttons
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
    // Don't toggle if clicking on buttons
    if ((e.target as HTMLElement).closest('button')) return;
    toggleMaximize();
  }, [toggleMaximize]);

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

  // Calculate inline styles for positioned window
  const getPositionStyles = (): React.CSSProperties => {
    if (windowState === 'normal') {
      return {
        top: `calc(4rem + ${position.y}px)`,
        left: `calc(4rem + ${position.x}px)`,
        right: `calc(4rem - ${position.x}px)`,
        bottom: `calc(4rem - ${position.y}px)`,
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

      {/* Editor Window */}
      <motion.div
        ref={windowRef}
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
          transition: { type: 'spring', damping: 25, stiffness: 300 }
        }}
        exit={{ opacity: 0, scale: 0.95 }}
        style={getPositionStyles()}
        className={cn(
          'fixed z-50 bg-background border flex flex-col overflow-hidden',
          getWindowStyles(),
          isTransitioning && 'transition-all duration-300',
          isDragging && 'cursor-grabbing select-none',
          className
        )}
      >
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
