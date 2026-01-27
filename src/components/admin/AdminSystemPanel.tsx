import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Globe, 
  Mail,
  Save,
  Loader2,
  RefreshCw,
  Database,
  AlertTriangle,
  Volume2,
  Mic,
  Bot,
  Server,
  ToggleLeft,
  Download,
  FileSpreadsheet,
  FileText,
  FilePlus,
  LayoutDashboard,
  Users,
  Shield,
  Gauge,
  Layers,
  ClipboardList,
  Webhook,
  Plus,
  Trash2,
  ExternalLink,
  Upload,
  Image,
  X
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SystemSettings {
  app_name: string;
  app_logo_url: string;
  app_description: string;
  default_language: string;
  maintenance_mode: boolean;
  allow_signup: boolean;
  require_email_verification: boolean;
  max_login_attempts: number;
  session_timeout_hours: number;
  smtp_enabled: boolean;
  smtp_host: string;
  smtp_port: string;
  smtp_from_email: string;
  // Feature toggles
  voice_enabled: boolean;
  stt_enabled: boolean;
  ai_enabled: boolean;
  siem_enabled: boolean;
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
  app_description: 'Plataforma de Governança de Segurança',
  default_language: 'pt-BR',
  maintenance_mode: false,
  allow_signup: true,
  require_email_verification: false,
  max_login_attempts: 5,
  session_timeout_hours: 24,
  smtp_enabled: false,
  smtp_host: '',
  smtp_port: '587',
  smtp_from_email: '',
  // Feature toggles
  voice_enabled: true,
  stt_enabled: true,
  ai_enabled: true,
  siem_enabled: true,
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
  framework_limit: 0,
  // Assessment controls
  custom_questions_enabled: true,
  max_assessments_per_user: 0,
  // Security Domain controls
  domain_ai_security_enabled: true,
  domain_cloud_security_enabled: true,
  domain_devsecops_enabled: true,
};

// Validation constants
const APP_NAME_MIN_LENGTH = 3;
const APP_NAME_MAX_LENGTH = 50;

