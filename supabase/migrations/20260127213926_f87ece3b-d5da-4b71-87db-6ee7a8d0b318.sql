-- Fix RLS policy for siem_event_queue (detected by linter)
CREATE POLICY "Admins can manage SIEM event queue" 
  ON public.siem_event_queue FOR ALL 
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated users can view SIEM event queue" 
  ON public.siem_event_queue FOR SELECT 
  USING (auth.uid() IS NOT NULL);