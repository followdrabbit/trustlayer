import { useTranslation } from 'react-i18next';
import { Activity } from 'lucide-react';
import { AuditLogsPanel } from '@/components/settings/AuditLogsPanel';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminAudit() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Activity}
          title={t('auditLogs.title', 'Logs de Auditoria')}
          description={t('admin.auditDescFull', 'Logs de auditoria, histórico de ações e rastreabilidade')}
          iconClassName="text-amber-600 bg-amber-500/10 dark:text-amber-400"
        />
      </StaggerItem>
      <StaggerItem>
        <AuditLogsPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
