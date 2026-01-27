import { useEffect, useState, useCallback, useRef } from 'react';
import { useTheme } from 'next-themes';
import { supabase } from '@/integrations/supabase/client';
import { 
  predefinedThemes, 
  applyTheme, 
  resetTheme,
  ThemeDefinition 
} from '@/lib/themes';

const DEFAULT_THEME_ID = 'corporate-blue';
const THEME_STORAGE_KEY = 'trustlayer-color-theme';

export function useColorTheme() {
  const { resolvedTheme, theme: currentMode } = useTheme();
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    // Initialize from localStorage for faster initial load
    if (typeof window !== 'undefined') {
      return localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_THEME_ID;
    }
    return DEFAULT_THEME_ID;
  });
  const [customThemes, setCustomThemes] = useState<ThemeDefinition[]>([]);
  const [loading, setLoading] = useState(true);
  const hasInitialized = useRef(false);
  const lastAppliedRef = useRef<{ themeId: string; mode: string } | null>(null);

  // Load theme from system settings on mount
  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      loadSystemTheme();
    }
  }, []);

  // Apply theme when active theme or mode changes
  useEffect(() => {
    if (!activeThemeId || !resolvedTheme) return;
    
    const mode = resolvedTheme === 'dark' ? 'dark' : 'light';
    
    // Prevent re-applying the same theme
    if (
      lastAppliedRef.current?.themeId === activeThemeId &&
      lastAppliedRef.current?.mode === mode
    ) {
      return;
    }

    const allThemes = [...predefinedThemes, ...customThemes];
    const theme = allThemes.find(t => t.id === activeThemeId);
    
    if (theme) {
      applyTheme(theme, mode);
      lastAppliedRef.current = { themeId: activeThemeId, mode };
    }
  }, [activeThemeId, resolvedTheme, customThemes]);

  const loadSystemTheme = async () => {
    try {
      // Then load from database
      const { data, error } = await supabase
        .from('system_settings')
        .select('setting_value')
        .eq('setting_key', 'active_theme_id')
        .single();

      if (!error && data?.setting_value) {
        const themeId = data.setting_value as string;
        setActiveThemeId(themeId);
        localStorage.setItem(THEME_STORAGE_KEY, themeId);
      }

      // Load custom themes
      const { data: customData, error: customError } = await supabase
        .from('system_settings')
        .select('setting_value')
        .eq('setting_key', 'custom_themes')
        .single();

      if (!customError && customData?.setting_value) {
        try {
          const themes = JSON.parse(customData.setting_value as string);
          if (Array.isArray(themes)) {
            setCustomThemes(themes);
          }
        } catch (e) {
          console.error('Failed to parse custom themes:', e);
        }
      }
    } catch (err) {
      console.error('Error loading theme:', err);
    } finally {
      setLoading(false);
    }
  };

  const setTheme = useCallback(async (themeId: string) => {
    const allThemes = [...predefinedThemes, ...customThemes];
    const theme = allThemes.find(t => t.id === themeId);
    
    if (!theme) {
      console.error(`Theme not found: ${themeId}`);
      return false;
    }

    setActiveThemeId(themeId);
    localStorage.setItem(THEME_STORAGE_KEY, themeId);
    
    // Force re-apply by clearing the last applied ref
    lastAppliedRef.current = null;

    // Save to database
    try {
      const { error } = await supabase
        .from('system_settings')
        .upsert(
          { setting_key: 'active_theme_id', setting_value: themeId },
          { onConflict: 'setting_key' }
        );

      if (error) {
        console.error('Error saving theme:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Error saving theme:', err);
      return false;
    }
  }, [customThemes]);

  const saveCustomTheme = useCallback(async (theme: ThemeDefinition) => {
    const updatedThemes = [...customThemes.filter(t => t.id !== theme.id), theme];
    setCustomThemes(updatedThemes);

    try {
      const { error } = await supabase
        .from('system_settings')
        .upsert(
          { setting_key: 'custom_themes', setting_value: JSON.stringify(updatedThemes) },
          { onConflict: 'setting_key' }
        );

      if (error) {
        console.error('Error saving custom themes:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Error saving custom themes:', err);
      return false;
    }
  }, [customThemes]);

  const deleteCustomTheme = useCallback(async (themeId: string) => {
    const updatedThemes = customThemes.filter(t => t.id !== themeId);
    setCustomThemes(updatedThemes);

    // If deleted theme was active, reset to default
    if (activeThemeId === themeId) {
      await setTheme(DEFAULT_THEME_ID);
    }

    try {
      const { error } = await supabase
        .from('system_settings')
        .upsert(
          { setting_key: 'custom_themes', setting_value: JSON.stringify(updatedThemes) },
          { onConflict: 'setting_key' }
        );

      if (error) {
        console.error('Error saving custom themes:', error);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Error saving custom themes:', err);
      return false;
    }
  }, [customThemes, activeThemeId, setTheme]);

  const resetToDefault = useCallback(async () => {
    resetTheme();
    lastAppliedRef.current = null;
    return setTheme(DEFAULT_THEME_ID);
  }, [setTheme]);

  const getActiveTheme = useCallback(() => {
    const allThemes = [...predefinedThemes, ...customThemes];
    return allThemes.find(t => t.id === activeThemeId) || predefinedThemes[0];
  }, [activeThemeId, customThemes]);

  const getAllThemes = useCallback(() => {
    return [...predefinedThemes, ...customThemes];
  }, [customThemes]);

  return {
    activeThemeId,
    loading,
    setTheme,
    saveCustomTheme,
    deleteCustomTheme,
    resetToDefault,
    getActiveTheme,
    getAllThemes,
    predefinedThemes,
    customThemes,
    refetch: loadSystemTheme,
  };
}
