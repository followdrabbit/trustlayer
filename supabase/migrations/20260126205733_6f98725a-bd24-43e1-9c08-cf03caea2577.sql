-- Create table for user custom templates
CREATE TABLE public.user_dashboard_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT DEFAULT 'layout-template',
    color TEXT DEFAULT 'primary',
    category TEXT DEFAULT 'custom',
    layout_config JSONB NOT NULL DEFAULT '{"columns": 2, "gap": 6}'::jsonb,
    filters_config JSONB NOT NULL DEFAULT '{"showFrameworkSelector": true, "showDomainSwitcher": true, "showExport": true}'::jsonb,
    components JSONB NOT NULL DEFAULT '[]'::jsonb,
    thumbnail_preview JSONB DEFAULT NULL,
    is_public BOOLEAN DEFAULT false,
    usage_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_dashboard_templates ENABLE ROW LEVEL SECURITY;

-- Users can view their own templates
CREATE POLICY "Users can view own templates"
ON public.user_dashboard_templates
FOR SELECT
USING (auth.uid() = user_id);

-- Users can view public templates
CREATE POLICY "Users can view public templates"
ON public.user_dashboard_templates
FOR SELECT
USING (is_public = true);

-- Users can create their own templates
CREATE POLICY "Users can create own templates"
ON public.user_dashboard_templates
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Users can update their own templates
CREATE POLICY "Users can update own templates"
ON public.user_dashboard_templates
FOR UPDATE
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Users can delete their own templates
CREATE POLICY "Users can delete own templates"
ON public.user_dashboard_templates
FOR DELETE
USING (auth.uid() = user_id);

-- Trigger to update updated_at
CREATE TRIGGER update_user_dashboard_templates_updated_at
BEFORE UPDATE ON public.user_dashboard_templates
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Trigger to set user_id on insert
CREATE TRIGGER set_user_dashboard_templates_user_id
BEFORE INSERT ON public.user_dashboard_templates
FOR EACH ROW
EXECUTE FUNCTION public.set_user_id_on_insert();