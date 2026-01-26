import { useTranslation } from 'react-i18next';
import { Server } from 'lucide-react';
import { SIEMIntegrationsPanel } from '@/components/settings/SIEMIntegrationsPanel';
import { SIEMHealthPanel } from '@/components/settings/SIEMHealthPanel';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminSIEM() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Server className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">{t('siem.title')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('siem.description')}
            </p>
          </div>
        </div>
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
