/**
 * Centralized semantic color tokens for the design system.
 * Use these mappings instead of hardcoded Tailwind colors.
 * All colors should respect the current theme.
 */

// Status colors - use for health indicators, success/error states
export const STATUS_COLORS = {
  healthy: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
  success: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
  warning: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
  },
  degraded: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
  },
  error: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
  },
  unhealthy: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
  },
  info: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
  },
  neutral: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-border',
  },
  unknown: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-border',
  },
} as const;

// Priority colors - use for priority badges, urgency indicators
export const PRIORITY_COLORS = {
  critical: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
  },
  high: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
  },
  medium: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
  },
  low: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
} as const;

// Component category colors - use for dashboard builder, component palettes
export const CATEGORY_COLORS = {
  kpi: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
  },
  chart: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
  list: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
  },
  control: {
    bg: 'bg-accent',
    text: 'text-accent-foreground',
    border: 'border-accent',
  },
} as const;

// Editor mode colors - use for editor mode selectors
export const EDITOR_MODE_COLORS = {
  wizard: {
    bg: 'bg-accent',
    text: 'text-accent-foreground',
    border: 'border-accent',
    accent: 'bg-accent-foreground',
  },
  canvas: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
    accent: 'bg-primary',
  },
  split: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
    accent: 'bg-success',
  },
} as const;

// Dashboard colors - maps color names to semantic tokens
export const DASHBOARD_COLOR_MAP = {
  primary: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/20',
  },
  blue: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/20',
  },
  green: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/20',
  },
  orange: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/20',
  },
  red: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/20',
  },
  purple: {
    bg: 'bg-accent',
    text: 'text-accent-foreground',
    border: 'border-accent',
  },
  yellow: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/20',
  },
  pink: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/20',
  },
  cyan: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/20',
  },
  indigo: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/20',
  },
} as const;

// Change type colors - use for version history, change logs
export const CHANGE_TYPE_COLORS = {
  create: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
  update: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
  },
  delete: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
  },
  revert: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
  },
} as const;

// Feature badge colors - use for feature indicators, capability badges
export const FEATURE_BADGE_COLORS = {
  realtime: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
  upload: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
  },
  streaming: {
    bg: 'bg-accent',
    text: 'text-accent-foreground',
    border: 'border-accent',
  },
  verified: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
  unverified: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
  },
} as const;

// Admin section colors - consistent color scheme for admin navigation
export const ADMIN_SECTION_COLORS = {
  usage: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    icon: 'text-primary',
  },
  content: {
    bg: 'bg-success/10',
    text: 'text-success',
    icon: 'text-success',
  },
  ai: {
    bg: 'bg-accent',
    text: 'text-accent-foreground',
    icon: 'text-accent-foreground',
  },
  siem: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    icon: 'text-warning',
  },
  users: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    icon: 'text-primary',
  },
  audit: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    icon: 'text-muted-foreground',
  },
  system: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    icon: 'text-muted-foreground',
  },
  dashboards: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    icon: 'text-primary',
  },
} as const;

// Helper function to get status color classes
export function getStatusColors(status: string) {
  const normalizedStatus = status.toLowerCase();
  return STATUS_COLORS[normalizedStatus as keyof typeof STATUS_COLORS] || STATUS_COLORS.neutral;
}

// Helper function to get priority color classes
export function getPriorityColors(priority: string) {
  const normalizedPriority = priority.toLowerCase();
  return PRIORITY_COLORS[normalizedPriority as keyof typeof PRIORITY_COLORS] || PRIORITY_COLORS.medium;
}

// Helper function to get dashboard color classes
export function getDashboardColors(color: string) {
  return DASHBOARD_COLOR_MAP[color as keyof typeof DASHBOARD_COLOR_MAP] || DASHBOARD_COLOR_MAP.primary;
}

// Helper function to get category color classes
export function getCategoryColors(category: string) {
  return CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || CATEGORY_COLORS.kpi;
}

// Helper function to get change type color classes  
export function getChangeTypeColors(changeType: string) {
  return CHANGE_TYPE_COLORS[changeType as keyof typeof CHANGE_TYPE_COLORS] || CHANGE_TYPE_COLORS.update;
}

