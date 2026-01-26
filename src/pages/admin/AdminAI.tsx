import { useTranslation } from 'react-i18next';
import { Bot } from 'lucide-react';
import { AIProvidersPanel } from '@/components/settings/AIProvidersPanel';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminAI() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Bot className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">{t('aiProviders.title', 'Provedores de IA')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('aiProviders.description', 'Configure provedores de IA para o assistente')}
            </p>
          </div>
        </div>
      </StaggerItem>
      <StaggerItem>
        <AIProvidersPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
