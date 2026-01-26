import { useTranslation } from 'react-i18next';
import { Users } from 'lucide-react';
import { BulkUserManagement } from '@/components/admin/BulkUserManagement';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminUsers() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Users}
          title={t('admin.usersTitle', 'Gestão de Usuários')}
          description={t('admin.usersDescFull', 'Gerencie usuários, papéis e permissões de acesso')}
          iconClassName="text-cyan-600 bg-cyan-500/10 dark:text-cyan-400"
        />
      </StaggerItem>
      <StaggerItem>
        <BulkUserManagement />
      </StaggerItem>
    </StaggerContainer>
  );
}
