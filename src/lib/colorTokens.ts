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
