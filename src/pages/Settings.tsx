import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AdminPageSkeleton } from '@/components/admin/AdminPageSkeleton';

// Helper to determine skeleton variant based on path
function getSkeletonVariant(pathname: string): 'usage' | 'content' | 'ai' | 'siem' | 'users' | 'audit' | 'system' {
  if (pathname.includes('/settings/voice')) return 'ai';
  if (pathname.includes('/settings/domains')) return 'content';
  if (pathname.includes('/settings/metrics')) return 'content';
  return 'usage';
}

export default function Settings() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      >
        <Suspense fallback={<AdminPageSkeleton variant={getSkeletonVariant(location.pathname)} />}>
          <Outlet />
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}
