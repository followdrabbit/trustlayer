-- Create enum for dashboard component types
CREATE TYPE public.dashboard_component_type AS ENUM (
  'kpi_card',
  'chart_bar',
  'chart_line',
  'chart_pie',
  'chart_radar',
  'chart_area',
  'gaps_list',
  'roadmap_grid',
  'framework_selector',
  'domain_switcher',
  'period_comparison',
  'maturity_trend',
  'domain_indicators'
);

-- Create table for dashboard definitions
CREATE TABLE public.custom_dashboards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dashboard_key TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL DEFAULT 'layout-dashboard',
  color TEXT NOT NULL DEFAULT 'primary',
  is_system BOOLEAN NOT NULL DEFAULT false,
  is_enabled BOOLEAN NOT NULL DEFAULT true,
  display_order INTEGER NOT NULL DEFAULT 0,
  layout_config JSONB NOT NULL DEFAULT '{"columns": 2, "gap": 6}'::jsonb,
  filters_config JSONB NOT NULL DEFAULT '{"showDomainSwitcher": true, "showFrameworkSelector": true, "showExport": true}'::jsonb,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create table for dashboard components (widgets)
CREATE TABLE public.dashboard_components (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dashboard_id UUID NOT NULL REFERENCES public.custom_dashboards(id) ON DELETE CASCADE,
  component_type dashboard_component_type NOT NULL,
  title TEXT,
  title_i18n_key TEXT,
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  position_row INTEGER NOT NULL DEFAULT 0,
  position_col INTEGER NOT NULL DEFAULT 0,
  width INTEGER NOT NULL DEFAULT 1,
  height INTEGER NOT NULL DEFAULT 1,
  is_visible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create junction table for dashboard access by profile
CREATE TABLE public.dashboard_access_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  dashboard_id UUID NOT NULL REFERENCES public.custom_dashboards(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.access_profiles(id) ON DELETE CASCADE,
  can_view BOOLEAN NOT NULL DEFAULT true,
  can_export BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(dashboard_id, profile_id)
);

-- Enable RLS
ALTER TABLE public.custom_dashboards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_components ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dashboard_access_profiles ENABLE ROW LEVEL SECURITY;

-- RLS Policies for custom_dashboards
CREATE POLICY "Authenticated users can view enabled dashboards"
ON public.custom_dashboards
FOR SELECT
USING (
  auth.uid() IS NOT NULL 
  AND is_enabled = true
);

CREATE POLICY "Admins can manage all dashboards"
ON public.custom_dashboards
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for dashboard_components
CREATE POLICY "Authenticated users can view components of enabled dashboards"
ON public.dashboard_components
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.custom_dashboards cd
    WHERE cd.id = dashboard_id
    AND cd.is_enabled = true
    AND auth.uid() IS NOT NULL
  )
);

CREATE POLICY "Admins can manage all components"
ON public.dashboard_components
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies for dashboard_access_profiles
CREATE POLICY "Authenticated users can view dashboard access"
ON public.dashboard_access_profiles
FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "Admins can manage dashboard access"
ON public.dashboard_access_profiles
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Create triggers for updated_at
CREATE TRIGGER update_custom_dashboards_updated_at
BEFORE UPDATE ON public.custom_dashboards
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_dashboard_components_updated_at
BEFORE UPDATE ON public.dashboard_components
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Insert system dashboards (matching existing ones)
INSERT INTO public.custom_dashboards (dashboard_key, name, description, icon, color, is_system, display_order, layout_config, filters_config)
VALUES
  ('executive', 'Dashboard Executivo', 'Visão estratégica de alto nível para C-Level e diretoria', 'briefcase', 'primary', true, 1, 
   '{"columns": 2, "gap": 6}'::jsonb,
   '{"showDomainSwitcher": true, "showFrameworkSelector": true, "showExport": true, "exportFormat": "html"}'::jsonb),
  ('grc', 'Dashboard GRC', 'Análise detalhada para Governança, Risco e Compliance', 'shield', 'blue', true, 2,
   '{"columns": 2, "gap": 6}'::jsonb,
   '{"showDomainSwitcher": true, "showFrameworkSelector": true, "showExport": true, "exportFormat": "xlsx"}'::jsonb),
  ('specialist', 'Dashboard Especialista', 'Visão técnica detalhada para analistas de segurança', 'wrench', 'green', true, 3,
   '{"columns": 2, "gap": 6}'::jsonb,
   '{"showDomainSwitcher": true, "showFrameworkSelector": true, "showExport": true, "exportFormat": "html"}'::jsonb);

