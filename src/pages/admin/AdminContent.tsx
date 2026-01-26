import { useTranslation } from 'react-i18next';
import { BookMarked } from 'lucide-react';
import { AdminContentPanel } from '@/components/admin/AdminContentPanel';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

export default function AdminContent() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <BookMarked className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">{t('settings.manageContent')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('settings.manageContentDesc')}
            </p>
          </div>
        </div>
      </StaggerItem>
      <StaggerItem>
        <AdminContentPanel />
      </StaggerItem>
    </StaggerContainer>
  );
}
