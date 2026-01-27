import { useTranslation } from 'react-i18next';
import { Folder } from 'lucide-react';
import { CustomDomainsPanel } from '@/components/settings/CustomDomainsPanel';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

export default function SettingsDomains() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Folder}
          title={t('settings.customDomains.title', 'Domínios Customizados')}
          description={t('settings.customDomains.description', 'Crie domínios personalizados para organizar métricas, dados e dashboards')}
          iconClassName="text-secondary-foreground bg-secondary"
        />
      </StaggerItem>

      <StaggerItem>
        <CustomDomainsPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