-- Insert components for Executive dashboard
INSERT INTO public.dashboard_components (dashboard_id, component_type, title_i18n_key, config, position_row, position_col, width)
SELECT 
  cd.id,
  comp.type::dashboard_component_type,
  comp.title_key,
  comp.config::jsonb,
  comp.row_pos,
  comp.col_pos,
  comp.w
FROM public.custom_dashboards cd
CROSS JOIN (VALUES
  ('kpi_card', 'dashboard.overallScore', '{"metric": "overallScore", "variant": "primary"}', 0, 0, 1),
  ('kpi_card', 'dashboard.coverage', '{"metric": "coverage", "variant": "default"}', 0, 1, 1),
  ('kpi_card', 'dashboard.evidenceReadiness', '{"metric": "evidenceReadiness", "variant": "default"}', 1, 0, 1),
  ('kpi_card', 'dashboard.criticalGaps', '{"metric": "criticalGaps", "variant": "destructive"}', 1, 1, 1),
  ('chart_bar', 'dashboard.frameworkCoverage', '{"dataKey": "frameworkCoverage"}', 2, 0, 2),
  ('maturity_trend', 'dashboard.maturityTrend', '{}', 3, 0, 2),
  ('gaps_list', 'dashboard.criticalGapsList', '{"limit": 5}', 4, 0, 2)
) AS comp(type, title_key, config, row_pos, col_pos, w)
WHERE cd.dashboard_key = 'executive';

-- Insert components for GRC dashboard
INSERT INTO public.dashboard_components (dashboard_id, component_type, title_i18n_key, config, position_row, position_col, width)
SELECT 
  cd.id,
  comp.type::dashboard_component_type,
  comp.title_key,
  comp.config::jsonb,
  comp.row_pos,
  comp.col_pos,
  comp.w
FROM public.custom_dashboards cd
CROSS JOIN (VALUES
  ('kpi_card', 'dashboard.overallScore', '{"metric": "overallScore", "variant": "primary"}', 0, 0, 1),
  ('kpi_card', 'dashboard.coverage', '{"metric": "coverage", "variant": "default"}', 0, 1, 1),
  ('kpi_card', 'dashboard.maturityLevel', '{"metric": "maturityLevel", "variant": "default"}', 1, 0, 1),
  ('kpi_card', 'dashboard.answeredQuestions', '{"metric": "answeredQuestions", "variant": "default"}', 1, 1, 1),
  ('period_comparison', 'dashboard.periodComparison', '{}', 2, 0, 2),
  ('chart_radar', 'dashboard.domainRadar', '{"dataKey": "domainMetrics"}', 3, 0, 1),
  ('chart_pie', 'dashboard.frameworkDistribution', '{"dataKey": "frameworkCoverage"}', 3, 1, 1),
  ('roadmap_grid', 'dashboard.roadmap', '{"limit": 10}', 4, 0, 2)
) AS comp(type, title_key, config, row_pos, col_pos, w)
WHERE cd.dashboard_key = 'grc';

-- Insert components for Specialist dashboard
INSERT INTO public.dashboard_components (dashboard_id, component_type, title_i18n_key, config, position_row, position_col, width)
SELECT 
  cd.id,
  comp.type::dashboard_component_type,
  comp.title_key,
  comp.config::jsonb,
  comp.row_pos,
  comp.col_pos,
  comp.w
FROM public.custom_dashboards cd
CROSS JOIN (VALUES
  ('kpi_card', 'dashboard.overallScore', '{"metric": "overallScore", "variant": "primary"}', 0, 0, 1),
  ('kpi_card', 'dashboard.coverage', '{"metric": "coverage", "variant": "default"}', 0, 1, 1),
  ('kpi_card', 'dashboard.evidenceReadiness', '{"metric": "evidenceReadiness", "variant": "default"}', 1, 0, 1),
  ('kpi_card', 'dashboard.criticalGaps', '{"metric": "criticalGaps", "variant": "destructive"}', 1, 1, 1),
  ('domain_indicators', 'dashboard.domainIndicators', '{}', 2, 0, 2),
  ('chart_area', 'dashboard.trendAnalysis', '{"dataKey": "maturityTrend"}', 3, 0, 2),
  ('gaps_list', 'dashboard.technicalGaps', '{"limit": 10, "showDetails": true}', 4, 0, 1),
  ('roadmap_grid', 'dashboard.actionItems', '{"limit": 8}', 4, 1, 1)
) AS comp(type, title_key, config, row_pos, col_pos, w)
WHERE cd.dashboard_key = 'specialist';

-- Grant access to all profiles for system dashboards
INSERT INTO public.dashboard_access_profiles (dashboard_id, profile_id, can_view, can_export)
SELECT cd.id, ap.id, true, true
FROM public.custom_dashboards cd
CROSS JOIN public.access_profiles ap
WHERE cd.is_system = true AND ap.is_active = true;