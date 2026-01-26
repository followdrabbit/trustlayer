import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

/**
 * Hook to count the number of unique assessments (by security_domain_id) a user has created
 * An "assessment" is defined as having at least one answer for a given security domain
 */
export function useAssessmentCount() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCount = async () => {
      if (!user?.id) {
        setCount(0);
        setLoading(false);
        return;
      }

      try {
        // Count distinct security domains where the user has answers
        const { data, error } = await supabase
          .from('answers')
          .select('security_domain_id')
          .eq('user_id', user.id);

        if (error) {
          console.error('Error fetching assessment count:', error);
          setCount(0);
        } else {
          // Count unique security_domain_ids
          const uniqueDomains = new Set(data?.map(a => a.security_domain_id).filter(Boolean));
          setCount(uniqueDomains.size);
        }
      } catch (err) {
        console.error('Error in useAssessmentCount:', err);
        setCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchCount();
  }, [user?.id]);

  const refetch = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('answers')
        .select('security_domain_id')
        .eq('user_id', user.id);

      if (!error && data) {
        const uniqueDomains = new Set(data.map(a => a.security_domain_id).filter(Boolean));
        setCount(uniqueDomains.size);
      }
    } catch (err) {
      console.error('Error refetching assessment count:', err);
    } finally {
      setLoading(false);
    }
  };

  return { count, loading, refetch };
}