// Response status colors - use for assessment responses (Sim, Não, Parcial, NA)
export const RESPONSE_STATUS_COLORS = {
  sim: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
    dark: 'dark:bg-success/20 dark:text-success',
  },
  yes: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
    dark: 'dark:bg-success/20 dark:text-success',
  },
  parcial: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
    dark: 'dark:bg-warning/30 dark:text-warning',
  },
  partial: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
    dark: 'dark:bg-warning/30 dark:text-warning',
  },
  não: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
    dark: 'dark:bg-destructive/20 dark:text-destructive',
  },
  no: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
    dark: 'dark:bg-destructive/20 dark:text-destructive',
  },
  na: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-border',
    dark: 'dark:bg-muted dark:text-muted-foreground',
  },
  'não respondido': {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-border',
    dark: 'dark:bg-muted dark:text-muted-foreground',
  },
  pending: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    border: 'border-border',
    dark: 'dark:bg-muted dark:text-muted-foreground',
  },
} as const;

// Filter variant colors - use for dashboard filters
export const FILTER_VARIANT_COLORS = {
  default: '',
  success: 'bg-success/10 text-success hover:bg-success/20 border-success/30',
  warning: 'bg-warning/20 text-warning hover:bg-warning/30 border-warning/30',
  danger: 'bg-destructive/10 text-destructive hover:bg-destructive/20 border-destructive/30',
  neutral: 'bg-muted text-muted-foreground hover:bg-muted/80 border-border',
} as const;

// Callout/Alert box colors - use for informational boxes in tooltips, dialogs
export const CALLOUT_COLORS = {
  info: {
    bg: 'bg-primary/10 dark:bg-primary/20',
    border: 'border-primary/30 dark:border-primary/40',
    text: 'text-primary dark:text-primary',
    heading: 'text-primary dark:text-primary font-medium',
  },
  warning: {
    bg: 'bg-warning/10 dark:bg-warning/20',
    border: 'border-warning/30 dark:border-warning/40',
    text: 'text-warning dark:text-warning',
    heading: 'text-warning dark:text-warning font-medium',
  },
  error: {
    bg: 'bg-destructive/10 dark:bg-destructive/20',
    border: 'border-destructive/30 dark:border-destructive/40',
    text: 'text-destructive dark:text-destructive',
    heading: 'text-destructive dark:text-destructive font-medium',
  },
  success: {
    bg: 'bg-success/10 dark:bg-success/20',
    border: 'border-success/30 dark:border-success/40',
    text: 'text-success dark:text-success',
    heading: 'text-success dark:text-success font-medium',
  },
} as const;

// Helper function to get response status color classes
export function getResponseStatusColors(response: string) {
  const normalizedResponse = response.toLowerCase();
  return RESPONSE_STATUS_COLORS[normalizedResponse as keyof typeof RESPONSE_STATUS_COLORS] || RESPONSE_STATUS_COLORS.pending;
}

// Helper function to get filter variant color classes
export function getFilterVariantColors(variant: string) {
  return FILTER_VARIANT_COLORS[variant as keyof typeof FILTER_VARIANT_COLORS] || FILTER_VARIANT_COLORS.default;
}

// Helper function to get callout color classes
export function getCalloutColors(type: 'info' | 'warning' | 'error' | 'success') {
  return CALLOUT_COLORS[type] || CALLOUT_COLORS.info;
}

// Criticality colors - use for gap/risk criticality badges
export const CRITICALITY_COLORS = {
  critical: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
    dark: 'dark:bg-destructive/20',
  },
  high: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
    dark: 'dark:bg-warning/30',
  },
  medium: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/30',
    dark: 'dark:bg-primary/20',
  },
  low: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
    dark: 'dark:bg-success/20',
  },
} as const;

// Framework category colors - use for framework type badges
export const FRAMEWORK_CATEGORY_COLORS = {
  core: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    dark: 'dark:bg-primary/20',
  },
  'high-value': {
    bg: 'bg-warning/10',
    text: 'text-warning',
    dark: 'dark:bg-warning/20',
  },
  'tech-focused': {
    bg: 'bg-primary/10',
    text: 'text-primary',
    dark: 'dark:bg-primary/20',
  },
} as const;

// Voice quality colors - use for voice profile quality feedback
export const VOICE_QUALITY_COLORS = {
  excellent: {
    bg: 'bg-success/10',
    text: 'text-success',
    border: 'border-success/30',
  },
  good: {
    bg: 'bg-warning/20',
    text: 'text-warning',
    border: 'border-warning/30',
  },
  poor: {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    border: 'border-destructive/30',
  },
} as const;

