import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Bell } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

interface NotificationPreferences {
  notify_assessment_updates: boolean;
  notify_security_alerts: boolean;
  notify_weekly_digest: boolean;
  notify_new_features: boolean;
}

export default function SettingsNotifications() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState<NotificationPreferences>({
    notify_assessment_updates: true,
    notify_security_alerts: true,
    notify_weekly_digest: false,
    notify_new_features: true,
  });
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [preferencesLoading, setPreferencesLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setPreferencesLoading(false);
      return;
    }

    async function loadPreferences() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('notify_assessment_updates, notify_security_alerts, notify_weekly_digest, notify_new_features')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error loading preferences:', error);
        } else if (data) {
          setNotifications({
            notify_assessment_updates: data.notify_assessment_updates ?? true,
            notify_security_alerts: data.notify_security_alerts ?? true,
            notify_weekly_digest: data.notify_weekly_digest ?? false,
            notify_new_features: data.notify_new_features ?? true,
          });
        }
      } catch (err) {
        console.error('Error loading preferences:', err);
      } finally {
        setPreferencesLoading(false);
      }
    }

    loadPreferences();
  }, [user]);

  const handleSaveNotifications = async (key: keyof NotificationPreferences, value: boolean) => {
    if (!user) return;

    const updatedNotifications = { ...notifications, [key]: value };
    setNotifications(updatedNotifications);
    setSavingNotifications(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          [key]: value,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      toast.success(t('settings.preferenceSaved', 'Preferência salva!'));
    } catch (err: any) {
      setNotifications(notifications);
      toast.error(err.message || 'Erro ao salvar preferência');
    } finally {
      setSavingNotifications(false);
    }
  };

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Bell}
          title={t('profile.notificationPreferences', 'Notificações')}
          description={t('profile.notificationDescription', 'Gerencie alertas e comunicações')}
          iconClassName="text-amber-600 bg-amber-500/10 dark:text-amber-400"
        />
      </StaggerItem>

      {preferencesLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <StaggerItem>
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify_assessment">{t('profile.assessmentUpdates')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.assessmentUpdatesDescription')}
                  </p>
                </div>
                <Switch
                  id="notify_assessment"
                  checked={notifications.notify_assessment_updates}
                  onCheckedChange={(checked) => handleSaveNotifications('notify_assessment_updates', checked)}
                  disabled={savingNotifications}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify_security">{t('profile.securityAlerts')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.securityAlertsDescription')}
                  </p>
                </div>
                <Switch
                  id="notify_security"
                  checked={notifications.notify_security_alerts}
                  onCheckedChange={(checked) => handleSaveNotifications('notify_security_alerts', checked)}
                  disabled={savingNotifications}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify_digest">{t('profile.weeklyDigest')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.weeklyDigestDescription')}
                  </p>
                </div>
                <Switch
                  id="notify_digest"
                  checked={notifications.notify_weekly_digest}
                  onCheckedChange={(checked) => handleSaveNotifications('notify_weekly_digest', checked)}
                  disabled={savingNotifications}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notify_features">{t('profile.newFeatures')}</Label>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.newFeaturesDescription')}
                  </p>
                </div>
                <Switch
                  id="notify_features"
                  checked={notifications.notify_new_features}
                  onCheckedChange={(checked) => handleSaveNotifications('notify_new_features', checked)}
                  disabled={savingNotifications}
                />
              </div>
            </CardContent>
          </Card>
        </StaggerItem>
      )}
    </StaggerContainer>
  );
}
