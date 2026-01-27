-- =====================================================
-- ADMIN-ONLY MANAGEMENT: Data Collections, Metrics, Custom Domains, Dashboards
-- =====================================================

-- 1. Drop existing user-based policies and create admin-only policies for custom_user_domains
DROP POLICY IF EXISTS "Users can create their own custom domains" ON public.custom_user_domains;
DROP POLICY IF EXISTS "Users can delete their own custom domains" ON public.custom_user_domains;
DROP POLICY IF EXISTS "Users can update their own custom domains" ON public.custom_user_domains;
DROP POLICY IF EXISTS "Users can view their own custom domains" ON public.custom_user_domains;

-- Admins can manage all custom domains
CREATE POLICY "Admins can manage custom domains" 
  ON public.custom_user_domains FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can view enabled domains
CREATE POLICY "Authenticated users can view enabled domains" 
  ON public.custom_user_domains FOR SELECT 
  USING (auth.uid() IS NOT NULL AND is_enabled = true);

-- 2. Drop existing policies and create admin-only policies for data_collections
DROP POLICY IF EXISTS "Users can create their own data collections" ON public.data_collections;
DROP POLICY IF EXISTS "Users can delete their own data collections" ON public.data_collections;
DROP POLICY IF EXISTS "Users can update their own data collections" ON public.data_collections;
DROP POLICY IF EXISTS "Users can view their own data collections" ON public.data_collections;

-- Admins can manage all data collections
CREATE POLICY "Admins can manage data collections" 
  ON public.data_collections FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can view enabled collections
CREATE POLICY "Authenticated users can view enabled collections" 
  ON public.data_collections FOR SELECT 
  USING (auth.uid() IS NOT NULL AND is_enabled = true);

-- 3. Drop existing policies and create admin-only policies for custom_metrics
DROP POLICY IF EXISTS "Users can create their own custom metrics" ON public.custom_metrics;
DROP POLICY IF EXISTS "Users can delete their own custom metrics" ON public.custom_metrics;
DROP POLICY IF EXISTS "Users can update their own custom metrics" ON public.custom_metrics;
DROP POLICY IF EXISTS "Users can view their own custom metrics" ON public.custom_metrics;

-- Admins can manage all custom metrics
CREATE POLICY "Admins can manage custom metrics" 
  ON public.custom_metrics FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can view enabled metrics
CREATE POLICY "Authenticated users can view enabled metrics" 
  ON public.custom_metrics FOR SELECT 
  USING (auth.uid() IS NOT NULL AND is_enabled = true);

-- 4. Drop existing policies and create admin-only policies for data_records
DROP POLICY IF EXISTS "Users can create their own data records" ON public.data_records;
DROP POLICY IF EXISTS "Users can delete their own data records" ON public.data_records;
DROP POLICY IF EXISTS "Users can update their own data records" ON public.data_records;
DROP POLICY IF EXISTS "Users can view their own data records" ON public.data_records;

-- Admins can manage all data records
CREATE POLICY "Admins can manage data records" 
  ON public.data_records FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can view data records (for explainability)
CREATE POLICY "Authenticated users can view data records" 
  ON public.data_records FOR SELECT 
  USING (auth.uid() IS NOT NULL);

-- 5. Drop existing policies and create admin-only policies for baseline_controls
DROP POLICY IF EXISTS "Users can create their own baseline controls" ON public.baseline_controls;
DROP POLICY IF EXISTS "Users can delete their own baseline controls" ON public.baseline_controls;
DROP POLICY IF EXISTS "Users can update their own baseline controls" ON public.baseline_controls;
DROP POLICY IF EXISTS "Users can view their own baseline controls" ON public.baseline_controls;

-- Admins can manage all baseline controls
CREATE POLICY "Admins can manage baseline controls" 
  ON public.baseline_controls FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can view enabled baseline controls
CREATE POLICY "Authenticated users can view baseline controls" 
  ON public.baseline_controls FOR SELECT 
  USING (auth.uid() IS NOT NULL AND is_enabled = true);

-- =====================================================
-- DATA IMPORT CONFIGURATION: Add sync settings to data_collections
-- =====================================================

