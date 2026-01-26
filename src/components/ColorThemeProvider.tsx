import { useEffect } from 'react';
import { useTheme } from 'next-themes';
import { useColorTheme } from '@/hooks/useColorTheme';

/**
 * ColorThemeProvider - Applies the active color theme on app initialization.
 * This component must be rendered inside ThemeProvider from next-themes.
 */
export function ColorThemeProvider({ children }: { children: React.ReactNode }) {
  const { resolvedTheme } = useTheme();
  const { activeThemeId, getActiveTheme } = useColorTheme();

  // Apply theme whenever it changes or light/dark mode changes
  useEffect(() => {
    if (activeThemeId) {
      const theme = getActiveTheme();
      if (theme) {
        const mode = resolvedTheme === 'dark' ? 'dark' : 'light';
        
        // Apply theme colors to CSS variables
        const colors = mode === 'dark' ? theme.dark : theme.light;
        const root = document.documentElement;

        root.style.setProperty('--background', colors.background);
        root.style.setProperty('--foreground', colors.foreground);
        root.style.setProperty('--card', colors.card);
        root.style.setProperty('--card-foreground', colors.cardForeground);
        root.style.setProperty('--popover', colors.popover);
        root.style.setProperty('--popover-foreground', colors.popoverForeground);
        root.style.setProperty('--primary', colors.primary);
        root.style.setProperty('--primary-foreground', colors.primaryForeground);
        root.style.setProperty('--secondary', colors.secondary);
        root.style.setProperty('--secondary-foreground', colors.secondaryForeground);
        root.style.setProperty('--muted', colors.muted);
        root.style.setProperty('--muted-foreground', colors.mutedForeground);
        root.style.setProperty('--accent', colors.accent);
        root.style.setProperty('--accent-foreground', colors.accentForeground);
        root.style.setProperty('--border', colors.border);
        root.style.setProperty('--input', colors.input);
        root.style.setProperty('--ring', colors.ring);
        root.style.setProperty('--sidebar-background', colors.sidebarBackground);
        root.style.setProperty('--sidebar-foreground', colors.sidebarForeground);
        root.style.setProperty('--sidebar-primary', colors.sidebarPrimary);
        root.style.setProperty('--sidebar-primary-foreground', colors.sidebarPrimaryForeground);
        root.style.setProperty('--sidebar-accent', colors.sidebarAccent);
        root.style.setProperty('--sidebar-accent-foreground', colors.sidebarAccentForeground);
        root.style.setProperty('--sidebar-border', colors.sidebarBorder);
        root.style.setProperty('--sidebar-ring', colors.sidebarRing);
      }
    }
  }, [activeThemeId, resolvedTheme, getActiveTheme]);

  return <>{children}</>;
}
