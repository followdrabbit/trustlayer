import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Wand2,
  Columns,
  SplitSquareHorizontal,
  MousePointer2,
  Check,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type EditorMode = 'wizard' | 'canvas' | 'split';

interface EditorModeSelectorProps {
  selectedMode: EditorMode;
  onSelectMode: (mode: EditorMode) => void;
}

const editorModes: {
  id: EditorMode;
  icon: React.ElementType;
  labelKey: string;
  descriptionKey: string;
  features: string[];
  color: string;
  recommended?: boolean;
}[] = [
  {
    id: 'wizard',
    icon: Wand2,
    labelKey: 'admin.dashboards.modes.wizard.label',
    descriptionKey: 'admin.dashboards.modes.wizard.description',
    features: [
      'Passos guiados',
      'Dicas contextuais',
      'Validação automática',
      'Ideal para iniciantes',
    ],
    color: 'purple',
    recommended: true,
  },
  {
    id: 'canvas',
    icon: MousePointer2,
    labelKey: 'admin.dashboards.modes.canvas.label',
    descriptionKey: 'admin.dashboards.modes.canvas.description',
    features: [
      'Arrastar e soltar',
      'Grid interativo',
      'Redimensionamento livre',
      'Controle total',
    ],
    color: 'blue',
  },
  {
    id: 'split',
    icon: SplitSquareHorizontal,
    labelKey: 'admin.dashboards.modes.split.label',
    descriptionKey: 'admin.dashboards.modes.split.description',
    features: [
      'Editor + Preview lado a lado',
      'Atualizações em tempo real',
      'Visualização instantânea',
      'Produtividade máxima',
    ],
    color: 'green',
  },
];

const colorClasses: Record<string, { bg: string; border: string; text: string; accent: string }> = {
  purple: {
    bg: 'bg-purple-500/10',
    border: 'border-purple-500/30',
    text: 'text-purple-600 dark:text-purple-400',
    accent: 'bg-purple-500',
  },
  blue: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/30',
    text: 'text-blue-600 dark:text-blue-400',
    accent: 'bg-blue-500',
  },
  green: {
    bg: 'bg-green-500/10',
    border: 'border-green-500/30',
    text: 'text-green-600 dark:text-green-400',
    accent: 'bg-green-500',
  },
};

export function EditorModeSelector({
  selectedMode,
  onSelectMode,
}: EditorModeSelectorProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">
          {t('admin.dashboards.modes.title', 'Como você prefere editar?')}
        </h2>
        <p className="text-muted-foreground">
          {t('admin.dashboards.modes.subtitle', 'Escolha o modo de edição que melhor se adapta ao seu estilo')}
        </p>
      </div>

      {/* Mode Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {editorModes.map((mode, index) => {
          const Icon = mode.icon;
          const isSelected = selectedMode === mode.id;
          const colors = colorClasses[mode.color];

          return (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className={cn(
                  'cursor-pointer transition-all duration-300 relative overflow-hidden group h-full',
                  isSelected && 'ring-2 ring-primary shadow-lg',
                  !isSelected && 'hover:shadow-md hover:scale-[1.02]'
                )}
                onClick={() => onSelectMode(mode.id)}
              >
                {/* Color accent */}
                <div className={cn('absolute top-0 left-0 right-0 h-1', colors.accent)} />

                {/* Recommended badge */}
                {mode.recommended && (
                  <Badge 
                    className="absolute top-3 right-3 gap-1"
                    variant="secondary"
                  >
                    <Sparkles className="h-3 w-3" />
                    Recomendado
                  </Badge>
                )}

                {/* Selected indicator */}
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-3 left-3 h-6 w-6 rounded-full bg-primary flex items-center justify-center z-10"
                  >
                    <Check className="h-4 w-4 text-primary-foreground" />
                  </motion.div>
                )}

                <CardContent className="p-6 pt-8">
                  {/* Icon */}
                  <div className={cn(
                    'h-16 w-16 rounded-2xl flex items-center justify-center mb-4 border-2 transition-transform duration-300 mx-auto',
                    colors.bg, colors.border, colors.text,
                    isSelected && 'scale-110'
                  )}>
                    <Icon className="h-8 w-8" />
                  </div>

                  {/* Title */}
                  <h3 className="font-semibold text-lg text-center mb-2">
                    {t(mode.labelKey, mode.id)}
                  </h3>

                  {/* Description */}
                  <p className="text-sm text-muted-foreground text-center mb-4">
                    {t(mode.descriptionKey, `Modo ${mode.id}`)}
                  </p>

                  {/* Features */}
                  <ul className="space-y-2">
                    {mode.features.map((feature, i) => (
                      <motion.li
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 + i * 0.05 }}
                        className="flex items-center gap-2 text-sm"
                      >
                        <div className={cn('h-1.5 w-1.5 rounded-full', colors.accent)} />
                        <span className="text-muted-foreground">{feature}</span>
                      </motion.li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      {/* Selected mode indicator */}
      <motion.div
        layout
        className={cn(
          'flex items-center justify-center gap-2 p-3 rounded-lg border',
          colorClasses[editorModes.find(m => m.id === selectedMode)?.color || 'purple'].bg,
          colorClasses[editorModes.find(m => m.id === selectedMode)?.color || 'purple'].border
        )}
      >
        <Check className="h-4 w-4" />
        <span className="text-sm">
          Modo selecionado: <strong>{t(editorModes.find(m => m.id === selectedMode)?.labelKey || '', selectedMode)}</strong>
        </span>
      </motion.div>
    </div>
  );
}