-- Add import/sync configuration columns to data_collections
ALTER TABLE public.data_collections
  ADD COLUMN IF NOT EXISTS import_config jsonb DEFAULT '{}'::jsonb,
  ADD COLUMN IF NOT EXISTS api_key_hash text,
  ADD COLUMN IF NOT EXISTS s3_config jsonb DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS sync_schedule text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS last_import_at timestamp with time zone,
  ADD COLUMN IF NOT EXISTS last_import_status text,
  ADD COLUMN IF NOT EXISTS last_import_record_count integer DEFAULT 0;

-- Create import_logs table to track all imports
CREATE TABLE IF NOT EXISTS public.import_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.data_collections(id) ON DELETE CASCADE,
  import_type text NOT NULL, -- 'manual', 'api', 's3_manual', 's3_scheduled', 's3_event'
  status text NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  file_name text,
  record_count integer DEFAULT 0,
  error_count integer DEFAULT 0,
  errors jsonb DEFAULT '[]'::jsonb,
  started_at timestamp with time zone DEFAULT now(),
  completed_at timestamp with time zone,
  triggered_by uuid, -- user who triggered (null for scheduled/event)
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on import_logs
ALTER TABLE public.import_logs ENABLE ROW LEVEL SECURITY;

-- Admins can manage all import logs
CREATE POLICY "Admins can manage import logs" 
  ON public.import_logs FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can view import logs (for explainability)
CREATE POLICY "Authenticated users can view import logs" 
  ON public.import_logs FOR SELECT 
  USING (auth.uid() IS NOT NULL);

-- =====================================================
-- API KEYS TABLE: For secure API authentication
-- =====================================================

CREATE TABLE IF NOT EXISTS public.collection_api_keys (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.data_collections(id) ON DELETE CASCADE,
  name text NOT NULL,
  key_prefix text NOT NULL, -- First 8 chars for display
  key_hash text NOT NULL, -- SHA256 hash of full key
  permissions jsonb NOT NULL DEFAULT '{"write": true, "read": false}'::jsonb,
  is_active boolean DEFAULT true,
  last_used_at timestamp with time zone,
  expires_at timestamp with time zone,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on api_keys
ALTER TABLE public.collection_api_keys ENABLE ROW LEVEL SECURITY;

-- Only admins can manage API keys
CREATE POLICY "Admins can manage API keys" 
  ON public.collection_api_keys FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- Add updated_at trigger
CREATE TRIGGER update_collection_api_keys_updated_at
  BEFORE UPDATE ON public.collection_api_keys
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add updated_at trigger to import_logs if needed
CREATE OR REPLACE TRIGGER update_import_logs_updated_at
  BEFORE UPDATE ON public.import_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- S3 INTEGRATION TABLE: Store bucket configurations
-- =====================================================

CREATE TABLE IF NOT EXISTS public.s3_integrations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  provider text NOT NULL DEFAULT 'aws', -- 'aws', 'gcs', 'minio', 'supabase'
  bucket_name text NOT NULL,
  region text,
  endpoint_url text, -- For non-AWS providers
  access_key_encrypted text,
  secret_key_encrypted text,
  prefix_path text, -- Optional path prefix within bucket
  is_enabled boolean DEFAULT true,
  last_sync_at timestamp with time zone,
  last_sync_status text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.s3_integrations ENABLE ROW LEVEL SECURITY;

-- Only admins can manage S3 integrations
CREATE POLICY "Admins can manage S3 integrations" 
  ON public.s3_integrations FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

-- Add updated_at trigger
CREATE TRIGGER update_s3_integrations_updated_at
  BEFORE UPDATE ON public.s3_integrations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- =====================================================
-- DATA RECORD LINEAGE: Track origin of each record
-- =====================================================

-- Add lineage columns to data_records for explainability
ALTER TABLE public.data_records
  ADD COLUMN IF NOT EXISTS import_log_id uuid REFERENCES public.import_logs(id),
  ADD COLUMN IF NOT EXISTS source_row_number integer,
  ADD COLUMN IF NOT EXISTS source_file_path text;

-- Create index for faster lineage queries
CREATE INDEX IF NOT EXISTS idx_data_records_import_log ON public.data_records(import_log_id);
CREATE INDEX IF NOT EXISTS idx_import_logs_collection ON public.import_logs(collection_id);
CREATE INDEX IF NOT EXISTS idx_import_logs_status ON public.import_logs(status);