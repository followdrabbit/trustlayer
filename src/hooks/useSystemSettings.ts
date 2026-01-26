import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface SystemSettings {
  app_name: string;
  app_logo_url: string;
  maintenance_mode: boolean;
  allow_signup: boolean;
  require_email_verification: boolean;
  ai_enabled: boolean;
  siem_enabled: boolean;
  voice_enabled: boolean;
  stt_enabled: boolean;
  // Export controls
  export_xlsx_enabled: boolean;
  export_html_enabled: boolean;
  export_pdf_enabled: boolean;
  // Dashboard access
  dashboard_executive_enabled: boolean;
  dashboard_grc_enabled: boolean;
  dashboard_specialist_enabled: boolean;
  // Framework controls
  custom_frameworks_enabled: boolean;
  framework_limit: number;
  // Assessment controls
  custom_questions_enabled: boolean;
  max_assessments_per_user: number;
  // Security Domain controls
  domain_ai_security_enabled: boolean;
  domain_cloud_security_enabled: boolean;
  domain_devsecops_enabled: boolean;
}

const defaultSettings: SystemSettings = {
  app_name: 'TrustLayer',
  app_logo_url: '',
  maintenance_mode: false,
  allow_signup: true,
  require_email_verification: false,
  ai_enabled: true,
  siem_enabled: true,
  voice_enabled: true,
  stt_enabled: true,
  // Export controls
  export_xlsx_enabled: true,
  export_html_enabled: true,
  export_pdf_enabled: true,
  // Dashboard access
  dashboard_executive_enabled: true,
  dashboard_grc_enabled: true,
  dashboard_specialist_enabled: true,
  // Framework controls
  custom_frameworks_enabled: true,
  framework_limit: 0, // 0 = unlimited
  // Assessment controls
  custom_questions_enabled: true,
  max_assessments_per_user: 0, // 0 = unlimited
  // Security Domain controls
  domain_ai_security_enabled: true,
  domain_cloud_security_enabled: true,
  domain_devsecops_enabled: true,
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
