import { useDroppable } from '@dnd-kit/core';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Plus, Target } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DroppableCanvasProps {
  children: React.ReactNode;
  layoutColumns: number;
  isEmpty: boolean;
  isOver?: boolean;
}

export function DroppableCanvas({ children, layoutColumns, isEmpty, isOver }: DroppableCanvasProps) {
  const { t } = useTranslation();
  const { setNodeRef, isOver: dropIsOver } = useDroppable({
    id: 'canvas-drop-zone',
    data: {
      type: 'canvas',
    },
  });

  const showDropIndicator = isOver || dropIsOver;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'relative rounded-xl border-2 transition-all duration-200 min-h-[400px]',
        isEmpty ? 'border-dashed bg-muted/20' : 'border-dashed bg-muted/10',
        showDropIndicator && 'border-primary bg-primary/5 ring-2 ring-primary/20'
      )}
    >
      {/* Drop indicator overlay */}
      <AnimatePresence>
        {showDropIndicator && (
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

      {/* Grid content */}
      {isEmpty ? (
        <div className="h-full flex flex-col items-center justify-center p-8">
          <Plus className="h-12 w-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">
            {t('admin.dashboards.canvas.empty', 'Canvas vazio')}
          </h3>
          <p className="text-sm text-muted-foreground/70 text-center max-w-xs">
            {t('admin.dashboards.canvas.emptyHint', 'Arraste componentes da paleta lateral ou clique para adicionar')}
          </p>
        </div>
      ) : (
        <div
          className="grid gap-4 p-4"
          style={{ gridTemplateColumns: `repeat(${layoutColumns}, minmax(0, 1fr))` }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

// Individual drop zone for grid positions
interface DropZoneCellProps {
  row: number;
  col: number;
}

export function DropZoneCell({ row, col }: DropZoneCellProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-zone-${row}-${col}`,
    data: {
      type: 'grid-cell',
      row,
      col,
    },
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        'h-24 rounded-lg border-2 border-dashed transition-all',
        isOver 
          ? 'border-primary bg-primary/10' 
          : 'border-transparent hover:border-muted-foreground/20'
      )}
    />
  );
}
