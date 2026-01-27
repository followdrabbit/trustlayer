import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SidebarProvider, SidebarTrigger, SidebarInset } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/AppSidebar';
import { UserMenu } from '@/components/auth/UserMenu';
import { ThemeToggle } from '@/components/ThemeToggle';
import { LanguageSelector } from '@/components/LanguageSelector';
import { AIAssistantPanel } from '@/components/ai-assistant';
import { OnboardingFlow } from '@/components/onboarding';
import { ProductTour } from '@/components/tour';
import { TourProvider, useTour } from '@/contexts/TourContext';
import { useOnboarding } from '@/hooks/useOnboarding';
import { useBranding } from '@/components/AppBranding';
import { Loader2 } from 'lucide-react';
import { ContextualTooltipWrapper } from '@/components/ui/contextual-tooltip';

function LayoutContent() {
  const { t } = useTranslation();
  const { appName } = useBranding();
  const { isLoading, showOnboarding, onboardingStep, completeOnboarding } = useOnboarding();
  const { showTour, startTour, completeTour } = useTour();
  const [showOnboardingTour, setShowOnboardingTour] = useState(false);

  const handleOnboardingComplete = () => {
    completeOnboarding();
    // Start tour after onboarding
    setShowOnboardingTour(true);
  };

  const handleOnboardingTourComplete = () => {
    setShowOnboardingTour(false);
  };

  // Show loading while checking onboarding status
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    );
  }
  
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full">
        <AppSidebar />
        <SidebarInset className="flex flex-col flex-1 min-w-0">
          {/* Header - Mobile optimized */}
          <header className="sticky top-0 z-50 flex h-12 sm:h-14 items-center gap-2 sm:gap-4 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80 px-2 sm:px-4">
            <ContextualTooltipWrapper content={t('tooltips.sidebarToggle')} side="right">
              <SidebarTrigger className="-ml-1" />
            </ContextualTooltipWrapper>
            <div className="flex-1" />
            <ContextualTooltipWrapper content={t('tooltips.languageSelector')} side="bottom">
              <LanguageSelector />
            </ContextualTooltipWrapper>
            <ContextualTooltipWrapper content={t('tooltips.themeToggle')} side="bottom">
              <ThemeToggle />
            </ContextualTooltipWrapper>
            <ContextualTooltipWrapper content={t('tooltips.userMenu')} side="bottom">
              <UserMenu />
            </ContextualTooltipWrapper>
          </header>

          {/* Main content - Mobile optimized padding */}
          <main className="flex-1 overflow-auto p-3 sm:p-4 md:p-6">
            <Outlet />
          </main>

          {/* AI Assistant FAB */}
          <AIAssistantPanel data-tour="ai-fab" />

          {/* Footer */}
          <footer className="border-t border-border py-3 px-4">
            <div className="text-center text-xs text-muted-foreground">
              {appName} — {t('home.subtitle')}
            </div>
          </footer>
        </SidebarInset>
      </div>

      {/* Onboarding overlay */}
      {showOnboarding && (
        <OnboardingFlow 
          onComplete={handleOnboardingComplete} 
          initialStep={onboardingStep}
        />
      )}

      {/* Product Tour - After onboarding */}
      {showOnboardingTour && (
        <ProductTour onComplete={handleOnboardingTourComplete} />
      )}

      {/* Product Tour - Manual restart from menu */}
      {showTour && (
        <ProductTour onComplete={completeTour} />
      )}
    </SidebarProvider>
  );
}

export default function Layout() {
  return (
    <TourProvider>
      <LayoutContent />
    </TourProvider>
  );
}