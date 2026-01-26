import { useTranslation } from 'react-i18next';
import { BarChart3 } from 'lucide-react';
import { AdminUsageDashboard } from '@/components/admin/AdminUsageDashboard';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminUsage() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">{t('admin.usageTitle', 'Dashboard de Uso')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('admin.usageDesc', 'Estatísticas de uso da plataforma e métricas de engajamento')}
            </p>
          </div>
        </div>
      </StaggerItem>
      <StaggerItem>
        <AdminUsageDashboard />
      </StaggerItem>
    </StaggerContainer>
  );
}
