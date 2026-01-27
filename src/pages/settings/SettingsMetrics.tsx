import { useTranslation } from 'react-i18next';
import { Calculator } from 'lucide-react';
import { CustomMetricsPanel } from '@/components/settings/CustomMetricsPanel';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

export default function SettingsMetrics() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Calculator}
          title={t('customMetrics.title', 'Métricas Customizadas')}
          description={t('customMetrics.description', 'Defina indicadores com fórmulas de agregação e thresholds de alerta')}
          iconClassName="text-violet-600 bg-violet-500/10 dark:text-violet-400"
        />
      </StaggerItem>

      <StaggerItem>
        <CustomMetricsPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
