import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AdminPageSkeleton, type AdminSkeletonVariant } from '@/components/admin/AdminPageSkeleton';

// Helper to determine skeleton variant based on path
function getSkeletonVariant(pathname: string): AdminSkeletonVariant {
  if (pathname.includes('/admin/usage')) return 'usage';
  if (pathname.includes('/admin/content')) return 'content';
  if (pathname.includes('/admin/ai')) return 'ai';
  if (pathname.includes('/admin/siem')) return 'siem';
  if (pathname.includes('/admin/users')) return 'users';
  if (pathname.includes('/admin/audit')) return 'audit';
  if (pathname.includes('/admin/system')) return 'system';
  if (pathname.includes('/admin/dashboards')) return 'content';
  return 'usage';
}

export default function Admin() {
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
