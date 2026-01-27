import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Palette, Sun, Moon, Monitor, Globe } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { toast } from 'sonner';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

const LANGUAGES = [
  { code: 'pt-BR', name: 'Português (Brasil)', flag: '🇧🇷' },
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'es-ES', name: 'Español (España)', flag: '🇪🇸' },
] as const;

export default function SettingsAppearance() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();

  const [language, setLanguage] = useState('pt-BR');
  const [savingLanguage, setSavingLanguage] = useState(false);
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
          .select('language')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error loading preferences:', error);
        } else if (data) {
          setLanguage((data as any).language || 'pt-BR');
        }
      } catch (err) {
        console.error('Error loading preferences:', err);
      } finally {
        setPreferencesLoading(false);
      }
    }

    loadPreferences();
  }, [user]);

  const handleSaveLanguage = async (newLanguage: string) => {
    if (!user) return;

    const previousLanguage = language;
    setLanguage(newLanguage);
    setSavingLanguage(true);

    try {
      i18n.changeLanguage(newLanguage);

      const { error } = await supabase
        .from('profiles')
        .update({
          language: newLanguage,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      const langName = LANGUAGES.find(l => l.code === newLanguage)?.name || newLanguage;
      toast.success(t('profile.languageChanged', { language: langName }));
    } catch (err: any) {
      setLanguage(previousLanguage);
      i18n.changeLanguage(previousLanguage);
      toast.error(err.message || t('errors.saveLanguage'));
    } finally {
      setSavingLanguage(false);
    }
  };

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Palette}
          title={t('profile.appearance', 'Aparência')}
          description={t('profile.appearanceDescription', 'Personalize tema e idioma da interface')}
          iconClassName="text-accent-foreground bg-accent/50"
        />
      </StaggerItem>

      {preferencesLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          {/* Theme Settings */}
          <StaggerItem>
            <motion.div
              initial={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.005, y: -2, transition: { duration: 0.2 } }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Sun className="h-4 w-4" />
                    {t('profile.theme')}
                  </CardTitle>
                  <CardDescription>
                    {t('profile.themeDescription')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <ToggleGroup
                    type="single"
                    value={theme}
                    onValueChange={(value) => value && setTheme(value)}
                    className="bg-muted rounded-lg p-1 w-fit"
                  >
                    <ToggleGroupItem
                      value="light"
                      aria-label={t('ariaLabels.lightMode')}
                      className="data-[state=on]:bg-background data-[state=on]:shadow-sm px-4 py-2 gap-2"
                    >
                      <Sun className="h-4 w-4" />
                      <span className="hidden sm:inline">{t('profile.lightMode')}</span>
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value="dark"
                      aria-label={t('ariaLabels.darkMode')}
                      className="data-[state=on]:bg-background data-[state=on]:shadow-sm px-4 py-2 gap-2"
                    >
                      <Moon className="h-4 w-4" />
                      <span className="hidden sm:inline">{t('profile.darkMode')}</span>
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value="system"
                      aria-label={t('ariaLabels.systemMode')}
                      className="data-[state=on]:bg-background data-[state=on]:shadow-sm px-4 py-2 gap-2"
                    >
                      <Monitor className="h-4 w-4" />
                      <span className="hidden sm:inline">{t('profile.systemMode')}</span>
                    </ToggleGroupItem>
                  </ToggleGroup>
                </CardContent>
              </Card>
            </motion.div>
          </StaggerItem>

          {/* Language Settings */}
          <StaggerItem>
            <motion.div
              initial={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.005, y: -2, transition: { duration: 0.2 } }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Globe className="h-4 w-4" />
                    {t('profile.language')}
                  </CardTitle>
                  <CardDescription>
                    {t('profile.languageDescription')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Select
                    value={language}
                    onValueChange={handleSaveLanguage}
                    disabled={savingLanguage}
                  >
                    <SelectTrigger className="w-full max-w-xs">
                      <SelectValue placeholder={t('placeholders.selectLanguage')} />
                    </SelectTrigger>
                    <SelectContent>
                      {LANGUAGES.map((lang) => (
                        <SelectItem key={lang.code} value={lang.code}>
                          <span className="flex items-center gap-2">
                            <span>{lang.flag}</span>
                            <span>{lang.name}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>
            </motion.div>
          </StaggerItem>
        </>
      )}
    </StaggerContainer>
  );
}
