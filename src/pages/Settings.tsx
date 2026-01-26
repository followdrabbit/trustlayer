import { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';
import { motion } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useSystemSettings } from '@/hooks/useSystemSettings';
import { supabase } from '@/integrations/supabase/client';
import { useSyncedSpeechSynthesis } from '@/hooks/useSyncedSpeechSynthesis';
import { useVoiceSettings } from '@/contexts/VoiceSettingsContext';
import { STTProviderType } from '@/lib/sttProviders';
import { STTConfigurationCard } from '@/components/settings/STTConfigurationCard';
import { VoiceProfileCard } from '@/components/settings/VoiceProfileCard';
import { DisabledByAdmin } from '@/components/ui/disabled-by-admin';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { SettingsSearch } from '@/components/settings/SettingsSearch';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { 
  Settings2, 
  Home, 
  ChevronRight,
  Sun,
  Moon,
  Monitor,
  Globe,
  Volume2,
  Mic,
  Play,
  Bell,
  Palette,
  ClipboardList,
  User,
  Folder,
  Calculator
} from 'lucide-react';
import { CustomDomainsPanel } from '@/components/settings/CustomDomainsPanel';
import { CustomMetricsPanel } from '@/components/settings/CustomMetricsPanel';

const LANGUAGES = [
  { code: 'pt-BR', name: 'Português (Brasil)', flag: '🇧🇷' },
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'es-ES', name: 'Español (España)', flag: '🇪🇸' },
] as const;

interface NotificationPreferences {
  notify_assessment_updates: boolean;
  notify_security_alerts: boolean;
  notify_weekly_digest: boolean;
  notify_new_features: boolean;
}

interface VoiceSettings {
  voice_language: string;
  voice_rate: number;
  voice_pitch: number;
  voice_volume: number;
  voice_name: string | null;
  voice_auto_speak: boolean;
}

