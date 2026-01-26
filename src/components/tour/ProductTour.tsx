import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  X,
  ArrowRight,
  ArrowLeft,
  LayoutDashboard,
  ClipboardCheck,
  Settings,
  Bot,
  ChevronRight,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  targetRoute?: string;
  highlight?: string;
  position?: 'center' | 'bottom-right' | 'bottom-left' | 'top-right';
}

interface ProductTourProps {
  onComplete: () => void;
}

export function ProductTour({ onComplete }: ProductTourProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  const steps: TourStep[] = [
    {
      id: 'welcome',
      title: t('tour.steps.welcome.title', 'Bem-vindo ao TrustLayer!'),
      description: t('tour.steps.welcome.description', 'Vamos fazer um tour rápido pelos principais recursos da plataforma.'),
      icon: Sparkles,
      position: 'center',
    },
    {
      id: 'dashboard',
      title: t('tour.steps.dashboard.title', 'Dashboards Executivos'),
      description: t('tour.steps.dashboard.description', 'Visualize a maturidade de segurança com dashboards personalizados para diferentes perfis: Executivo, GRC e Especialista.'),
      icon: LayoutDashboard,
      targetRoute: '/dashboard/executive',
      position: 'bottom-right',
    },
    {
      id: 'assessment',
      title: t('tour.steps.assessment.title', 'Avaliações de Segurança'),
      description: t('tour.steps.assessment.description', 'Responda questionários estruturados baseados em frameworks reconhecidos como NIST, ISO 27001 e LGPD.'),
      icon: ClipboardCheck,
      targetRoute: '/assessment',
      position: 'bottom-right',
    },
    {
      id: 'ai-assistant',
      title: t('tour.steps.aiAssistant.title', 'Assistente de IA'),
      description: t('tour.steps.aiAssistant.description', 'Use o assistente inteligente para obter recomendações, esclarecer dúvidas e acelerar suas avaliações.'),
      icon: Bot,
      highlight: '[data-tour="ai-fab"]',
      position: 'bottom-left',
    },
    {
      id: 'settings',
      title: t('tour.steps.settings.title', 'Configurações'),
      description: t('tour.steps.settings.description', 'Personalize sua experiência, gerencie frameworks e configure preferências de voz e notificações.'),
      icon: Settings,
      targetRoute: '/settings',
      position: 'bottom-right',
    },
    {
      id: 'complete',
      title: t('tour.steps.complete.title', 'Pronto para começar!'),
      description: t('tour.steps.complete.description', 'Você conheceu os principais recursos. Explore a plataforma e comece sua primeira avaliação de maturidade.'),
      icon: Sparkles,
      targetRoute: '/',
      position: 'center',
    },
  ];

  const totalSteps = steps.length;
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const currentStepData = steps[currentStep];
  const StepIcon = currentStepData.icon;

  const handleNext = useCallback(() => {
    if (currentStep < totalSteps - 1) {
      const nextStep = steps[currentStep + 1];
      if (nextStep.targetRoute && location.pathname !== nextStep.targetRoute) {
        navigate(nextStep.targetRoute);
      }
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  }, [currentStep, totalSteps, navigate, location.pathname]);

  const handleBack = () => {
    if (currentStep > 0) {
      const prevStep = steps[currentStep - 1];
      if (prevStep.targetRoute && location.pathname !== prevStep.targetRoute) {
        navigate(prevStep.targetRoute);
      }
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (user?.id) {
      await supabase
        .from('profiles')
        .update({ onboarding_completed: true })
        .eq('user_id', user.id);
    }
    setIsVisible(false);
    setTimeout(onComplete, 300);
  };

  const handleSkip = () => {
    handleComplete();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') {
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        handleBack();
      } else if (e.key === 'Escape') {
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext]);

  const getPositionClasses = () => {
    switch (currentStepData.position) {
      case 'bottom-right':
        return 'bottom-24 right-6';
      case 'bottom-left':
        return 'bottom-24 left-6';
      case 'top-right':
        return 'top-20 right-6';
      default:
        return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-background/80 backdrop-blur-sm"
            onClick={handleSkip}
          />

          {/* Tour Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', duration: 0.5 }}
            className={`fixed z-[70] ${getPositionClasses()}`}
          >
            <Card className="w-[380px] shadow-2xl border-border/50 overflow-hidden">
              {/* Progress bar */}
              <div className="h-1 bg-muted">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              <CardContent className="p-5">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <motion.div
                      key={currentStep}
                      initial={{ scale: 0, rotate: -180 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', duration: 0.5 }}
                      className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center"
                    >
                      <StepIcon className="h-5 w-5 text-primary" />
                    </motion.div>
                    <div>
                      <span className="text-xs text-muted-foreground">
                        {t('tour.stepOf', 'Passo {{current}} de {{total}}', {
                          current: currentStep + 1,
                          total: totalSteps,
                        })}
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground hover:text-foreground"
                    onClick={handleSkip}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                {/* Content */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-3"
                  >
                    <h3 className="text-lg font-semibold">{currentStepData.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {currentStepData.description}
                    </p>
                  </motion.div>
                </AnimatePresence>

                {/* Navigation */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-border">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleBack}
                    disabled={currentStep === 0}
                    className="gap-1.5"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {t('tour.back', 'Voltar')}
                  </Button>

                  <div className="flex items-center gap-1">
                    {steps.map((_, index) => (
                      <motion.div
                        key={index}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          index === currentStep
                            ? 'w-4 bg-primary'
                            : index < currentStep
                            ? 'w-1.5 bg-primary/50'
                            : 'w-1.5 bg-muted'
                        }`}
                      />
                    ))}
                  </div>

                  {currentStep < totalSteps - 1 ? (
                    <Button size="sm" onClick={handleNext} className="gap-1.5">
                      {t('tour.next', 'Próximo')}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button size="sm" onClick={handleComplete} className="gap-1.5">
                      {t('tour.finish', 'Concluir')}
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                {/* Skip hint */}
                <p className="text-xs text-center text-muted-foreground mt-3">
                  {t('tour.skipHint', 'Pressione ESC para pular o tour')}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
