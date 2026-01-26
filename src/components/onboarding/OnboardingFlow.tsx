import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Shield, 
  User, 
  Settings, 
  CheckCircle2, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  Building2,
  Globe,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface OnboardingFlowProps {
  onComplete: () => void;
  initialStep?: number;
}

const TOTAL_STEPS = 4;

export function OnboardingFlow({ onComplete, initialStep = 0 }: OnboardingFlowProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form data
  const [displayName, setDisplayName] = useState('');
  const [organization, setOrganization] = useState('');
  const [role, setRole] = useState('');
  const [language, setLanguage] = useState('pt-BR');

  useEffect(() => {
    // Load existing profile data if available
    const loadProfile = async () => {
      if (!user?.id) return;
      
      const { data } = await supabase
        .from('profiles')
        .select('display_name, organization, role, language, onboarding_step')
        .eq('user_id', user.id)
        .maybeSingle();
      
      if (data) {
        setDisplayName(data.display_name || '');
        setOrganization(data.organization || '');
        setRole(data.role || '');
        setLanguage(data.language || 'pt-BR');
        if (data.onboarding_step && data.onboarding_step > 0) {
          setCurrentStep(data.onboarding_step);
        }
      }
    };
    
    loadProfile();
  }, [user?.id]);

  const saveProgress = async (step: number) => {
    if (!user?.id) return;
    
    await supabase
      .from('profiles')
      .update({ onboarding_step: step })
      .eq('user_id', user.id);
  };

  const handleNext = async () => {
    if (currentStep < TOTAL_STEPS - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      await saveProgress(nextStep);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    if (!user?.id) return;
    
    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          organization,
          role,
          language,
          onboarding_completed: true,
          onboarding_step: TOTAL_STEPS,
          onboarding_completed_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      toast.success(t('onboarding.completed', 'Configuração concluída com sucesso!'));
      onComplete();
    } catch (error) {
      console.error('Error completing onboarding:', error);
      toast.error(t('onboarding.error', 'Erro ao salvar configurações'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSkip = async () => {
    if (!user?.id) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          onboarding_completed: true,
          onboarding_step: TOTAL_STEPS,
          onboarding_completed_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);
      
      if (error) throw error;
      
      toast.info(t('onboarding.skipped', 'Você pode configurar seu perfil mais tarde em Configurações.'));
      onComplete();
    } catch (error) {
      console.error('Error skipping onboarding:', error);
    }
  };

  const progress = ((currentStep + 1) / TOTAL_STEPS) * 100;

  const steps = [
    {
      id: 'welcome',
      title: t('onboarding.welcome.title', 'Bem-vindo ao TrustLayer'),
      description: t('onboarding.welcome.description', 'Sua plataforma corporativa de avaliação de maturidade em segurança'),
      icon: Sparkles,
      content: (
        <div className="space-y-6 text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <Shield className="h-10 w-10 text-primary" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-medium">
              {t('onboarding.welcome.heading', 'Avalie e aprimore sua postura de segurança')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              {t('onboarding.welcome.text', 'O TrustLayer oferece uma visão completa da maturidade de segurança da sua organização, com frameworks reconhecidos e dashboards executivos.')}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-4 pt-4">
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                <CheckCircle2 className="h-6 w-6 text-success" />
              </div>
              <p className="text-xs text-muted-foreground">
                {t('onboarding.welcome.feature1', 'Assessments guiados')}
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                <Settings className="h-6 w-6 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">
                {t('onboarding.welcome.feature2', 'Múltiplos frameworks')}
              </p>
            </div>
            <div className="text-center space-y-2">
              <div className="mx-auto w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <p className="text-xs text-muted-foreground">
                {t('onboarding.welcome.feature3', 'Dashboards executivos')}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'profile',
      title: t('onboarding.profile.title', 'Configure seu perfil'),
      description: t('onboarding.profile.description', 'Informe seus dados para personalizar sua experiência'),
      icon: User,
      content: (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="displayName">
              {t('onboarding.profile.displayName', 'Nome de exibição')}
            </Label>
            <Input
              id="displayName"
              placeholder={t('onboarding.profile.displayNamePlaceholder', 'Seu nome completo')}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="role">
              {t('onboarding.profile.role', 'Cargo')}
            </Label>
            <Input
              id="role"
              placeholder={t('onboarding.profile.rolePlaceholder', 'Ex: Analista de Segurança')}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'organization',
      title: t('onboarding.organization.title', 'Sua organização'),
      description: t('onboarding.organization.description', 'Informações sobre sua empresa'),
      icon: Building2,
      content: (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="organization">
              {t('onboarding.organization.name', 'Nome da organização')}
            </Label>
            <Input
              id="organization"
              placeholder={t('onboarding.organization.namePlaceholder', 'Nome da sua empresa')}
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="language">
              {t('onboarding.organization.language', 'Idioma preferido')}
            </Label>
            <select
              id="language"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="pt-BR">Português (Brasil)</option>
              <option value="en-US">English (US)</option>
              <option value="es-ES">Español</option>
            </select>
          </div>
        </div>
      ),
    },
    {
      id: 'ready',
      title: t('onboarding.ready.title', 'Tudo pronto!'),
      description: t('onboarding.ready.description', 'Você está pronto para começar'),
      icon: CheckCircle2,
      content: (
        <div className="space-y-6 text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-success/10 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-success" />
          </div>
          <div className="space-y-2">
            <h3 className="text-lg font-medium">
              {t('onboarding.ready.heading', 'Configuração concluída')}
            </h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">
              {t('onboarding.ready.text', 'Seu perfil está configurado. Agora você pode explorar os dashboards, iniciar avaliações e acompanhar a maturidade de segurança da sua organização.')}
            </p>
          </div>
          <div className="bg-muted/50 rounded-lg p-4 text-left space-y-2">
            <p className="text-sm font-medium">{t('onboarding.ready.summary', 'Resumo:')}</p>
            <div className="text-sm text-muted-foreground space-y-1">
              <p><strong>{t('onboarding.profile.displayName', 'Nome')}:</strong> {displayName || '-'}</p>
              <p><strong>{t('onboarding.profile.role', 'Cargo')}:</strong> {role || '-'}</p>
              <p><strong>{t('onboarding.organization.name', 'Organização')}:</strong> {organization || '-'}</p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const currentStepData = steps[currentStep];
  const StepIcon = currentStepData.icon;

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-xl border-border/50 relative">
        {/* Skip button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={handleSkip}
          className="absolute top-3 right-3 text-muted-foreground hover:text-foreground gap-1.5 h-8 px-2"
        >
          {t('onboarding.skipButton', 'Configurar depois')}
          <X className="h-4 w-4" />
        </Button>

        <CardHeader className="space-y-4 pr-32">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <StepIcon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{currentStepData.title}</CardTitle>
                <CardDescription className="text-sm">
                  {currentStepData.description}
                </CardDescription>
              </div>
            </div>
            <span className="text-sm text-muted-foreground">
              {currentStep + 1}/{TOTAL_STEPS}
            </span>
          </div>
          <Progress value={progress} className="h-1" />
        </CardHeader>
        
        <CardContent className="space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {currentStepData.content}
            </motion.div>
          </AnimatePresence>
          
          <div className="flex items-center justify-between pt-4">
            <Button
              variant="ghost"
              onClick={handleBack}
              disabled={currentStep === 0}
              className="gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              {t('onboarding.back', 'Voltar')}
            </Button>
            
            {currentStep < TOTAL_STEPS - 1 ? (
              <Button onClick={handleNext} className="gap-2">
                {t('onboarding.next', 'Próximo')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button 
                onClick={handleComplete} 
                disabled={isSubmitting}
                className="gap-2"
              >
                {isSubmitting ? (
                  t('onboarding.saving', 'Salvando...')
                ) : (
                  <>
                    {t('onboarding.start', 'Começar')}
                    <CheckCircle2 className="h-4 w-4" />
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
