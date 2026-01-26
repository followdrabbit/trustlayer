-- =====================================================
-- Sistema de Perfis e Permissões (RBAC/ABAC)
-- =====================================================

-- Enum para tipos de perfil
CREATE TYPE public.profile_type AS ENUM ('system', 'custom');

-- Tabela de perfis de acesso
CREATE TABLE public.access_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  display_name TEXT NOT NULL,
  description TEXT,
  profile_type profile_type NOT NULL DEFAULT 'custom',
  color TEXT DEFAULT 'gray',
  icon TEXT DEFAULT 'user',
  permissions JSONB NOT NULL DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  UNIQUE(name)
);

-- Trigger para updated_at
CREATE TRIGGER update_access_profiles_updated_at
BEFORE UPDATE ON public.access_profiles
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable RLS
ALTER TABLE public.access_profiles ENABLE ROW LEVEL SECURITY;

-- Policies para access_profiles
CREATE POLICY "Authenticated users can view active profiles"
ON public.access_profiles FOR SELECT
USING (auth.uid() IS NOT NULL AND is_active = true);

CREATE POLICY "Admins can manage profiles"
ON public.access_profiles FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Tabela de atribuição de perfis a usuários
CREATE TABLE public.user_access_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  profile_id UUID NOT NULL REFERENCES public.access_profiles(id) ON DELETE CASCADE,
  assigned_by UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  UNIQUE(user_id, profile_id)
);

-- Enable RLS
ALTER TABLE public.user_access_profiles ENABLE ROW LEVEL SECURITY;

-- Policies para user_access_profiles
CREATE POLICY "Users can view their own profile assignments"
ON public.user_access_profiles FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all profile assignments"
ON public.user_access_profiles FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can manage profile assignments"
ON public.user_access_profiles FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Tabela para status de usuário (ativo/inativo)
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS deactivated_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS deactivated_by UUID REFERENCES auth.users(id);

-- Tabela de log de ações em massa
CREATE TABLE public.bulk_action_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  action_type TEXT NOT NULL,
  affected_users UUID[] NOT NULL,
  affected_count INTEGER NOT NULL,
  details JSONB NOT NULL DEFAULT '{}',
  performed_by UUID NOT NULL,
  performed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address INET,
  user_agent TEXT
);

-- Enable RLS
ALTER TABLE public.bulk_action_logs ENABLE ROW LEVEL SECURITY;

-- Policies para bulk_action_logs
CREATE POLICY "Admins can view bulk action logs"
ON public.bulk_action_logs FOR SELECT
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert bulk action logs"
ON public.bulk_action_logs FOR INSERT
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Função para verificar permissão específica
CREATE OR REPLACE FUNCTION public.has_permission(_user_id UUID, _permission TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_access_profiles uap
    JOIN public.access_profiles ap ON uap.profile_id = ap.id
    WHERE uap.user_id = _user_id
      AND ap.is_active = true
      AND (uap.expires_at IS NULL OR uap.expires_at > now())
      AND ap.permissions ? _permission
      AND (ap.permissions->>_permission)::boolean = true
  )
$$;

-- Inserir perfis padrão do sistema
INSERT INTO public.access_profiles (name, display_name, description, profile_type, color, icon, permissions, is_active) VALUES
('read_only', 'Read Only', 'Acesso somente leitura a dashboards e relatórios', 'system', 'gray', 'eye', 
 '{"view_dashboards": true, "view_assessments": true, "edit_assessments": false, "export_reports": false, "manage_frameworks": false, "manage_users": false, "view_audit_logs": false}', 
 true),
('auditor', 'Auditor', 'Acesso completo de leitura incluindo logs de auditoria', 'system', 'blue', 'search', 
 '{"view_dashboards": true, "view_assessments": true, "edit_assessments": false, "export_reports": true, "manage_frameworks": false, "manage_users": false, "view_audit_logs": true}', 
 true),
('csirt', 'CSIRT', 'Equipe de resposta a incidentes com acesso a segurança', 'system', 'red', 'shield-alert', 
 '{"view_dashboards": true, "view_assessments": true, "edit_assessments": true, "export_reports": true, "manage_frameworks": false, "manage_users": false, "view_audit_logs": true, "view_security_alerts": true, "manage_incidents": true}', 
 true),
('analyst', 'Analyst', 'Analista de segurança com permissões de edição', 'system', 'green', 'bar-chart-2', 
 '{"view_dashboards": true, "view_assessments": true, "edit_assessments": true, "export_reports": true, "manage_frameworks": false, "manage_users": false, "view_audit_logs": false}', 
 true),
('grc_manager', 'GRC Manager', 'Gerente de GRC com controle sobre frameworks', 'system', 'purple', 'clipboard-check', 
 '{"view_dashboards": true, "view_assessments": true, "edit_assessments": true, "export_reports": true, "manage_frameworks": true, "manage_users": false, "view_audit_logs": true}', 
 true);

-- Índices para performance
CREATE INDEX idx_user_access_profiles_user_id ON public.user_access_profiles(user_id);
CREATE INDEX idx_user_access_profiles_profile_id ON public.user_access_profiles(profile_id);
CREATE INDEX idx_bulk_action_logs_performed_by ON public.bulk_action_logs(performed_by);
CREATE INDEX idx_bulk_action_logs_performed_at ON public.bulk_action_logs(performed_at DESC);
CREATE INDEX idx_profiles_is_active ON public.profiles(is_active);
CREATE INDEX idx_profiles_last_login_at ON public.profiles(last_login_at DESC);