// TrustLayer Theme System
// 8+ predefined themes with light and dark mode variants

export interface ThemeColors {
  // Core colors
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  border: string;
  input: string;
  ring: string;
  // Sidebar
  sidebarBackground: string;
  sidebarForeground: string;
  sidebarPrimary: string;
  sidebarPrimaryForeground: string;
  sidebarAccent: string;
  sidebarAccentForeground: string;
  sidebarBorder: string;
  sidebarRing: string;
  // Semantic status colors (optional - defaults applied if missing)
  success?: string;
  successForeground?: string;
  warning?: string;
  warningForeground?: string;
  destructive?: string;
  destructiveForeground?: string;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  category: 'corporate' | 'vibrant' | 'neutral' | 'custom';
  previewColors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  light: ThemeColors;
  dark: ThemeColors;
}

// Default semantic colors (consistent across all themes)
const DEFAULT_SEMANTIC_COLORS = {
  light: {
    success: '142 71% 45%',
    successForeground: '0 0% 100%',
    warning: '45 93% 47%',
    warningForeground: '220 25% 10%',
    destructive: '0 72% 51%',
    destructiveForeground: '0 0% 100%',
  },
  dark: {
    success: '142 71% 45%',
    successForeground: '0 0% 100%',
    warning: '45 93% 47%',
    warningForeground: '220 25% 10%',
    destructive: '0 72% 51%',
    destructiveForeground: '0 0% 100%',
  },
};

// Helper to create HSL string
const hsl = (h: number, s: number, l: number) => `${h} ${s}% ${l}%`;

