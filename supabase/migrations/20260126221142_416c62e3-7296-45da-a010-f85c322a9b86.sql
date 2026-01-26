-- =====================================================
-- CUSTOM DOMAINS - Domínios criados por usuários
-- =====================================================
CREATE TABLE public.custom_user_domains (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  domain_key text NOT NULL,
  name text NOT NULL,
  short_name text NOT NULL,
  description text,
  icon text DEFAULT 'folder',
  color text DEFAULT 'blue',
  category text DEFAULT 'custom', -- 'productivity', 'compliance', 'governance', 'custom'
  is_enabled boolean DEFAULT true,
  display_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, domain_key)
);

ALTER TABLE public.custom_user_domains ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own custom domains"
ON public.custom_user_domains FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own custom domains"
ON public.custom_user_domains FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own custom domains"
ON public.custom_user_domains FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own custom domains"
ON public.custom_user_domains FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- DATA COLLECTIONS - Estruturas de dados customizadas
-- =====================================================
CREATE TABLE public.data_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  domain_id uuid REFERENCES public.custom_user_domains(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  collection_type text DEFAULT 'manual', -- 'manual', 'api', 'import'
  schema jsonb DEFAULT '[]', -- Array of field definitions: [{name, type, required, options}]
  settings jsonb DEFAULT '{}', -- Additional settings like import config
  record_count integer DEFAULT 0,
  last_sync_at timestamptz,
  is_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.data_collections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own data collections"
ON public.data_collections FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own data collections"
ON public.data_collections FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own data collections"
ON public.data_collections FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own data collections"
ON public.data_collections FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- DATA RECORDS - Registros de dados
-- =====================================================
CREATE TABLE public.data_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid REFERENCES public.data_collections(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  data jsonb NOT NULL DEFAULT '{}',
  status text DEFAULT 'active', -- 'active', 'archived', 'deleted'
  compliance_status text, -- 'compliant', 'non_compliant', 'partial', 'unknown'
  score numeric,
  tags text[] DEFAULT '{}',
  external_id text, -- For API-synced records
  external_source text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.data_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own data records"
ON public.data_records FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own data records"
ON public.data_records FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own data records"
ON public.data_records FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own data records"
ON public.data_records FOR DELETE
USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX idx_data_records_collection ON public.data_records(collection_id);
CREATE INDEX idx_data_records_status ON public.data_records(status);

-- =====================================================
-- CUSTOM METRICS - Definições de métricas
-- =====================================================
CREATE TYPE public.metric_aggregation AS ENUM (
  'count', 'sum', 'average', 'min', 'max', 
  'percentage', 'ratio', 'custom_formula'
);

CREATE TABLE public.custom_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  domain_id uuid REFERENCES public.custom_user_domains(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES public.data_collections(id) ON DELETE SET NULL,
  name text NOT NULL,
  description text,
  metric_key text NOT NULL,
  aggregation metric_aggregation DEFAULT 'count',
  formula jsonb, -- For custom calculations: {field, operation, filter, etc}
  target_value numeric,
  warning_threshold numeric,
  critical_threshold numeric,
  unit text, -- '%', 'count', 'days', etc
  display_format text DEFAULT 'number', -- 'number', 'percentage', 'currency', 'duration'
  is_inverted boolean DEFAULT false, -- True if lower is better
  is_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, domain_id, metric_key)
);

ALTER TABLE public.custom_metrics ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own custom metrics"
ON public.custom_metrics FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own custom metrics"
ON public.custom_metrics FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own custom metrics"
ON public.custom_metrics FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own custom metrics"
ON public.custom_metrics FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- METRIC SNAPSHOTS - Histórico de valores das métricas
-- =====================================================
CREATE TABLE public.metric_snapshots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_id uuid REFERENCES public.custom_metrics(id) ON DELETE CASCADE NOT NULL,
  user_id uuid NOT NULL,
  value numeric NOT NULL,
  previous_value numeric,
  change_percentage numeric,
  breakdown jsonb, -- Detailed breakdown: {by_category: {...}, by_status: {...}}
  snapshot_date date DEFAULT CURRENT_DATE,
  snapshot_type text DEFAULT 'automatic', -- 'automatic', 'manual'
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE public.metric_snapshots ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own metric snapshots"
ON public.metric_snapshots FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own metric snapshots"
ON public.metric_snapshots FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own metric snapshots"
ON public.metric_snapshots FOR DELETE
USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX idx_metric_snapshots_date ON public.metric_snapshots(metric_id, snapshot_date DESC);

-- =====================================================
-- BASELINE CONTROLS - Para cenários de conformidade
-- =====================================================
CREATE TABLE public.baseline_controls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  domain_id uuid REFERENCES public.custom_user_domains(id) ON DELETE CASCADE,
  collection_id uuid REFERENCES public.data_collections(id) ON DELETE SET NULL,
  control_id text NOT NULL,
  name text NOT NULL,
  description text,
  category text,
  severity text DEFAULT 'medium', -- 'critical', 'high', 'medium', 'low'
  expected_value jsonb, -- What the control should be
  check_type text DEFAULT 'exists', -- 'exists', 'equals', 'contains', 'regex', 'range'
  remediation_guidance text,
  reference_links text[],
  is_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, domain_id, control_id)
);

ALTER TABLE public.baseline_controls ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own baseline controls"
ON public.baseline_controls FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own baseline controls"
ON public.baseline_controls FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own baseline controls"
ON public.baseline_controls FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own baseline controls"
ON public.baseline_controls FOR DELETE
USING (auth.uid() = user_id);

-- =====================================================
-- CONTROL ASSESSMENTS - Resultados de verificação de controles
-- =====================================================
CREATE TABLE public.control_assessments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  control_id uuid REFERENCES public.baseline_controls(id) ON DELETE CASCADE NOT NULL,
  record_id uuid REFERENCES public.data_records(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  status text DEFAULT 'pending', -- 'compliant', 'non_compliant', 'partial', 'not_applicable', 'pending'
  actual_value jsonb,
  evidence_notes text,
  assessed_at timestamptz DEFAULT now(),
  assessed_by uuid,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.control_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own control assessments"
ON public.control_assessments FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own control assessments"
ON public.control_assessments FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own control assessments"
ON public.control_assessments FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own control assessments"
ON public.control_assessments FOR DELETE
USING (auth.uid() = user_id);

-- Index for performance
CREATE INDEX idx_control_assessments_control ON public.control_assessments(control_id);
CREATE INDEX idx_control_assessments_status ON public.control_assessments(status);

-- =====================================================
-- DASHBOARD DATA BINDINGS - Conectar dashboards a métricas
-- =====================================================
ALTER TABLE public.dashboard_components 
ADD COLUMN IF NOT EXISTS custom_domain_id uuid REFERENCES public.custom_user_domains(id),
ADD COLUMN IF NOT EXISTS metric_id uuid REFERENCES public.custom_metrics(id),
ADD COLUMN IF NOT EXISTS collection_id uuid REFERENCES public.data_collections(id);

-- Update triggers for updated_at
CREATE TRIGGER update_custom_user_domains_updated_at
BEFORE UPDATE ON public.custom_user_domains
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_data_collections_updated_at
BEFORE UPDATE ON public.data_collections
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_data_records_updated_at
BEFORE UPDATE ON public.data_records
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_custom_metrics_updated_at
BEFORE UPDATE ON public.custom_metrics
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_baseline_controls_updated_at
BEFORE UPDATE ON public.baseline_controls
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_control_assessments_updated_at
BEFORE UPDATE ON public.control_assessments
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();