export default function Settings() {
  const { t, i18n } = useTranslation();
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const { settings: systemSettings, loading: systemLoading } = useSystemSettings();
  const { voices, speak, stop, isSpeaking } = useSyncedSpeechSynthesis();
  const { updateSettings: updateVoiceSettingsContext } = useVoiceSettings();
  
  const TAB_CONFIG = {
    appearance: { 
      label: t('profile.appearance'), 
      icon: Palette,
      description: t('profile.appearanceDescription')
    },
    voice: {
      label: t('profile.voiceSettings'),
      icon: Volume2,
      description: t('profile.voiceSettingsDescription')
    },
    notifications: {
      label: t('profile.notificationPreferences'),
      icon: Bell,
      description: t('profile.notificationDescription')
    },
    assessment: { 
      label: t('settings.myAssessment'), 
      icon: ClipboardList,
      description: t('settings.myAssessmentDesc')
    },
    domains: {
      label: t('settings.customDomains.tabLabel', 'Domínios'),
      icon: Folder,
      description: t('settings.customDomains.tabDescription', 'Gerencie domínios e fontes de dados customizados')
    },
    metrics: {
      label: t('customMetrics.title', 'Métricas'),
      icon: Calculator,
      description: t('customMetrics.description', 'Defina indicadores com fórmulas de agregação')
    },
  };

  const [activeTab, setActiveTab] = useState('appearance');
  const [highlightedSection, setHighlightedSection] = useState<string | null>(null);

  // Preferences state
  const [language, setLanguage] = useState('pt-BR');
  const [notifications, setNotifications] = useState<NotificationPreferences>({
    notify_assessment_updates: true,
    notify_security_alerts: true,
    notify_weekly_digest: false,
    notify_new_features: true,
  });
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>({
    voice_language: 'pt-BR',
    voice_rate: 1.0,
    voice_pitch: 1.0,
    voice_volume: 1.0,
    voice_name: null,
    voice_auto_speak: false,
  });
  const [sttSettings, setSttSettings] = useState({
    stt_provider: 'web-speech-api' as STTProviderType,
    stt_api_key: null as string | null,
    stt_model: 'whisper-1',
    stt_endpoint_url: null as string | null,
  });
  const [savingLanguage, setSavingLanguage] = useState(false);
  const [savingNotifications, setSavingNotifications] = useState(false);
  const [savingVoice, setSavingVoice] = useState(false);
  const [savingSTT, setSavingSTT] = useState(false);
  const [preferencesLoading, setPreferencesLoading] = useState(true);

  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // Load preferences from profile
  useEffect(() => {
    if (!user) {
      setPreferencesLoading(false);
      return;
    }

    async function loadPreferences() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('language, notify_assessment_updates, notify_security_alerts, notify_weekly_digest, notify_new_features, voice_language, voice_rate, voice_pitch, voice_volume, voice_name, voice_auto_speak, stt_provider, stt_api_key_encrypted, stt_model, stt_endpoint_url')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error loading preferences:', error);
        } else if (data) {
          setLanguage((data as any).language || 'pt-BR');
          setNotifications({
            notify_assessment_updates: data.notify_assessment_updates ?? true,
            notify_security_alerts: data.notify_security_alerts ?? true,
            notify_weekly_digest: data.notify_weekly_digest ?? false,
            notify_new_features: data.notify_new_features ?? true,
          });
          setVoiceSettings({
            voice_language: (data as any).voice_language || 'pt-BR',
            voice_rate: Number((data as any).voice_rate) || 1.0,
            voice_pitch: Number((data as any).voice_pitch) || 1.0,
            voice_volume: Number((data as any).voice_volume) || 1.0,
            voice_name: (data as any).voice_name || null,
            voice_auto_speak: (data as any).voice_auto_speak ?? false,
          });
          setSttSettings({
            stt_provider: ((data as any).stt_provider as STTProviderType) || 'web-speech-api',
            stt_api_key: (data as any).stt_api_key_encrypted || null,
            stt_model: (data as any).stt_model || 'whisper-1',
            stt_endpoint_url: (data as any).stt_endpoint_url || null,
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

  // Handle search navigation
  const handleSearchNavigate = useCallback((tab: string, sectionId?: string) => {
    setActiveTab(tab);
    
    if (sectionId) {
      setHighlightedSection(sectionId);
      
      setTimeout(() => {
        const element = sectionRefs.current[sectionId];
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        setTimeout(() => setHighlightedSection(null), 2000);
      }, 100);
    }
  }, []);

  const setSectionRef = useCallback((id: string) => (el: HTMLDivElement | null) => {
    sectionRefs.current[id] = el;
  }, []);

  // Save language preference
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

  // Save notification preference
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

  // Save voice setting
  const handleSaveVoiceSetting = async <K extends keyof VoiceSettings>(key: K, value: VoiceSettings[K]) => {
    if (!user) return;

    const previousValue = voiceSettings[key];
    setVoiceSettings(prev => ({ ...prev, [key]: value }));
    setSavingVoice(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          [key]: value,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      updateVoiceSettingsContext({ [key]: value });

      toast.success(t('profile.voiceSettingsSaved', 'Configuração de voz salva!'));
    } catch (err: any) {
      setVoiceSettings(prev => ({ ...prev, [key]: previousValue }));
      toast.error(err.message || t('errors.saveVoiceSettings', 'Erro ao salvar configuração de voz'));
    } finally {
      setSavingVoice(false);
    }
  };

  // Test voice
  const testVoice = () => {
    const voice = voices.find(v => v.name === voiceSettings.voice_name) ||
                  voices.find(v => v.lang === voiceSettings.voice_language) ||
                  voices[0];

    const testText = voiceSettings.voice_language.startsWith('pt')
      ? 'Olá! Esta é uma demonstração das configurações de voz.'
      : voiceSettings.voice_language.startsWith('es')
      ? '¡Hola! Esta es una demostración de la configuración de voz.'
      : 'Hello! This is a demonstration of the voice settings.';

    if (isSpeaking) {
      stop();
    } else {
      speak(testText, {
        voice,
        rate: voiceSettings.voice_rate,
        pitch: voiceSettings.voice_pitch,
        volume: voiceSettings.voice_volume,
      });
    }
  };

  // Save STT setting
  const handleSaveSTTSetting = async (key: string, value: string | null) => {
    if (!user) return;

    const dbKey = key === 'stt_api_key' ? 'stt_api_key_encrypted' : key;
    setSavingSTT(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          [dbKey]: value,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id);

      if (error) throw error;

      setSttSettings(prev => ({ ...prev, [key]: value }));
      updateVoiceSettingsContext({ [key]: value } as any);

      toast.success(t('profile.sttSettingsSaved', 'Configuração de STT salva!'));
    } catch (err: any) {
      toast.error(err.message || t('errors.saveSTTSettings', 'Erro ao salvar configuração de STT'));
    } finally {
      setSavingSTT(false);
    }
  };

  // Filter voices by selected language
  const filteredVoices = voices.filter(v => v.lang.startsWith(voiceSettings.voice_language.split('-')[0]));

  const isVoiceEnabled = systemSettings.voice_enabled !== false;
  const isSttEnabled = systemSettings.stt_enabled !== false;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink asChild>
              <Link to="/" className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors">
                <Home className="h-3.5 w-3.5" />
                {t('navigation.home')}
              </Link>
            </BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator>
            <ChevronRight className="h-3.5 w-3.5" />
          </BreadcrumbSeparator>
          <BreadcrumbItem>
            <BreadcrumbPage className="flex items-center gap-1.5 font-medium">
              <Settings2 className="h-3.5 w-3.5" />
              {t('settings.myPreferences')}
            </BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <User className="h-6 w-6 text-muted-foreground" />
              {t('settings.myPreferences')}
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              {t('settings.myPreferencesDesc')}
            </p>
          </div>
          <SettingsSearch onNavigate={handleSearchNavigate} />
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 h-auto p-1 bg-muted/50">
          {Object.entries(TAB_CONFIG).map(([key, config]) => {
            const Icon = config.icon;
            return (
              <TabsTrigger 
                key={key}
                value={key} 
                className="flex flex-col items-center gap-1 py-3 data-[state=active]:bg-background"
              >
                <Icon className="h-4 w-4" />
                <span className="text-xs font-medium">{config.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {/* ========== APPEARANCE TAB ========== */}
        <TabsContent value="appearance" className="space-y-6">
          <StaggerContainer className="space-y-6">
            {/* Tab Header */}
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Palette className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('profile.appearance')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.appearanceDescription')}
                  </p>
                </div>
              </div>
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
                    ref={setSectionRef('theme')}
                    initial={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.005, y: -2, transition: { duration: 0.2 } }}
                  >
                    <Card className={cn(
                      "transition-all duration-300",
                      highlightedSection === 'theme' && "ring-2 ring-primary ring-offset-2"
                    )}>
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
                            aria-label="Modo claro"
                            className="data-[state=on]:bg-background data-[state=on]:shadow-sm px-4 py-2 gap-2"
                          >
                            <Sun className="h-4 w-4" />
                            <span className="hidden sm:inline">{t('profile.lightMode')}</span>
                          </ToggleGroupItem>
                          <ToggleGroupItem
                            value="dark"
                            aria-label="Modo escuro"
                            className="data-[state=on]:bg-background data-[state=on]:shadow-sm px-4 py-2 gap-2"
                          >
                            <Moon className="h-4 w-4" />
                            <span className="hidden sm:inline">{t('profile.darkMode')}</span>
                          </ToggleGroupItem>
                          <ToggleGroupItem
                            value="system"
                            aria-label="Seguir sistema"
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
                    ref={setSectionRef('language')}
                    initial={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.005, y: -2, transition: { duration: 0.2 } }}
                  >
                    <Card className={cn(
                      "transition-all duration-300",
                      highlightedSection === 'language' && "ring-2 ring-primary ring-offset-2"
                    )}>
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
                            <SelectValue placeholder="Selecionar idioma" />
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
        </TabsContent>

        {/* ========== VOICE TAB ========== */}
        <TabsContent value="voice" className="space-y-6">
          <StaggerContainer className="space-y-6">
            {/* Tab Header */}
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Volume2 className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('profile.voiceSettings')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.voiceSettingsDescription')}
                  </p>
                </div>
              </div>
            </StaggerItem>

            {preferencesLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <>
                {/* Voice Output Settings */}
                <StaggerItem>
                  <motion.div
                    ref={setSectionRef('voice-output')}
                    initial={{ opacity: 1, scale: 1 }}
                    whileHover={{ scale: 1.005, y: -2, transition: { duration: 0.2 } }}
                  >
                    <Card className={cn(
                      "transition-all duration-300 relative",
                      highlightedSection === 'voice-output' && "ring-2 ring-primary ring-offset-2",
                      !isVoiceEnabled && "opacity-60"
                    )}>
                      {!isVoiceEnabled && <DisabledByAdmin />}
                      <CardHeader>
                        <CardTitle className="text-base flex items-center gap-2">
                          <Volume2 className="h-4 w-4" />
                          {t('profile.voiceOutput')}
                          {!isVoiceEnabled && <DisabledByAdmin variant="badge" />}
                        </CardTitle>
                        <CardDescription>
                          {t('profile.voiceOutputDescription')}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        {/* Voice Language */}
                        <div className="flex items-center justify-between">
                          <div className="space-y-0.5">
                            <Label>{t('profile.voiceLanguage')}</Label>
                            <p className="text-sm text-muted-foreground">
                              {t('profile.voiceLanguageDescription')}
                            </p>
                          </div>
                          <Select
                            value={voiceSettings.voice_language}
                            onValueChange={(v) => handleSaveVoiceSetting('voice_language', v)}
                            disabled={savingVoice || !isVoiceEnabled}
                          >
                            <SelectTrigger className="w-[200px]">
                              <SelectValue />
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
                        </div>

                        {/* Voice Selection */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="space-y-0.5">
                              <Label>{t('profile.preferredVoice')}</Label>
                              <p className="text-sm text-muted-foreground">
                                {t('profile.preferredVoiceDescription')}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <Select
                                value={voiceSettings.voice_name || 'auto'}
                                onValueChange={(v) => handleSaveVoiceSetting('voice_name', v === 'auto' ? null : v)}
                                disabled={savingVoice || !isVoiceEnabled}
                              >
                                <SelectTrigger className="w-[200px]">
                                  <SelectValue placeholder={t('profile.selectVoice')} />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="auto">
                                    {t('profile.autoSelectVoice')}
                                  </SelectItem>
                                  {filteredVoices.length > 0 ? (
                                    filteredVoices.map((voice) => (
                                      <SelectItem key={voice.name} value={voice.name}>
                                        {voice.name} ({voice.lang})
                                      </SelectItem>
                                    ))
                                  ) : (
                                    voices.slice(0, 10).map((voice) => (
                                      <SelectItem key={voice.name} value={voice.name}>
                                        {voice.name} ({voice.lang})
                                      </SelectItem>
                                    ))
                                  )}
                                </SelectContent>
                              </Select>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={testVoice}
                                disabled={!isVoiceEnabled}
                                className={isSpeaking ? 'text-primary' : ''}
                              >
                                <Play className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>

                        {/* Speech Rate */}
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <Label>{t('profile.speechRate')}</Label>
                            <span className="text-sm font-medium w-12 text-right">{voiceSettings.voice_rate.toFixed(1)}x</span>
                          </div>
                          <Slider
                            value={[voiceSettings.voice_rate]}
                            min={0.5}
                            max={2}
                            step={0.1}
                            onValueCommit={(value) => handleSaveVoiceSetting('voice_rate', value[0])}
                            onValueChange={(value) => setVoiceSettings(prev => ({ ...prev, voice_rate: value[0] }))}
                            disabled={savingVoice || !isVoiceEnabled}
                            className="w-full"
                          />
                        </div>

                        {/* Auto-speak */}
                        <div className="flex items-center justify-between pt-2 border-t">
                          <div className="space-y-0.5">
                            <Label htmlFor="voice_auto_speak">{t('profile.autoSpeak')}</Label>
                            <p className="text-sm text-muted-foreground">
                              {t('profile.autoSpeakDescription')}
                            </p>
                          </div>
                          <Switch
                            id="voice_auto_speak"
                            checked={voiceSettings.voice_auto_speak}
                            onCheckedChange={(checked) => handleSaveVoiceSetting('voice_auto_speak', checked)}
                            disabled={savingVoice || !isVoiceEnabled}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                </StaggerItem>

                {/* STT Configuration */}
                <StaggerItem>
                  <div ref={setSectionRef('stt-config')} className="relative">
                    {!isSttEnabled && <DisabledByAdmin />}
                    <div className={cn(!isSttEnabled && "opacity-60 pointer-events-none")}>
                      <STTConfigurationCard
                        settings={sttSettings}
                        onSave={handleSaveSTTSetting}
                        isSaving={savingSTT}
                      />
                    </div>
                  </div>
                </StaggerItem>

                {/* Voice Profile */}
                <StaggerItem>
                  <div ref={setSectionRef('voice-profile')}>
                    <VoiceProfileCard language={voiceSettings.voice_language} />
                  </div>
                </StaggerItem>
              </>
            )}
          </StaggerContainer>
        </TabsContent>

        {/* ========== NOTIFICATIONS TAB ========== */}
        <TabsContent value="notifications" className="space-y-6">
          <StaggerContainer className="space-y-6">
            {/* Tab Header */}
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('profile.notificationPreferences')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('profile.notificationDescription')}
                  </p>
                </div>
              </div>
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
        </TabsContent>

        {/* ========== ASSESSMENT TAB ========== */}
        <TabsContent value="assessment" className="space-y-6">
          <StaggerContainer className="space-y-6">
            {/* Tab Header */}
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-amber-500/5 to-transparent rounded-lg border border-amber-500/10">
                <div className="h-10 w-10 rounded-lg bg-amber-500/10 flex items-center justify-center">
                  <ClipboardList className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('settings.myAssessment')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.myAssessmentDesc')}
                  </p>
                </div>
              </div>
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
        </TabsContent>

        {/* ========== DOMAINS TAB ========== */}
        <TabsContent value="domains" className="space-y-6">
          <StaggerContainer className="space-y-6">
            {/* Tab Header */}
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-cyan-500/5 to-transparent rounded-lg border border-cyan-500/10">
                <div className="h-10 w-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                  <Folder className="h-5 w-5 text-cyan-600" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('settings.customDomains.title', 'Domínios Customizados')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('settings.customDomains.description', 'Crie domínios personalizados para organizar métricas, dados e dashboards')}
                  </p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <CustomDomainsPanel />
            </StaggerItem>
          </StaggerContainer>
        </TabsContent>

        {/* ========== METRICS TAB ========== */}
        <TabsContent value="metrics" className="space-y-6">
          <StaggerContainer className="space-y-6">
            {/* Tab Header */}
            <StaggerItem>
              <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-violet-500/5 to-transparent rounded-lg border border-violet-500/10">
                <div className="h-10 w-10 rounded-lg bg-violet-500/10 flex items-center justify-center">
                  <Calculator className="h-5 w-5 text-violet-600" />
                </div>
                <div>
                  <h2 className="font-semibold">{t('customMetrics.title')}</h2>
                  <p className="text-sm text-muted-foreground">
                    {t('customMetrics.description')}
                  </p>
                </div>
              </div>
            </StaggerItem>

            <StaggerItem>
              <CustomMetricsPanel />
            </StaggerItem>
          </StaggerContainer>
        </TabsContent>
      </Tabs>
    </div>
  );
}