export const predefinedThemes: ThemeDefinition[] = [
  // 1. Corporate Blue (Default)
  {
    id: 'corporate-blue',
    name: 'Corporate Blue',
    description: 'Professional blue theme with corporate neutrals',
    category: 'corporate',
    previewColors: {
      primary: '#1e3a5f',
      secondary: '#e8eaed',
      accent: '#d4dce8',
    },
    light: {
      background: hsl(210, 20, 98),
      foreground: hsl(220, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(220, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(220, 25, 10),
      primary: hsl(220, 65, 25),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(220, 10, 94),
      secondaryForeground: hsl(220, 25, 20),
      muted: hsl(220, 15, 95),
      mutedForeground: hsl(220, 10, 45),
      accent: hsl(215, 25, 90),
      accentForeground: hsl(220, 25, 15),
      border: hsl(220, 15, 88),
      input: hsl(220, 15, 88),
      ring: hsl(220, 65, 25),
      sidebarBackground: hsl(220, 20, 97),
      sidebarForeground: hsl(220, 15, 30),
      sidebarPrimary: hsl(220, 65, 25),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(215, 25, 92),
      sidebarAccentForeground: hsl(220, 25, 15),
      sidebarBorder: hsl(220, 15, 90),
      sidebarRing: hsl(220, 65, 25),
    },
    dark: {
      background: hsl(220, 25, 8),
      foreground: hsl(210, 20, 95),
      card: hsl(220, 25, 12),
      cardForeground: hsl(210, 20, 95),
      popover: hsl(220, 25, 12),
      popoverForeground: hsl(210, 20, 95),
      primary: hsl(215, 80, 60),
      primaryForeground: hsl(220, 25, 8),
      secondary: hsl(220, 20, 18),
      secondaryForeground: hsl(210, 20, 90),
      muted: hsl(220, 20, 15),
      mutedForeground: hsl(220, 10, 60),
      accent: hsl(220, 20, 20),
      accentForeground: hsl(210, 20, 95),
      border: hsl(220, 20, 20),
      input: hsl(220, 20, 20),
      ring: hsl(215, 80, 60),
      sidebarBackground: hsl(220, 25, 10),
      sidebarForeground: hsl(210, 15, 75),
      sidebarPrimary: hsl(215, 80, 60),
      sidebarPrimaryForeground: hsl(220, 25, 8),
      sidebarAccent: hsl(220, 20, 16),
      sidebarAccentForeground: hsl(210, 20, 90),
      sidebarBorder: hsl(220, 20, 18),
      sidebarRing: hsl(215, 80, 60),
    },
  },
  // 2. Emerald Finance
  {
    id: 'emerald-finance',
    name: 'Emerald Finance',
    description: 'Green-focused theme for financial applications',
    category: 'corporate',
    previewColors: {
      primary: '#047857',
      secondary: '#ecfdf5',
      accent: '#d1fae5',
    },
    light: {
      background: hsl(150, 20, 98),
      foreground: hsl(160, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(160, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(160, 25, 10),
      primary: hsl(160, 84, 18),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(150, 30, 94),
      secondaryForeground: hsl(160, 25, 20),
      muted: hsl(150, 15, 95),
      mutedForeground: hsl(160, 10, 45),
      accent: hsl(152, 40, 90),
      accentForeground: hsl(160, 25, 15),
      border: hsl(150, 15, 88),
      input: hsl(150, 15, 88),
      ring: hsl(160, 84, 18),
      sidebarBackground: hsl(150, 20, 97),
      sidebarForeground: hsl(160, 15, 30),
      sidebarPrimary: hsl(160, 84, 18),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(152, 30, 92),
      sidebarAccentForeground: hsl(160, 25, 15),
      sidebarBorder: hsl(150, 15, 90),
      sidebarRing: hsl(160, 84, 18),
    },
    dark: {
      background: hsl(160, 25, 6),
      foreground: hsl(150, 20, 95),
      card: hsl(160, 25, 10),
      cardForeground: hsl(150, 20, 95),
      popover: hsl(160, 25, 10),
      popoverForeground: hsl(150, 20, 95),
      primary: hsl(160, 70, 45),
      primaryForeground: hsl(160, 25, 6),
      secondary: hsl(160, 20, 16),
      secondaryForeground: hsl(150, 20, 90),
      muted: hsl(160, 20, 13),
      mutedForeground: hsl(160, 10, 60),
      accent: hsl(160, 20, 18),
      accentForeground: hsl(150, 20, 95),
      border: hsl(160, 20, 18),
      input: hsl(160, 20, 18),
      ring: hsl(160, 70, 45),
      sidebarBackground: hsl(160, 25, 8),
      sidebarForeground: hsl(150, 15, 75),
      sidebarPrimary: hsl(160, 70, 45),
      sidebarPrimaryForeground: hsl(160, 25, 6),
      sidebarAccent: hsl(160, 20, 14),
      sidebarAccentForeground: hsl(150, 20, 90),
      sidebarBorder: hsl(160, 20, 16),
      sidebarRing: hsl(160, 70, 45),
    },
  },
  // 3. Slate Professional
  {
    id: 'slate-professional',
    name: 'Slate Professional',
    description: 'Neutral gray theme for minimal distraction',
    category: 'neutral',
    previewColors: {
      primary: '#475569',
      secondary: '#f1f5f9',
      accent: '#e2e8f0',
    },
    light: {
      background: hsl(210, 20, 98),
      foreground: hsl(215, 20, 15),
      card: hsl(0, 0, 100),
      cardForeground: hsl(215, 20, 15),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(215, 20, 15),
      primary: hsl(215, 20, 35),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(210, 30, 96),
      secondaryForeground: hsl(215, 20, 25),
      muted: hsl(210, 15, 95),
      mutedForeground: hsl(215, 15, 45),
      accent: hsl(210, 20, 90),
      accentForeground: hsl(215, 20, 20),
      border: hsl(214, 20, 88),
      input: hsl(214, 20, 88),
      ring: hsl(215, 20, 35),
      sidebarBackground: hsl(210, 20, 97),
      sidebarForeground: hsl(215, 15, 35),
      sidebarPrimary: hsl(215, 20, 35),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(210, 20, 92),
      sidebarAccentForeground: hsl(215, 20, 20),
      sidebarBorder: hsl(214, 15, 90),
      sidebarRing: hsl(215, 20, 35),
    },
    dark: {
      background: hsl(220, 15, 8),
      foreground: hsl(210, 20, 95),
      card: hsl(220, 15, 12),
      cardForeground: hsl(210, 20, 95),
      popover: hsl(220, 15, 12),
      popoverForeground: hsl(210, 20, 95),
      primary: hsl(215, 25, 55),
      primaryForeground: hsl(220, 15, 8),
      secondary: hsl(220, 15, 18),
      secondaryForeground: hsl(210, 20, 90),
      muted: hsl(220, 15, 15),
      mutedForeground: hsl(215, 10, 60),
      accent: hsl(220, 15, 20),
      accentForeground: hsl(210, 20, 95),
      border: hsl(220, 15, 20),
      input: hsl(220, 15, 20),
      ring: hsl(215, 25, 55),
      sidebarBackground: hsl(220, 15, 10),
      sidebarForeground: hsl(210, 15, 75),
      sidebarPrimary: hsl(215, 25, 55),
      sidebarPrimaryForeground: hsl(220, 15, 8),
      sidebarAccent: hsl(220, 15, 16),
      sidebarAccentForeground: hsl(210, 20, 90),
      sidebarBorder: hsl(220, 15, 18),
      sidebarRing: hsl(215, 25, 55),
    },
  },
  // 4. Royal Purple
  {
    id: 'royal-purple',
    name: 'Royal Purple',
    description: 'Elegant purple theme for premium applications',
    category: 'vibrant',
    previewColors: {
      primary: '#7c3aed',
      secondary: '#f5f3ff',
      accent: '#ede9fe',
    },
    light: {
      background: hsl(270, 30, 98),
      foreground: hsl(270, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(270, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(270, 25, 10),
      primary: hsl(262, 83, 58),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(270, 50, 97),
      secondaryForeground: hsl(270, 25, 20),
      muted: hsl(270, 20, 95),
      mutedForeground: hsl(270, 10, 45),
      accent: hsl(262, 60, 94),
      accentForeground: hsl(270, 25, 15),
      border: hsl(270, 20, 88),
      input: hsl(270, 20, 88),
      ring: hsl(262, 83, 58),
      sidebarBackground: hsl(270, 20, 97),
      sidebarForeground: hsl(270, 15, 30),
      sidebarPrimary: hsl(262, 83, 58),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(262, 40, 92),
      sidebarAccentForeground: hsl(270, 25, 15),
      sidebarBorder: hsl(270, 15, 90),
      sidebarRing: hsl(262, 83, 58),
    },
    dark: {
      background: hsl(270, 25, 6),
      foreground: hsl(270, 20, 95),
      card: hsl(270, 25, 10),
      cardForeground: hsl(270, 20, 95),
      popover: hsl(270, 25, 10),
      popoverForeground: hsl(270, 20, 95),
      primary: hsl(262, 80, 65),
      primaryForeground: hsl(270, 25, 6),
      secondary: hsl(270, 20, 16),
      secondaryForeground: hsl(270, 20, 90),
      muted: hsl(270, 20, 13),
      mutedForeground: hsl(270, 10, 60),
      accent: hsl(270, 20, 18),
      accentForeground: hsl(270, 20, 95),
      border: hsl(270, 20, 18),
      input: hsl(270, 20, 18),
      ring: hsl(262, 80, 65),
      sidebarBackground: hsl(270, 25, 8),
      sidebarForeground: hsl(270, 15, 75),
      sidebarPrimary: hsl(262, 80, 65),
      sidebarPrimaryForeground: hsl(270, 25, 6),
      sidebarAccent: hsl(270, 20, 14),
      sidebarAccentForeground: hsl(270, 20, 90),
      sidebarBorder: hsl(270, 20, 16),
      sidebarRing: hsl(262, 80, 65),
    },
  },
  // 5. Ocean Teal
  {
    id: 'ocean-teal',
    name: 'Ocean Teal',
    description: 'Calming teal theme inspired by the ocean',
    category: 'vibrant',
    previewColors: {
      primary: '#0d9488',
      secondary: '#f0fdfa',
      accent: '#ccfbf1',
    },
    light: {
      background: hsl(170, 20, 98),
      foreground: hsl(175, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(175, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(175, 25, 10),
      primary: hsl(173, 80, 32),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(170, 50, 97),
      secondaryForeground: hsl(175, 25, 20),
      muted: hsl(170, 15, 95),
      mutedForeground: hsl(175, 10, 45),
      accent: hsl(173, 60, 90),
      accentForeground: hsl(175, 25, 15),
      border: hsl(170, 15, 88),
      input: hsl(170, 15, 88),
      ring: hsl(173, 80, 32),
      sidebarBackground: hsl(170, 20, 97),
      sidebarForeground: hsl(175, 15, 30),
      sidebarPrimary: hsl(173, 80, 32),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(173, 35, 92),
      sidebarAccentForeground: hsl(175, 25, 15),
      sidebarBorder: hsl(170, 15, 90),
      sidebarRing: hsl(173, 80, 32),
    },
    dark: {
      background: hsl(175, 25, 6),
      foreground: hsl(170, 20, 95),
      card: hsl(175, 25, 10),
      cardForeground: hsl(170, 20, 95),
      popover: hsl(175, 25, 10),
      popoverForeground: hsl(170, 20, 95),
      primary: hsl(173, 70, 45),
      primaryForeground: hsl(175, 25, 6),
      secondary: hsl(175, 20, 16),
      secondaryForeground: hsl(170, 20, 90),
      muted: hsl(175, 20, 13),
      mutedForeground: hsl(175, 10, 60),
      accent: hsl(175, 20, 18),
      accentForeground: hsl(170, 20, 95),
      border: hsl(175, 20, 18),
      input: hsl(175, 20, 18),
      ring: hsl(173, 70, 45),
      sidebarBackground: hsl(175, 25, 8),
      sidebarForeground: hsl(170, 15, 75),
      sidebarPrimary: hsl(173, 70, 45),
      sidebarPrimaryForeground: hsl(175, 25, 6),
      sidebarAccent: hsl(175, 20, 14),
      sidebarAccentForeground: hsl(170, 20, 90),
      sidebarBorder: hsl(175, 20, 16),
      sidebarRing: hsl(173, 70, 45),
    },
  },
  // 6. Crimson Executive
  {
    id: 'crimson-executive',
    name: 'Crimson Executive',
    description: 'Bold red theme for executive dashboards',
    category: 'corporate',
    previewColors: {
      primary: '#b91c1c',
      secondary: '#fef2f2',
      accent: '#fee2e2',
    },
    light: {
      background: hsl(0, 20, 98),
      foreground: hsl(0, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(0, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(0, 25, 10),
      primary: hsl(0, 72, 42),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(0, 50, 97),
      secondaryForeground: hsl(0, 25, 20),
      muted: hsl(0, 15, 95),
      mutedForeground: hsl(0, 10, 45),
      accent: hsl(0, 60, 93),
      accentForeground: hsl(0, 25, 15),
      border: hsl(0, 15, 88),
      input: hsl(0, 15, 88),
      ring: hsl(0, 72, 42),
      sidebarBackground: hsl(0, 20, 97),
      sidebarForeground: hsl(0, 15, 30),
      sidebarPrimary: hsl(0, 72, 42),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(0, 40, 92),
      sidebarAccentForeground: hsl(0, 25, 15),
      sidebarBorder: hsl(0, 15, 90),
      sidebarRing: hsl(0, 72, 42),
    },
    dark: {
      background: hsl(0, 25, 6),
      foreground: hsl(0, 20, 95),
      card: hsl(0, 25, 10),
      cardForeground: hsl(0, 20, 95),
      popover: hsl(0, 25, 10),
      popoverForeground: hsl(0, 20, 95),
      primary: hsl(0, 70, 55),
      primaryForeground: hsl(0, 25, 6),
      secondary: hsl(0, 20, 16),
      secondaryForeground: hsl(0, 20, 90),
      muted: hsl(0, 20, 13),
      mutedForeground: hsl(0, 10, 60),
      accent: hsl(0, 20, 18),
      accentForeground: hsl(0, 20, 95),
      border: hsl(0, 20, 18),
      input: hsl(0, 20, 18),
      ring: hsl(0, 70, 55),
      sidebarBackground: hsl(0, 25, 8),
      sidebarForeground: hsl(0, 15, 75),
      sidebarPrimary: hsl(0, 70, 55),
      sidebarPrimaryForeground: hsl(0, 25, 6),
      sidebarAccent: hsl(0, 20, 14),
      sidebarAccentForeground: hsl(0, 20, 90),
      sidebarBorder: hsl(0, 20, 16),
      sidebarRing: hsl(0, 70, 55),
    },
  },
  // 7. Amber Warmth
  {
    id: 'amber-warmth',
    name: 'Amber Warmth',
    description: 'Warm amber theme for welcoming interfaces',
    category: 'vibrant',
    previewColors: {
      primary: '#d97706',
      secondary: '#fffbeb',
      accent: '#fef3c7',
    },
    light: {
      background: hsl(40, 30, 98),
      foreground: hsl(30, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(30, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(30, 25, 10),
      primary: hsl(38, 92, 44),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(45, 80, 96),
      secondaryForeground: hsl(30, 25, 20),
      muted: hsl(40, 20, 95),
      mutedForeground: hsl(35, 10, 45),
      accent: hsl(45, 80, 90),
      accentForeground: hsl(30, 25, 15),
      border: hsl(40, 20, 88),
      input: hsl(40, 20, 88),
      ring: hsl(38, 92, 44),
      sidebarBackground: hsl(40, 25, 97),
      sidebarForeground: hsl(30, 15, 30),
      sidebarPrimary: hsl(38, 92, 44),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(45, 50, 92),
      sidebarAccentForeground: hsl(30, 25, 15),
      sidebarBorder: hsl(40, 15, 90),
      sidebarRing: hsl(38, 92, 44),
    },
    dark: {
      background: hsl(30, 25, 6),
      foreground: hsl(40, 20, 95),
      card: hsl(30, 25, 10),
      cardForeground: hsl(40, 20, 95),
      popover: hsl(30, 25, 10),
      popoverForeground: hsl(40, 20, 95),
      primary: hsl(38, 85, 55),
      primaryForeground: hsl(30, 25, 6),
      secondary: hsl(30, 20, 16),
      secondaryForeground: hsl(40, 20, 90),
      muted: hsl(30, 20, 13),
      mutedForeground: hsl(35, 10, 60),
      accent: hsl(30, 20, 18),
      accentForeground: hsl(40, 20, 95),
      border: hsl(30, 20, 18),
      input: hsl(30, 20, 18),
      ring: hsl(38, 85, 55),
      sidebarBackground: hsl(30, 25, 8),
      sidebarForeground: hsl(40, 15, 75),
      sidebarPrimary: hsl(38, 85, 55),
      sidebarPrimaryForeground: hsl(30, 25, 6),
      sidebarAccent: hsl(30, 20, 14),
      sidebarAccentForeground: hsl(40, 20, 90),
      sidebarBorder: hsl(30, 20, 16),
      sidebarRing: hsl(38, 85, 55),
    },
  },
  // 8. Midnight Indigo
  {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    description: 'Deep indigo theme for focused work environments',
    category: 'corporate',
    previewColors: {
      primary: '#4338ca',
      secondary: '#eef2ff',
      accent: '#e0e7ff',
    },
    light: {
      background: hsl(240, 25, 98),
      foreground: hsl(235, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(235, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(235, 25, 10),
      primary: hsl(243, 66, 50),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(240, 60, 97),
      secondaryForeground: hsl(235, 25, 20),
      muted: hsl(240, 15, 95),
      mutedForeground: hsl(235, 10, 45),
      accent: hsl(240, 60, 94),
      accentForeground: hsl(235, 25, 15),
      border: hsl(240, 15, 88),
      input: hsl(240, 15, 88),
      ring: hsl(243, 66, 50),
      sidebarBackground: hsl(240, 20, 97),
      sidebarForeground: hsl(235, 15, 30),
      sidebarPrimary: hsl(243, 66, 50),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(240, 40, 92),
      sidebarAccentForeground: hsl(235, 25, 15),
      sidebarBorder: hsl(240, 15, 90),
      sidebarRing: hsl(243, 66, 50),
    },
    dark: {
      background: hsl(235, 25, 6),
      foreground: hsl(240, 20, 95),
      card: hsl(235, 25, 10),
      cardForeground: hsl(240, 20, 95),
      popover: hsl(235, 25, 10),
      popoverForeground: hsl(240, 20, 95),
      primary: hsl(243, 70, 60),
      primaryForeground: hsl(235, 25, 6),
      secondary: hsl(235, 20, 16),
      secondaryForeground: hsl(240, 20, 90),
      muted: hsl(235, 20, 13),
      mutedForeground: hsl(235, 10, 60),
      accent: hsl(235, 20, 18),
      accentForeground: hsl(240, 20, 95),
      border: hsl(235, 20, 18),
      input: hsl(235, 20, 18),
      ring: hsl(243, 70, 60),
      sidebarBackground: hsl(235, 25, 8),
      sidebarForeground: hsl(240, 15, 75),
      sidebarPrimary: hsl(243, 70, 60),
      sidebarPrimaryForeground: hsl(235, 25, 6),
      sidebarAccent: hsl(235, 20, 14),
      sidebarAccentForeground: hsl(240, 20, 90),
      sidebarBorder: hsl(235, 20, 16),
      sidebarRing: hsl(243, 70, 60),
    },
  },
  // 9. Rose Gold
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    description: 'Elegant rose pink theme with warm undertones',
    category: 'vibrant',
    previewColors: {
      primary: '#e11d48',
      secondary: '#fff1f2',
      accent: '#fce7f3',
    },
    light: {
      background: hsl(350, 25, 98),
      foreground: hsl(340, 25, 10),
      card: hsl(0, 0, 100),
      cardForeground: hsl(340, 25, 10),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(340, 25, 10),
      primary: hsl(347, 77, 50),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(350, 60, 97),
      secondaryForeground: hsl(340, 25, 20),
      muted: hsl(350, 15, 95),
      mutedForeground: hsl(340, 10, 45),
      accent: hsl(326, 60, 93),
      accentForeground: hsl(340, 25, 15),
      border: hsl(350, 15, 88),
      input: hsl(350, 15, 88),
      ring: hsl(347, 77, 50),
      sidebarBackground: hsl(350, 20, 97),
      sidebarForeground: hsl(340, 15, 30),
      sidebarPrimary: hsl(347, 77, 50),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(330, 40, 92),
      sidebarAccentForeground: hsl(340, 25, 15),
      sidebarBorder: hsl(350, 15, 90),
      sidebarRing: hsl(347, 77, 50),
    },
    dark: {
      background: hsl(340, 25, 6),
      foreground: hsl(350, 20, 95),
      card: hsl(340, 25, 10),
      cardForeground: hsl(350, 20, 95),
      popover: hsl(340, 25, 10),
      popoverForeground: hsl(350, 20, 95),
      primary: hsl(347, 75, 58),
      primaryForeground: hsl(340, 25, 6),
      secondary: hsl(340, 20, 16),
      secondaryForeground: hsl(350, 20, 90),
      muted: hsl(340, 20, 13),
      mutedForeground: hsl(340, 10, 60),
      accent: hsl(340, 20, 18),
      accentForeground: hsl(350, 20, 95),
      border: hsl(340, 20, 18),
      input: hsl(340, 20, 18),
      ring: hsl(347, 75, 58),
      sidebarBackground: hsl(340, 25, 8),
      sidebarForeground: hsl(350, 15, 75),
      sidebarPrimary: hsl(347, 75, 58),
      sidebarPrimaryForeground: hsl(340, 25, 6),
      sidebarAccent: hsl(340, 20, 14),
      sidebarAccentForeground: hsl(350, 20, 90),
      sidebarBorder: hsl(340, 20, 16),
      sidebarRing: hsl(347, 75, 58),
    },
  },
  // 10. Graphite Minimal
  {
    id: 'graphite-minimal',
    name: 'Graphite Minimal',
    description: 'Ultra-minimal monochrome theme',
    category: 'neutral',
    previewColors: {
      primary: '#171717',
      secondary: '#fafafa',
      accent: '#f5f5f5',
    },
    light: {
      background: hsl(0, 0, 98),
      foreground: hsl(0, 0, 9),
      card: hsl(0, 0, 100),
      cardForeground: hsl(0, 0, 9),
      popover: hsl(0, 0, 100),
      popoverForeground: hsl(0, 0, 9),
      primary: hsl(0, 0, 9),
      primaryForeground: hsl(0, 0, 100),
      secondary: hsl(0, 0, 96),
      secondaryForeground: hsl(0, 0, 15),
      muted: hsl(0, 0, 95),
      mutedForeground: hsl(0, 0, 45),
      accent: hsl(0, 0, 92),
      accentForeground: hsl(0, 0, 12),
      border: hsl(0, 0, 88),
      input: hsl(0, 0, 88),
      ring: hsl(0, 0, 9),
      sidebarBackground: hsl(0, 0, 97),
      sidebarForeground: hsl(0, 0, 30),
      sidebarPrimary: hsl(0, 0, 9),
      sidebarPrimaryForeground: hsl(0, 0, 100),
      sidebarAccent: hsl(0, 0, 92),
      sidebarAccentForeground: hsl(0, 0, 12),
      sidebarBorder: hsl(0, 0, 90),
      sidebarRing: hsl(0, 0, 9),
    },
    dark: {
      background: hsl(0, 0, 6),
      foreground: hsl(0, 0, 95),
      card: hsl(0, 0, 10),
      cardForeground: hsl(0, 0, 95),
      popover: hsl(0, 0, 10),
      popoverForeground: hsl(0, 0, 95),
      primary: hsl(0, 0, 90),
      primaryForeground: hsl(0, 0, 6),
      secondary: hsl(0, 0, 16),
      secondaryForeground: hsl(0, 0, 90),
      muted: hsl(0, 0, 13),
      mutedForeground: hsl(0, 0, 60),
      accent: hsl(0, 0, 18),
      accentForeground: hsl(0, 0, 95),
      border: hsl(0, 0, 18),
      input: hsl(0, 0, 18),
      ring: hsl(0, 0, 90),
      sidebarBackground: hsl(0, 0, 8),
      sidebarForeground: hsl(0, 0, 75),
      sidebarPrimary: hsl(0, 0, 90),
      sidebarPrimaryForeground: hsl(0, 0, 6),
      sidebarAccent: hsl(0, 0, 14),
      sidebarAccentForeground: hsl(0, 0, 90),
      sidebarBorder: hsl(0, 0, 16),
      sidebarRing: hsl(0, 0, 90),
    },
  },
];

// Apply theme colors to CSS variables
export function applyTheme(theme: ThemeDefinition, mode: 'light' | 'dark') {
  const colors = mode === 'dark' ? theme.dark : theme.light;
  const semanticDefaults = mode === 'dark' ? DEFAULT_SEMANTIC_COLORS.dark : DEFAULT_SEMANTIC_COLORS.light;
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
  
  // Apply semantic status colors (use defaults if not defined in theme)
  root.style.setProperty('--success', colors.success ?? semanticDefaults.success);
  root.style.setProperty('--success-foreground', colors.successForeground ?? semanticDefaults.successForeground);
  root.style.setProperty('--warning', colors.warning ?? semanticDefaults.warning);
  root.style.setProperty('--warning-foreground', colors.warningForeground ?? semanticDefaults.warningForeground);
  root.style.setProperty('--destructive', colors.destructive ?? semanticDefaults.destructive);
  root.style.setProperty('--destructive-foreground', colors.destructiveForeground ?? semanticDefaults.destructiveForeground);
}

// Reset to default CSS theme (removes inline styles)
export function resetTheme() {
  const root = document.documentElement;
  const properties = [
    '--background', '--foreground', '--card', '--card-foreground',
    '--popover', '--popover-foreground', '--primary', '--primary-foreground',
    '--secondary', '--secondary-foreground', '--muted', '--muted-foreground',
    '--accent', '--accent-foreground', '--border', '--input', '--ring',
    '--sidebar-background', '--sidebar-foreground', '--sidebar-primary',
    '--sidebar-primary-foreground', '--sidebar-accent', '--sidebar-accent-foreground',
    '--sidebar-border', '--sidebar-ring',
    // Semantic status colors
    '--success', '--success-foreground', '--warning', '--warning-foreground',
    '--destructive', '--destructive-foreground',
  ];
  
  properties.forEach(prop => root.style.removeProperty(prop));
}

// Get theme by ID
export function getThemeById(id: string): ThemeDefinition | undefined {
  return predefinedThemes.find(t => t.id === id);
}

// Create custom theme from colors
export function createCustomTheme(
  id: string,
  name: string,
  baseTheme: ThemeDefinition,
  overrides?: Partial<{ light: Partial<ThemeColors>; dark: Partial<ThemeColors> }>
): ThemeDefinition {
  return {
    ...baseTheme,
    id,
    name,
    category: 'custom',
    light: { ...baseTheme.light, ...overrides?.light },
    dark: { ...baseTheme.dark, ...overrides?.dark },
  };
}
