import { useTranslation } from 'react-i18next';
import { Server } from 'lucide-react';
import { SIEMIntegrationsPanel } from '@/components/settings/SIEMIntegrationsPanel';
import { SIEMHealthPanel } from '@/components/settings/SIEMHealthPanel';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminSIEM() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Server}
          title={t('siem.title', 'Integrações SIEM')}
          description={t('admin.siemDescFull', 'Integrações com sistemas SIEM e monitoramento de eventos')}
          iconClassName="text-orange-600 bg-orange-500/10 dark:text-orange-400"
        />
      </StaggerItem>
      <StaggerItem>
        <SIEMIntegrationsPanel />
      </StaggerItem>
      <StaggerItem>
        <SIEMHealthPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