// Unsaved state colors - use for unsaved changes indicators
export const UNSAVED_INDICATOR_COLORS = {
  text: 'text-warning',
  dark: 'dark:text-warning',
} as const;

// Coverage bar colors - use for progress/coverage indicators
export const COVERAGE_BAR_COLORS = {
  fill: 'bg-primary',
  track: 'bg-muted',
} as const;

// Status badge colors - use for domain/framework status badges
export const DOMAIN_STATUS_COLORS = {
  incomplete: {
    bg: 'bg-muted',
    text: 'text-muted-foreground',
    dark: 'dark:bg-muted dark:text-muted-foreground',
  },
  'at-risk': {
    bg: 'bg-destructive/10',
    text: 'text-destructive',
    dark: 'dark:bg-destructive/20 dark:text-destructive',
  },
  'on-track': {
    bg: 'bg-success/10',
    text: 'text-success',
    dark: 'dark:bg-success/20 dark:text-success',
  },
} as const;

// Helper function to get criticality colors
export function getCriticalityColors(criticality: string) {
  const normalized = criticality.toLowerCase();
  return CRITICALITY_COLORS[normalized as keyof typeof CRITICALITY_COLORS] || CRITICALITY_COLORS.medium;
}

// Helper function to get framework category colors
export function getFrameworkCategoryColors(category: string) {
  return FRAMEWORK_CATEGORY_COLORS[category as keyof typeof FRAMEWORK_CATEGORY_COLORS] || FRAMEWORK_CATEGORY_COLORS.core;
}

// Helper function to get voice quality colors
export function getVoiceQualityColors(quality: number) {
  if (quality >= 0.7) return VOICE_QUALITY_COLORS.excellent;
  if (quality >= 0.4) return VOICE_QUALITY_COLORS.good;
  return VOICE_QUALITY_COLORS.poor;
}

// Helper function to get domain status colors
export function getDomainStatusColors(status: string) {
  return DOMAIN_STATUS_COLORS[status as keyof typeof DOMAIN_STATUS_COLORS] || DOMAIN_STATUS_COLORS.incomplete;
}

// Chart HSL colors - use for Recharts and other chart libraries that need raw HSL values
// These use CSS variables to respect the current theme
export const CHART_HSL_COLORS = {
  success: 'hsl(var(--success))',
  warning: 'hsl(var(--warning))',
  destructive: 'hsl(var(--destructive))',
  muted: 'hsl(var(--muted-foreground))',
  mutedLight: 'hsl(var(--muted))',
  primary: 'hsl(var(--primary))',
  chart1: 'hsl(var(--chart-1))',
  chart2: 'hsl(var(--chart-2))',
  chart3: 'hsl(var(--chart-3))',
  chart4: 'hsl(var(--chart-4))',
  chart5: 'hsl(var(--chart-5))',
} as const;

// Response chart colors - use for pie charts showing response distribution
export const RESPONSE_CHART_COLORS = {
  sim: CHART_HSL_COLORS.success,
  yes: CHART_HSL_COLORS.success,
  parcial: CHART_HSL_COLORS.warning,
  partial: CHART_HSL_COLORS.warning,
  não: CHART_HSL_COLORS.destructive,
  no: CHART_HSL_COLORS.destructive,
  na: CHART_HSL_COLORS.muted,
  pending: CHART_HSL_COLORS.mutedLight,
  'não respondido': CHART_HSL_COLORS.mutedLight,
} as const;

// Criticality chart colors - use for bar/pie charts showing criticality distribution
export const CRITICALITY_CHART_COLORS = {
  critical: CHART_HSL_COLORS.destructive,
  high: CHART_HSL_COLORS.warning,
  medium: CHART_HSL_COLORS.primary,
  low: CHART_HSL_COLORS.muted,
} as const;

// Helper function to get response chart color
export function getResponseChartColor(response: string): string {
  const normalized = response.toLowerCase();
  return RESPONSE_CHART_COLORS[normalized as keyof typeof RESPONSE_CHART_COLORS] || CHART_HSL_COLORS.muted;
}

// Helper function to get criticality chart color
export function getCriticalityChartColor(criticality: string): string {
  const normalized = criticality.toLowerCase();
  return CRITICALITY_CHART_COLORS[normalized as keyof typeof CRITICALITY_CHART_COLORS] || CHART_HSL_COLORS.muted;
}
