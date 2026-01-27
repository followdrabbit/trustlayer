import { useTranslation } from 'react-i18next';
import { BarChart3 } from 'lucide-react';
import { AdminUsageDashboard } from '@/components/admin/AdminUsageDashboard';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminUsage() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={BarChart3}
          title={t('admin.usageTitle', 'Dashboard de Uso')}
          description={t('admin.usageDescFull', 'Estatísticas de uso da plataforma, métricas de engajamento e análise de tendências')}
          iconClassName="text-primary bg-primary/10"
        />
      </StaggerItem>
      <StaggerItem>
        <AdminUsageDashboard />
      </StaggerItem>
    </StaggerContainer>
  );
}
