import { useTranslation } from 'react-i18next';
import { Settings2 } from 'lucide-react';
import { AdminSystemPanel } from '@/components/admin/AdminSystemPanel';
import { ThemeManagementPanel } from '@/components/admin/ThemeManagementPanel';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminSystem() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Settings2}
          title={t('admin.systemTitle', 'Configurações do Sistema')}
          description={t('admin.systemDescFull', 'Configurações gerais, segurança, webhooks e feature flags')}
          iconClassName="text-slate-600 bg-slate-500/10 dark:text-slate-400"
        />
      </StaggerItem>
      <StaggerItem>
        <ThemeManagementPanel />
      </StaggerItem>
      <StaggerItem>
        <AdminSystemPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
