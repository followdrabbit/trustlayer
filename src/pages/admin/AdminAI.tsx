import { useTranslation } from 'react-i18next';
import { Bot } from 'lucide-react';
import { AIProvidersPanel } from '@/components/settings/AIProvidersPanel';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminAI() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Bot}
          title={t('aiProviders.title', 'Provedores de IA')}
          description={t('admin.aiDescFull', 'Configure provedores de IA, modelos e parâmetros do assistente')}
          iconClassName="text-accent-foreground bg-accent/50"
        />
      </StaggerItem>
      <StaggerItem>
        <AIProvidersPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
