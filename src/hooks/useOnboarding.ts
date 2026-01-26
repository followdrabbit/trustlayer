import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface OnboardingState {
  isLoading: boolean;
  showOnboarding: boolean;
  onboardingCompleted: boolean;
  onboardingStep: number;
  completeOnboarding: () => void;
}

export function useOnboarding(): OnboardingState {
  const { user, isAuthenticated } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingCompleted, setOnboardingCompleted] = useState(false);
  const [onboardingStep, setOnboardingStep] = useState(0);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      if (!isAuthenticated || !user?.id) {
        setIsLoading(false);
        setShowOnboarding(false);
        return;
      }

      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('onboarding_completed, onboarding_step')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error checking onboarding status:', error);
          setIsLoading(false);
          return;
        }

        const completed = data?.onboarding_completed ?? false;
        const step = data?.onboarding_step ?? 0;

        setOnboardingCompleted(completed);
        setOnboardingStep(step);
        setShowOnboarding(!completed);
      } catch (error) {
        console.error('Error in onboarding check:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkOnboardingStatus();
  }, [isAuthenticated, user?.id]);

  const completeOnboarding = () => {
    setShowOnboarding(false);
    setOnboardingCompleted(true);
  };

  return {
    isLoading,
    showOnboarding,
    onboardingCompleted,
    onboardingStep,
    completeOnboarding,
  };
}
