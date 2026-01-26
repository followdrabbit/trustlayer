import { useTranslation } from 'react-i18next';
import { BookMarked } from 'lucide-react';
import { AdminContentPanel } from '@/components/admin/AdminContentPanel';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminContent() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={BookMarked}
          title={t('settings.manageContent', 'Gestão de Conteúdo')}
          description={t('admin.contentDescFull', 'Gerencie domínios, frameworks e questões de avaliação')}
          iconClassName="text-green-600 bg-green-500/10 dark:text-green-400"
        />
      </StaggerItem>
      <StaggerItem>
        <AdminContentPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
