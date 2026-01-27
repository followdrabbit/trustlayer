import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Palette, 
  Volume2, 
  Bell, 
  ClipboardList, 
  Folder, 
  Calculator,
  ChevronRight,
  Loader2,
  Settings2
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';

interface SettingsSection {
  path: string;
  label: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}

export default function SettingsOverview() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [loadingPath, setLoadingPath] = useState<string | null>(null);

  const settingsSections: SettingsSection[] = [
    {
      path: '/settings/appearance',
      label: t('profile.appearance', 'Aparência'),
      description: t('profile.appearanceDescription', 'Personalize tema e idioma da interface'),
      icon: Palette,
      color: 'text-pink-600 bg-pink-500/10 dark:text-pink-400',
    },
    {
      path: '/settings/voice',
      label: t('profile.voiceSettings', 'Voz'),
      description: t('profile.voiceSettingsDescription', 'Configure síntese e reconhecimento de voz'),
      icon: Volume2,
      color: 'text-blue-600 bg-blue-500/10 dark:text-blue-400',
    },
    {
      path: '/settings/notifications',
      label: t('profile.notificationPreferences', 'Notificações'),
      description: t('profile.notificationDescription', 'Gerencie alertas e comunicações'),
      icon: Bell,
      color: 'text-amber-600 bg-amber-500/10 dark:text-amber-400',
    },
    {
      path: '/settings/assessment',
      label: t('settings.myAssessment', 'Avaliação'),
      description: t('settings.myAssessmentDesc', 'Preferências de avaliação'),
      icon: ClipboardList,
      color: 'text-orange-600 bg-orange-500/10 dark:text-orange-400',
    },
    {
      path: '/settings/domains',
      label: t('settings.customDomains.tabLabel', 'Domínios'),
      description: t('settings.customDomains.tabDescription', 'Gerencie domínios e fontes de dados customizados'),
      icon: Folder,
      color: 'text-cyan-600 bg-cyan-500/10 dark:text-cyan-400',
    },
    {
      path: '/settings/metrics',
      label: t('customMetrics.title', 'Métricas'),
      description: t('customMetrics.description', 'Defina indicadores com fórmulas de agregação'),
      icon: Calculator,
      color: 'text-violet-600 bg-violet-500/10 dark:text-violet-400',
    },
  ];

  const handleNavigate = (path: string) => {
    setLoadingPath(path);
    navigate(path);
  };

  return (
    <StaggerContainer className="space-y-6">
      {/* Header */}
      <StaggerItem>
        <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Settings2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-xl">{t('settings.myPreferences', 'Minhas Preferências')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('settings.myPreferencesDesc', 'Personalize sua experiência e configure preferências pessoais')}
            </p>
          </div>
        </div>
      </StaggerItem>

      {/* Navigation Grid */}
      <StaggerItem>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {settingsSections.map((section) => {
            const Icon = section.icon;
            const isLoading = loadingPath === section.path;
            const colorClasses = section.color.split(' ');
            const textColor = colorClasses[0];
            const bgColor = colorClasses.slice(1).join(' ');

            return (
              <motion.div
                key={section.path}
                whileHover={{ scale: 1.02, y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2 }}
              >
                <Card
                  className={cn(
                    "cursor-pointer transition-all duration-200 hover:shadow-md group h-full",
                    isLoading && "opacity-70"
                  )}
                  onClick={() => handleNavigate(section.path)}
                >
                  <CardContent className="p-5 flex items-start gap-4">
                    <div className={cn(
                      "flex items-center justify-center rounded-lg p-2.5 shrink-0 transition-transform group-hover:scale-110",
                      bgColor
                    )}>
                      {isLoading ? (
                        <Loader2 className={cn("h-5 w-5 animate-spin", textColor)} />
                      ) : (
                        <Icon className={cn("h-5 w-5", textColor)} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className={cn(
                          "font-medium text-sm",
                          isLoading && "animate-pulse"
                        )}>
                          {section.label}
                        </span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {section.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </StaggerItem>
    </StaggerContainer>
  );
}
