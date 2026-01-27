import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { supabase } from '@/integrations/supabase/client';
import { predefinedThemes, applyTheme, ThemeDefinition } from '@/lib/themes';

const DEFAULT_THEME_ID = 'corporate-blue';
const THEME_STORAGE_KEY = 'trustlayer-color-theme';

/**
 * ColorThemeProvider - Applies the active color theme on app initialization.
 * This component handles the initial theme load to prevent flash of unstyled content.
 * Subsequent theme changes are handled by useColorTheme hook.
 */
export function ColorThemeProvider({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    // Apply theme immediately from localStorage to prevent flash
    const applyInitialTheme = async () => {
      const mode = resolvedTheme === 'dark' ? 'dark' : 'light';
      
      // First, try localStorage for immediate apply
      const cachedThemeId = localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_THEME_ID;
      const cachedTheme = predefinedThemes.find(t => t.id === cachedThemeId);
      
      if (cachedTheme) {
        applyTheme(cachedTheme, mode);
      }

      // Then fetch from database to get the latest (including custom themes)
      try {
        const [themeResult, customThemesResult] = await Promise.all([
          supabase
            .from('system_settings')
            .select('setting_value')
            .eq('setting_key', 'active_theme_id')
            .single(),
          supabase
            .from('system_settings')
            .select('setting_value')
            .eq('setting_key', 'custom_themes')
            .single()
        ]);

        let customThemes: ThemeDefinition[] = [];
        if (!customThemesResult.error && customThemesResult.data?.setting_value) {
          try {
            const parsed = JSON.parse(customThemesResult.data.setting_value as string);
            if (Array.isArray(parsed)) {
              customThemes = parsed;
            }
          } catch (e) {
            // Ignore parse errors
          }
        }

        if (!themeResult.error && themeResult.data?.setting_value) {
          const dbThemeId = themeResult.data.setting_value as string;
          const allThemes = [...predefinedThemes, ...customThemes];
          const dbTheme = allThemes.find(t => t.id === dbThemeId);
          
          if (dbTheme && dbThemeId !== cachedThemeId) {
            applyTheme(dbTheme, mode);
            localStorage.setItem(THEME_STORAGE_KEY, dbThemeId);
          }
        }
      } catch (err) {
        // Database fetch failed, stick with cached theme
        console.error('Error fetching theme from database:', err);
      }

      setInitialized(true);
    };

    if (resolvedTheme) {
      applyInitialTheme();
    }
  }, [resolvedTheme]);

  // Re-apply theme when light/dark mode changes
  useEffect(() => {
    if (!initialized || !resolvedTheme) return;

    const mode = resolvedTheme === 'dark' ? 'dark' : 'light';
    const themeId = localStorage.getItem(THEME_STORAGE_KEY) || DEFAULT_THEME_ID;
    
    // For mode changes, we need to re-apply with the new mode
    const theme = predefinedThemes.find(t => t.id === themeId);
    if (theme) {
      applyTheme(theme, mode);
    }
  }, [resolvedTheme, initialized]);

  return <>{children}</>;
}
