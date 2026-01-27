import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ClipboardList } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

export default function SettingsAssessment() {
  const { t } = useTranslation();

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={ClipboardList}
          title={t('settings.myAssessment', 'Avaliação')}
          description={t('settings.myAssessmentDesc', 'Preferências de avaliação')}
          iconClassName="text-orange-600 bg-orange-500/10 dark:text-orange-400"
        />
      </StaggerItem>

      <StaggerItem>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t('settings.assessmentPreferences')}</CardTitle>
            <CardDescription>
              {t('settings.assessmentPreferencesDesc')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t('settings.assessmentNote')}
            </p>
            <Button variant="outline" asChild>
              <Link to="/assessment">
                {t('settings.goToAssessment')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </StaggerItem>
    </StaggerContainer>
  );
}
