import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Keyboard,
  Command,
  X,
  MousePointer2,
  Undo2,
  Redo2,
  Copy,
  Trash2,
  Save,
  ZoomIn,
  ZoomOut,
  Move,
  Square,
  Layers,
  Grid3X3,
  Target,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

interface ShortcutItem {
  keys: string[];
  description: string;
  icon?: React.ElementType;
}

interface ShortcutSection {
  title: string;
  icon: React.ElementType;
  shortcuts: ShortcutItem[];
}

const SHORTCUTS: ShortcutSection[] = [
  {
    title: 'Seleção',
    icon: MousePointer2,
    shortcuts: [
      { keys: ['Click'], description: 'Selecionar componente', icon: MousePointer2 },
      { keys: ['Shift', 'Click'], description: 'Adicionar à seleção' },
      { keys: ['Ctrl', 'Click'], description: 'Alternar seleção' },
      { keys: ['Ctrl', 'A'], description: 'Selecionar todos', icon: Square },
      { keys: ['Esc'], description: 'Limpar seleção' },
      { keys: ['Drag'], description: 'Seleção retangular (marquee)', icon: Square },
    ],
  },
  {
    title: 'Edição',
    icon: Layers,
    shortcuts: [
      { keys: ['Ctrl', 'Z'], description: 'Desfazer', icon: Undo2 },
      { keys: ['Ctrl', 'Y'], description: 'Refazer', icon: Redo2 },
      { keys: ['Ctrl', 'Shift', 'Z'], description: 'Refazer (alternativo)' },
      { keys: ['Ctrl', 'D'], description: 'Duplicar selecionados', icon: Copy },
      { keys: ['Delete'], description: 'Remover selecionados', icon: Trash2 },
      { keys: ['Backspace'], description: 'Remover selecionados' },
    ],
  },
  {
    title: 'Zoom & Navegação',
    icon: ZoomIn,
    shortcuts: [
      { keys: ['Ctrl', '+'], description: 'Aumentar zoom', icon: ZoomIn },
      { keys: ['Ctrl', '-'], description: 'Diminuir zoom', icon: ZoomOut },
      { keys: ['Ctrl', '0'], description: 'Zoom 100%' },
      { keys: ['Ctrl', 'Scroll'], description: 'Zoom com mouse' },
      { keys: ['Space', 'Drag'], description: 'Arrastar canvas', icon: Move },
    ],
  },
  {
    title: 'Layout',
    icon: Grid3X3,
    shortcuts: [
      { keys: ['G'], description: 'Alternar grade', icon: Grid3X3 },
      { keys: ['S'], description: 'Alternar snap-to-grid', icon: Target },
      { keys: ['L'], description: 'Alternar guias de alinhamento' },
      { keys: ['M'], description: 'Alternar minimapa' },
    ],
  },
  {
    title: 'Salvar',
    icon: Save,
    shortcuts: [
      { keys: ['Ctrl', 'S'], description: 'Salvar dashboard', icon: Save },
      { keys: ['Ctrl', 'Shift', 'S'], description: 'Salvar como template' },
    ],
  },
];

function KeyBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        'px-1.5 py-0.5 text-[10px] font-mono font-medium bg-muted border min-w-[22px] justify-center',
        className
      )}
    >
      {children}
    </Badge>
  );
}

function ShortcutRow({ shortcut }: { shortcut: ShortcutItem }) {
  const Icon = shortcut.icon;
  
  return (
    <div className="flex items-center justify-between py-1.5">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {Icon && <Icon className="h-3.5 w-3.5" />}
        <span>{shortcut.description}</span>
      </div>
      <div className="flex items-center gap-1">
        {shortcut.keys.map((key, index) => (
          <span key={key} className="flex items-center gap-1">
            {index > 0 && <span className="text-muted-foreground text-[10px]">+</span>}
            <KeyBadge>{key}</KeyBadge>
          </span>
        ))}
      </div>
    </div>
  );
}

interface KeyboardShortcutsHelpProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function KeyboardShortcutsHelp({ open: controlledOpen, onOpenChange }: KeyboardShortcutsHelpProps = {}) {
  const { t } = useTranslation();
  const [internalOpen, setInternalOpen] = useState(false);
  
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? (onOpenChange || (() => {})) : setInternalOpen;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isControlled && (
        <DialogTrigger asChild>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline" size="sm" className="gap-2">
                <Keyboard className="h-4 w-4" />
                <span className="hidden sm:inline text-xs">Atalhos</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {t('admin.dashboards.shortcuts.tooltip', 'Ver atalhos de teclado')}
            </TooltipContent>
          </Tooltip>
        </DialogTrigger>
      )}
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            {t('admin.dashboards.shortcuts.title', 'Atalhos de Teclado')}
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto">
          <div className="grid md:grid-cols-2 gap-6 py-4">
            {SHORTCUTS.map((section) => {
              const SectionIcon = section.icon;
              return (
                <motion.div
                  key={section.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                      <SectionIcon className="h-4 w-4 text-primary" />
                    </div>
                    <h3 className="font-medium text-sm">{section.title}</h3>
                  </div>
                  <div className="space-y-0.5 pl-9">
                    {section.shortcuts.map((shortcut, index) => (
                      <ShortcutRow key={index} shortcut={shortcut} />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <Separator />
        
        <div className="flex items-center justify-between pt-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Command className="h-3.5 w-3.5" />
            <span>No Mac, use ⌘ ao invés de Ctrl</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            <X className="h-4 w-4 mr-2" />
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Compact inline version for toolbar
export function KeyboardShortcutsBadge({ keys }: { keys?: string[] } = {}) {
  const [open, setOpen] = useState(false);

  // If keys are provided, just render them as badges (inline mode)
  if (keys && keys.length > 0) {
    return (
      <span className="inline-flex items-center gap-0.5 mr-1">
        {keys.map((key, index) => (
          <span key={key} className="flex items-center gap-0.5">
            {index > 0 && <span className="text-muted-foreground text-[10px]">+</span>}
            <KeyBadge>{key}</KeyBadge>
          </span>
        ))}
      </span>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-7 px-2 gap-1.5">
          <Keyboard className="h-3.5 w-3.5" />
          <span className="text-[10px]">?</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Keyboard className="h-5 w-5" />
            Atalhos de Teclado
          </DialogTitle>
        </DialogHeader>
        
        <div className="flex-1 overflow-auto">
          <div className="grid md:grid-cols-2 gap-6 py-4">
            {SHORTCUTS.map((section) => {
              const SectionIcon = section.icon;
              return (
                <motion.div
                  key={section.title}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3"
                >
                  <div className="flex items-center gap-2">
                    <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center">
                      <SectionIcon className="h-4 w-4 text-primary" />
                    </div>
                    <h3 className="font-medium text-sm">{section.title}</h3>
                  </div>
                  <div className="space-y-0.5 pl-9">
                    {section.shortcuts.map((shortcut, index) => (
                      <ShortcutRow key={index} shortcut={shortcut} />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
