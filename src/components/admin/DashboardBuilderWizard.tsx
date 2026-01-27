import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Palette,
  Settings2,
  Eye,
  Users,
  Check,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  Wand2,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface DashboardBuilderWizardProps {
  currentStep: number;
  totalSteps: number;
  onStepChange: (step: number) => void;
  stepLabels?: string[];
  isComplete?: boolean;
}

const getDefaultStepLabels = (t: (key: string, options?: Record<string, unknown>) => string) => [
  t('wizardSteps.template'),
  t('wizardSteps.configuration'),
  t('wizardSteps.components'),
  t('wizardSteps.preview'),
  t('wizardSteps.access'),
];

const stepIcons: Record<number, React.ElementType> = {
  0: Sparkles,
  1: Settings2,
  2: Palette,
  3: Eye,
  4: Users,
};

export function DashboardBuilderWizard({
  currentStep,
  totalSteps,
  onStepChange,
  stepLabels,
  isComplete = false,
}: DashboardBuilderWizardProps) {
  const { t } = useTranslation();
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const labels = stepLabels || getDefaultStepLabels(t);

  return (
    <div className="space-y-4">
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>
            {t('admin.dashboards.wizard.step', 'Etapa')} {currentStep + 1} {t('common.of', 'de')} {totalSteps}
          </span>
          <span>{Math.round(progress)}%</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Step Indicators */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-2">
        {labels.slice(0, totalSteps).map((label, index) => {
          const StepIcon = stepIcons[index] || Settings2;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep || isComplete;
          const isClickable = index <= currentStep + 1;

          return (
            <button
              key={index}
              onClick={() => isClickable && onStepChange(index)}
              disabled={!isClickable}
              className={cn(
                'flex items-center gap-2 px-3 py-2 rounded-lg transition-all min-w-fit',
                isActive
                  ? 'bg-primary text-primary-foreground shadow-md'
                  : isCompleted
                  ? 'bg-primary/10 text-primary hover:bg-primary/20'
                  : 'bg-muted/50 text-muted-foreground',
                !isClickable && 'opacity-50 cursor-not-allowed'
              )}
            >
              <div
                className={cn(
                  'h-6 w-6 rounded-full flex items-center justify-center text-xs font-bold',
                  isActive
                    ? 'bg-primary-foreground/20'
                    : isCompleted
                    ? 'bg-primary/20'
                    : 'bg-muted'
                )}
              >
                {isCompleted && !isActive ? (
                  <Check className="h-3 w-3" />
                ) : (
                  <StepIcon className="h-3 w-3" />
                )}
              </div>
              <span className="text-xs font-medium hidden sm:inline">{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Quick Tips Component
export function BuilderQuickTips({ step }: { step: number }) {
  const { t } = useTranslation();

  const tips: Record<number, { title: string; description: string; icon: React.ElementType }> = {
    0: {
      title: t('admin.dashboards.tips.template.title', 'Escolha um ponto de partida'),
      description: t('admin.dashboards.tips.template.description', 'Templates economizam tempo ao configurar dashboards similares a casos de uso comuns.'),
      icon: Sparkles,
    },
    1: {
      title: t('admin.dashboards.tips.config.title', 'Configure as bases'),
      description: t('admin.dashboards.tips.config.description', 'Defina o identificador único, nome e layout do grid para seu dashboard.'),
      icon: Settings2,
    },
    2: {
      title: t('admin.dashboards.tips.components.title', 'Monte sua visualização'),
      description: t('admin.dashboards.tips.components.description', 'Adicione e organize componentes arrastando-os no grid visual.'),
      icon: Palette,
    },
    3: {
      title: t('admin.dashboards.tips.preview.title', 'Visualize o resultado'),
      description: t('admin.dashboards.tips.preview.description', 'Veja como seu dashboard aparecerá para os usuários finais.'),
      icon: Eye,
    },
    4: {
      title: t('admin.dashboards.tips.access.title', 'Controle quem vê'),
      description: t('admin.dashboards.tips.access.description', 'Defina quais perfis podem visualizar e exportar este dashboard.'),
      icon: Users,
    },
  };

  const tip = tips[step];
  if (!tip) return null;

  const TipIcon = tip.icon;

  return (
    <motion.div
      key={step}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex items-start gap-3 p-3 rounded-lg bg-primary/5 border border-primary/10"
    >
      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <TipIcon className="h-4 w-4 text-primary" />
      </div>
      <div>
        <p className="font-medium text-sm">{tip.title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{tip.description}</p>
      </div>
    </motion.div>
  );
}

// Navigation Controls
export function BuilderNavigation({
  currentStep,
  totalSteps,
  onPrevious,
  onNext,
  onFinish,
  canProceed = true,
  isLoading = false,
}: {
  currentStep: number;
  totalSteps: number;
  onPrevious: () => void;
  onNext: () => void;
  onFinish: () => void;
  canProceed?: boolean;
  isLoading?: boolean;
}) {
  const { t } = useTranslation();
  const isLastStep = currentStep === totalSteps - 1;

  return (
    <div className="flex items-center justify-between pt-4 border-t">
      <Button
        variant="outline"
        onClick={onPrevious}
        disabled={currentStep === 0 || isLoading}
      >
        <ChevronLeft className="h-4 w-4 mr-2" />
        {t('common.previous', 'Anterior')}
      </Button>

      {isLastStep ? (
        <Button onClick={onFinish} disabled={!canProceed || isLoading}>
          {isLoading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <Wand2 className="h-4 w-4 mr-2" />
              </motion.div>
              {t('common.saving', 'Salvando...')}
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-2" />
              {t('common.finish', 'Concluir')}
            </>
          )}
        </Button>
      ) : (
        <Button onClick={onNext} disabled={!canProceed || isLoading}>
          {t('common.next', 'Próximo')}
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      )}
    </div>
  );
}
