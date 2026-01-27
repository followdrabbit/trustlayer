import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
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
import { Volume2, Play } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { StaggerContainer, StaggerItem } from '@/components/settings/AnimatedTabContent';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

const LANGUAGES = [
  { code: 'pt-BR', name: 'Português (Brasil)', flag: '🇧🇷' },
  { code: 'en-US', name: 'English (US)', flag: '🇺🇸' },
  { code: 'es-ES', name: 'Español (España)', flag: '🇪🇸' },
] as const;

interface VoiceSettings {
  voice_language: string;
  voice_rate: number;
  voice_pitch: number;
  voice_volume: number;
  voice_name: string | null;
  voice_auto_speak: boolean;
}

export default function SettingsVoice() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { settings: systemSettings } = useSystemSettings();
  const { voices, speak, stop, isSpeaking } = useSyncedSpeechSynthesis();
  const { updateSettings: updateVoiceSettingsContext } = useVoiceSettings();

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
  const [savingVoice, setSavingVoice] = useState(false);
  const [savingSTT, setSavingSTT] = useState(false);
  const [preferencesLoading, setPreferencesLoading] = useState(true);

  const isVoiceEnabled = systemSettings.voice_enabled !== false;
  const isSttEnabled = systemSettings.stt_enabled !== false;

  useEffect(() => {
    if (!user) {
      setPreferencesLoading(false);
      return;
    }

    async function loadPreferences() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('voice_language, voice_rate, voice_pitch, voice_volume, voice_name, voice_auto_speak, stt_provider, stt_api_key_encrypted, stt_model, stt_endpoint_url')
          .eq('user_id', user.id)
          .single();

        if (error) {
          console.error('Error loading preferences:', error);
        } else if (data) {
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

  const filteredVoices = voices.filter(v => v.lang.startsWith(voiceSettings.voice_language.split('-')[0]));

  return (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <AdminPageHeader
          icon={Volume2}
          title={t('profile.voiceSettings', 'Configurações de Voz')}
          description={t('profile.voiceSettingsDescription', 'Configure síntese e reconhecimento de voz')}
          iconClassName="text-blue-600 bg-blue-500/10 dark:text-blue-400"
        />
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
              initial={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.005, y: -2, transition: { duration: 0.2 } }}
            >
              <Card className={cn(
                "transition-all duration-300 relative",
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
            <div className="relative">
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
            <VoiceProfileCard language={voiceSettings.voice_language} />
          </StaggerItem>
        </>
      )}
    </StaggerContainer>
  );
}
