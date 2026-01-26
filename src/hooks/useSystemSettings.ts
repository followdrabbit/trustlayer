import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SystemSettings {
  app_name: string;
  maintenance_mode: boolean;
  allow_signup: boolean;
  require_email_verification: boolean;
  ai_enabled: boolean;
  siem_enabled: boolean;
  voice_enabled: boolean;
  stt_enabled: boolean;
}

const defaultSettings: SystemSettings = {
  app_name: 'TrustLayer',
  maintenance_mode: false,
  allow_signup: true,
  require_email_verification: false,
  ai_enabled: true,
  siem_enabled: true,
  voice_enabled: true,
  stt_enabled: true,
};

export function useSystemSettings() {
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('system_settings')
        .select('setting_key, setting_value');

      if (error) {
        console.error('Error loading system settings:', error);
        setLoading(false);
        return;
      }

      if (data && data.length > 0) {
        const loadedSettings = { ...defaultSettings };
        data.forEach(row => {
          if (row.setting_key in loadedSettings) {
            (loadedSettings as any)[row.setting_key] = row.setting_value;
          }
        });
        setSettings(loadedSettings);
      }
    } catch (err) {
      console.error('Error in loadSettings:', err);
    } finally {
      setLoading(false);
    }
  };

  const isFeatureEnabled = (feature: keyof SystemSettings): boolean => {
    return settings[feature] as boolean;
  };

  return {
    settings,
    loading,
    isFeatureEnabled,
    refetch: loadSettings,
  };
}