export function AdminSystemPanel() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<SystemSettings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSettings();
  }, []);

  // Validation function for app name
  const validateAppName = (name: string): string | null => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      return t('admin.branding.validation.required');
    }
    if (trimmedName.length < APP_NAME_MIN_LENGTH) {
      return t('admin.branding.validation.minLength', { count: APP_NAME_MIN_LENGTH });
    }
    if (trimmedName.length > APP_NAME_MAX_LENGTH) {
      return t('admin.branding.validation.maxLength', { count: APP_NAME_MAX_LENGTH });
    }
    return null;
  };

  // Check if form has validation errors
  const hasValidationErrors = (): boolean => {
    const appNameError = validateAppName(settings.app_name);
    if (appNameError) {
      setValidationErrors(prev => ({ ...prev, app_name: appNameError }));
      return true;
    }
    return false;
  };

  const loadSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('system_settings')
        .select('setting_key, setting_value')
        .in('setting_key', Object.keys(defaultSettings));

      if (error) throw error;

      if (data && data.length > 0) {
        const loadedSettings = { ...defaultSettings };
        data.forEach(row => {
          if (row.setting_key in loadedSettings) {
            (loadedSettings as any)[row.setting_key] = row.setting_value;
          }
        });
        setSettings(loadedSettings);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // Validate before saving
    if (hasValidationErrors()) {
      toast.error(t('admin.branding.validation.fixErrors'));
      return;
    }

    setSaving(true);
    try {
      // Trim app_name before saving
      const settingsToSave = {
        ...settings,
        app_name: settings.app_name.trim(),
      };

      // Upsert each setting
      const upsertPromises = Object.entries(settingsToSave).map(([key, value]) =>
        supabase
          .from('system_settings')
          .upsert({
            setting_key: key,
            setting_value: value,
            category: getCategoryForKey(key),
          }, { onConflict: 'setting_key' })
      );

      await Promise.all(upsertPromises);
      setSettings(settingsToSave);
      toast.success(t('admin.systemPanel.saveSuccess'));
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error(t('admin.systemPanel.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const getCategoryForKey = (key: string): string => {
    if (key.startsWith('smtp')) return 'email';
    if (key.includes('language')) return 'localization';
    if (key.includes('login') || key.includes('session') || key.includes('signup') || key.includes('verification')) return 'security';
    return 'general';
  };

  const updateSetting = <K extends keyof SystemSettings>(key: K, value: SystemSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    
    // Clear validation error when user starts typing
    if (key === 'app_name' && validationErrors.app_name) {
      const error = validateAppName(value as string);
      setValidationErrors(prev => ({ ...prev, app_name: error || '' }));
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error(t('admin.branding.invalidImage'));
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error(t('admin.branding.imageTooLarge'));
      return;
    }

    setUploadingLogo(true);
    try {
      // Generate unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `logo-${Date.now()}.${fileExt}`;

      // Upload to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('branding')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('branding')
        .getPublicUrl(fileName);

      // Update setting
      updateSetting('app_logo_url', publicUrl);
      toast.success(t('admin.branding.logoSuccess'));
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error(t('admin.branding.logoError'));
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleRemoveLogo = async () => {
    if (!settings.app_logo_url) return;

    try {
      // Extract filename from URL
      const urlParts = settings.app_logo_url.split('/');
      const fileName = urlParts[urlParts.length - 1];

      // Delete from storage
      await supabase.storage
        .from('branding')
        .remove([fileName]);

      // Clear setting
      updateSetting('app_logo_url', '');
      toast.success(t('admin.branding.logoRemoved'));
    } catch (error) {
      console.error('Error removing logo:', error);
      toast.error(t('admin.branding.logoRemoveError'));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* General Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            {t('admin.systemPanel.generalSettings')}
          </CardTitle>
          <CardDescription>
            {t('admin.systemPanel.generalSettingsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Branding Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Image className="h-4 w-4 text-muted-foreground" />
              <Label className="text-base font-medium">{t('admin.branding.title')}</Label>
            </div>
            
            <div className="grid gap-4 lg:grid-cols-3">
              {/* Form Fields */}
              <div className="lg:col-span-2 space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="app_name">
                      {t('admin.branding.appName')} <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="app_name"
                      value={settings.app_name}
                      onChange={(e) => updateSetting('app_name', e.target.value)}
                      placeholder={t('admin.branding.appNamePlaceholder')}
                      maxLength={APP_NAME_MAX_LENGTH}
                      className={validationErrors.app_name ? 'border-destructive focus-visible:ring-destructive' : ''}
                    />
                    <div className="flex items-center justify-between">
                      {validationErrors.app_name ? (
                        <p className="text-xs text-destructive">{validationErrors.app_name}</p>
                      ) : (
                        <p className="text-xs text-muted-foreground">
                          {t('admin.branding.minChars', { count: APP_NAME_MIN_LENGTH })}
                        </p>
                      )}
                      <span className="text-xs text-muted-foreground">
                        {settings.app_name.length}/{APP_NAME_MAX_LENGTH}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Label>{t('admin.branding.appLogo')}</Label>
                    <div className="flex items-center gap-3">
                      {settings.app_logo_url ? (
                        <div className="relative group">
                          <img 
                            src={settings.app_logo_url} 
                            alt="App Logo" 
                            className="h-12 w-12 object-contain rounded-lg border bg-background p-1"
                          />
                          <button
                            onClick={handleRemoveLogo}
                            className="absolute -top-2 -right-2 h-5 w-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                            title={t('admin.branding.removeLogo')}
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="h-12 w-12 rounded-lg border border-dashed bg-muted/50 flex items-center justify-center">
                          <Image className="h-5 w-5 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1">
                        <label className="cursor-pointer">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoUpload}
                            className="hidden"
                            disabled={uploadingLogo}
                          />
                          <div className="flex items-center gap-2 px-3 py-2 text-sm border rounded-md hover:bg-accent transition-colors">
                            {uploadingLogo ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>{t('admin.branding.uploading')}</span>
                              </>
                            ) : (
                              <>
                                <Upload className="h-4 w-4" />
                                <span>{t('admin.branding.uploadLogo')}</span>
                              </>
                            )}
                          </div>
                        </label>
                        <p className="text-xs text-muted-foreground mt-1">
                          {t('admin.branding.logoHint')}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Live Preview */}
              <div className="space-y-3">
                <Label className="text-sm text-muted-foreground">{t('admin.branding.preview')}</Label>
                <div className="rounded-lg border bg-muted/30 p-4 space-y-4">
                  {/* Sidebar Preview */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{t('admin.branding.previewSidebar')}</span>
                    <div className="flex items-center gap-2 p-2 rounded-md bg-background border">
                      {settings.app_logo_url ? (
                        <img 
                          src={settings.app_logo_url} 
                          alt="Preview" 
                          className="h-5 w-5 object-contain"
                        />
                      ) : (
                        <Shield className="h-5 w-5 text-primary" />
                      )}
                      <span className="text-sm font-semibold truncate">
                        {settings.app_name || 'TrustLayer'}
                      </span>
                    </div>
                  </div>

                  {/* Login Preview */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{t('admin.branding.previewLogin')}</span>
                    <div className="flex flex-col items-center gap-2 p-3 rounded-md bg-background border">
                      <div className="p-2 rounded-full bg-primary/10">
                        {settings.app_logo_url ? (
                          <img 
                            src={settings.app_logo_url} 
                            alt="Preview" 
                            className="h-8 w-8 object-contain"
                          />
                        ) : (
                          <Shield className="h-8 w-8 text-primary" />
                        )}
                      </div>
                      <span className="text-xs font-medium text-center">
                        {settings.app_name || 'TrustLayer'}
                      </span>
                    </div>
                  </div>

                  {/* Header Preview */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{t('admin.branding.previewHeader')}</span>
                    <div className="flex items-center gap-1.5 p-2 rounded-md bg-background border">
                      {settings.app_logo_url ? (
                        <img 
                          src={settings.app_logo_url} 
                          alt="Preview" 
                          className="h-4 w-4 object-contain"
                        />
                      ) : (
                        <Shield className="h-4 w-4 text-primary" />
                      )}
                      <span className="text-xs font-medium truncate">
                        {settings.app_name || 'TrustLayer'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="default_language">{t('admin.systemPanel.defaultLanguage')}</Label>
              <Select 
                value={settings.default_language} 
                onValueChange={(value) => updateSetting('default_language', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pt-BR">Português (Brasil)</SelectItem>
                  <SelectItem value="en-US">English (US)</SelectItem>
                  <SelectItem value="es-ES">Español</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="app_description">{t('admin.systemPanel.description')}</Label>
              <Textarea
                id="app_description"
                value={settings.app_description}
                onChange={(e) => updateSetting('app_description', e.target.value)}
                rows={2}
              />
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t('admin.systemPanel.maintenanceMode')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.maintenanceModeDesc')}
              </p>
            </div>
            <Switch
              checked={settings.maintenance_mode}
              onCheckedChange={(checked) => updateSetting('maintenance_mode', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            {t('admin.systemPanel.securityAuth')}
          </CardTitle>
          <CardDescription>
            {t('admin.systemPanel.securityAuthDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t('admin.systemPanel.allowSignup')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.allowSignupDesc')}
              </p>
            </div>
            <Switch
              checked={settings.allow_signup}
              onCheckedChange={(checked) => updateSetting('allow_signup', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>{t('admin.systemPanel.emailVerification')}</Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.emailVerificationDesc')}
              </p>
            </div>
            <Switch
              checked={settings.require_email_verification}
              onCheckedChange={(checked) => updateSetting('require_email_verification', checked)}
            />
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="max_login_attempts">{t('admin.systemPanel.maxLoginAttempts')}</Label>
              <Input
                id="max_login_attempts"
                type="number"
                min={1}
                max={10}
                value={settings.max_login_attempts}
                onChange={(e) => updateSetting('max_login_attempts', parseInt(e.target.value))}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="session_timeout">{t('admin.systemPanel.sessionTimeout')}</Label>
              <Input
                id="session_timeout"
                type="number"
                min={1}
                max={168}
                value={settings.session_timeout_hours}
                onChange={(e) => updateSetting('session_timeout_hours', parseInt(e.target.value))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Feature Toggles */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ToggleLeft className="h-5 w-5" />
            {t('admin.systemPanel.systemFeatures')}
          </CardTitle>
          <CardDescription>
            {t('admin.systemPanel.systemFeaturesDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Bot className="h-4 w-4" />
                {t('admin.systemPanel.aiAssistant')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.aiAssistantDesc')}
              </p>
            </div>
            <Switch
              checked={settings.ai_enabled}
              onCheckedChange={(checked) => updateSetting('ai_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Volume2 className="h-4 w-4" />
                {t('admin.systemPanel.voiceTTS')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.voiceTTSDesc')}
              </p>
            </div>
            <Switch
              checked={settings.voice_enabled}
              onCheckedChange={(checked) => updateSetting('voice_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Mic className="h-4 w-4" />
                {t('admin.systemPanel.voiceSTT')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.voiceSTTDesc')}
              </p>
            </div>
            <Switch
              checked={settings.stt_enabled}
              onCheckedChange={(checked) => updateSetting('stt_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Server className="h-4 w-4" />
                {t('admin.systemPanel.siemIntegration')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.siemIntegrationDesc')}
              </p>
            </div>
            <Switch
              checked={settings.siem_enabled}
              onCheckedChange={(checked) => updateSetting('siem_enabled', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Export Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            {t('admin.systemPanel.exportControls')}
          </CardTitle>
          <CardDescription>
            {t('admin.systemPanel.exportControlsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4" />
                {t('admin.systemPanel.exportXLSX')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.exportXLSXDesc')}
              </p>
            </div>
            <Switch
              checked={settings.export_xlsx_enabled}
              onCheckedChange={(checked) => updateSetting('export_xlsx_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {t('admin.systemPanel.exportHTML')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.exportHTMLDesc')}
              </p>
            </div>
            <Switch
              checked={settings.export_html_enabled}
              onCheckedChange={(checked) => updateSetting('export_html_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <FilePlus className="h-4 w-4" />
                {t('admin.systemPanel.exportPDF')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.exportPDFDesc')}
              </p>
            </div>
            <Switch
              checked={settings.export_pdf_enabled}
              onCheckedChange={(checked) => updateSetting('export_pdf_enabled', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Dashboard Access */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LayoutDashboard className="h-5 w-5" />
            {t('admin.systemPanel.dashboardAccess')}
          </CardTitle>
          <CardDescription>
            {t('admin.systemPanel.dashboardAccessDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                {t('admin.systemPanel.dashboardExecutive')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.dashboardExecutiveDesc')}
              </p>
            </div>
            <Switch
              checked={settings.dashboard_executive_enabled}
              onCheckedChange={(checked) => updateSetting('dashboard_executive_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Shield className="h-4 w-4" />
                {t('admin.systemPanel.dashboardGRC')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.dashboardGRCDesc')}
              </p>
            </div>
            <Switch
              checked={settings.dashboard_grc_enabled}
              onCheckedChange={(checked) => updateSetting('dashboard_grc_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Gauge className="h-4 w-4" />
                {t('admin.systemPanel.dashboardSpecialist')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.dashboardSpecialistDesc')}
              </p>
            </div>
            <Switch
              checked={settings.dashboard_specialist_enabled}
              onCheckedChange={(checked) => updateSetting('dashboard_specialist_enabled', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Security Domain Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {t('admin.systemPanel.securityDomains')}
          </CardTitle>
          <CardDescription>
            {t('admin.systemPanel.securityDomainsDesc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-[hsl(var(--chart-5))]" />
                {t('admin.systemPanel.domainAISecurity')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.domainAISecurityDesc')}
              </p>
            </div>
            <Switch
              checked={settings.domain_ai_security_enabled}
              onCheckedChange={(checked) => updateSetting('domain_ai_security_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Server className="h-4 w-4 text-[hsl(var(--chart-1))]" />
                {t('admin.systemPanel.domainCloudSecurity')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.domainCloudSecurityDesc')}
              </p>
            </div>
            <Switch
              checked={settings.domain_cloud_security_enabled}
              onCheckedChange={(checked) => updateSetting('domain_cloud_security_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-success" />
                {t('admin.systemPanel.domainDevSecOps')}
              </Label>
              <p className="text-sm text-muted-foreground">
                {t('admin.systemPanel.domainDevSecOpsDesc')}
              </p>
            </div>
            <Switch
              checked={settings.domain_devsecops_enabled}
              onCheckedChange={(checked) => updateSetting('domain_devsecops_enabled', checked)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Framework & Assessment Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="h-5 w-5" />
            Controles de Frameworks e Avaliações
          </CardTitle>
          <CardDescription>
            Configure limites e permissões para frameworks e avaliações
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <Layers className="h-4 w-4" />
                Frameworks Personalizados
              </Label>
              <p className="text-sm text-muted-foreground">
                Permitir que usuários criem frameworks personalizados
              </p>
            </div>
            <Switch
              checked={settings.custom_frameworks_enabled}
              onCheckedChange={(checked) => updateSetting('custom_frameworks_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                Perguntas Personalizadas
              </Label>
              <p className="text-sm text-muted-foreground">
                Permitir que usuários criem perguntas personalizadas
              </p>
            </div>
            <Switch
              checked={settings.custom_questions_enabled}
              onCheckedChange={(checked) => updateSetting('custom_questions_enabled', checked)}
            />
          </div>

          <Separator />

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="framework_limit">Limite de Frameworks por Usuário</Label>
              <Input
                id="framework_limit"
                type="number"
                min={0}
                value={settings.framework_limit}
                onChange={(e) => updateSetting('framework_limit', parseInt(e.target.value) || 0)}
                placeholder="0 = ilimitado"
              />
              <p className="text-xs text-muted-foreground">0 = sem limite</p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="max_assessments">Máximo de Avaliações por Usuário</Label>
              <Input
                id="max_assessments"
                type="number"
                min={0}
                value={settings.max_assessments_per_user}
                onChange={(e) => updateSetting('max_assessments_per_user', parseInt(e.target.value) || 0)}
                placeholder="0 = ilimitado"
              />
              <p className="text-xs text-muted-foreground">0 = sem limite</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Email Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mail className="h-5 w-5" />
            Configurações de Email
          </CardTitle>
          <CardDescription>
            Configurações do servidor SMTP para envio de emails
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>SMTP Habilitado</Label>
              <p className="text-sm text-muted-foreground">
                Habilitar envio de emails personalizados
              </p>
            </div>
            <Switch
              checked={settings.smtp_enabled}
              onCheckedChange={(checked) => updateSetting('smtp_enabled', checked)}
            />
          </div>

          {settings.smtp_enabled && (
            <>
              <Separator />
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="smtp_host">Servidor SMTP</Label>
                  <Input
                    id="smtp_host"
                    value={settings.smtp_host}
                    onChange={(e) => updateSetting('smtp_host', e.target.value)}
                    placeholder="smtp.exemplo.com"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="smtp_port">Porta</Label>
                  <Input
                    id="smtp_port"
                    value={settings.smtp_port}
                    onChange={(e) => updateSetting('smtp_port', e.target.value)}
                    placeholder="587"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="smtp_from_email">Email de Origem</Label>
                <Input
                  id="smtp_from_email"
                  type="email"
                  value={settings.smtp_from_email}
                  onChange={(e) => updateSetting('smtp_from_email', e.target.value)}
                  placeholder="noreply@exemplo.com"
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Webhooks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Webhook className="h-5 w-5" />
            Webhooks
          </CardTitle>
          <CardDescription>
            Configure webhooks para receber notificações de eventos do sistema
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Webhook className="h-5 w-5" />
              </div>
              <div>
                <h4 className="font-medium">Webhooks de Eventos</h4>
                <p className="text-sm text-muted-foreground">Notificações via webhook para eventos do sistema</p>
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Adicionar
            </Button>
          </div>
          <p className="text-sm text-muted-foreground text-center py-2">
            Nenhum webhook configurado
          </p>
        </CardContent>
      </Card>

      {/* Database Tools */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Database className="h-5 w-5" />
            Ferramentas de Banco de Dados
          </CardTitle>
          <CardDescription>
            Ferramentas de manutenção e inicialização
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button variant="outline">
              <RefreshCw className="h-4 w-4 mr-2" />
              Reinicializar Dados de Referência
            </Button>
            <Button variant="outline">
              <Database className="h-4 w-4 mr-2" />
              Criar Usuário Demo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? (
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Save className="h-4 w-4 mr-2" />
          )}
          {t('common.saveChanges')}
        </Button>
      </div>
    </div>
  );
}
