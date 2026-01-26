import { motion, Variants } from 'framer-motion';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { cn } from '@/lib/utils';

// Shimmer effect overlay
const shimmerVariants: Variants = {
  initial: {
    x: '-100%',
  },
  animate: {
    x: '100%',
    transition: {
      repeat: Infinity,
      duration: 1.5,
      ease: 'linear' as const,
    },
  },
};

// Staggered animation
const staggerContainerVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const staggerItemVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
    },
  },
};

function ShimmerSkeleton({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <div className={cn('relative overflow-hidden rounded-md bg-muted', className)} style={style}>
      <motion.div
        variants={shimmerVariants}
        initial="initial"
        animate="animate"
        className="absolute inset-0 bg-gradient-to-r from-transparent via-background/20 to-transparent"
      />
    </div>
  );
}

// Header skeleton for admin pages
function AdminHeaderSkeleton() {
  return (
    <motion.div variants={staggerItemVariants} className="flex items-center gap-3 p-4 bg-gradient-to-r from-primary/5 to-transparent rounded-lg border border-primary/10">
      <ShimmerSkeleton className="h-10 w-10 rounded-lg" />
      <div className="space-y-2 flex-1">
        <ShimmerSkeleton className="h-5 w-48" />
        <ShimmerSkeleton className="h-4 w-72" />
      </div>
    </motion.div>
  );
}

// Stats card skeleton
function StatsCardSkeleton() {
  return (
    <motion.div variants={staggerItemVariants}>
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="flex items-center gap-3">
            <ShimmerSkeleton className="h-10 w-10 rounded-lg" />
            <div className="space-y-2 flex-1">
              <ShimmerSkeleton className="h-4 w-24" />
              <ShimmerSkeleton className="h-6 w-16" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Chart skeleton
function ChartSkeleton({ height = 180 }: { height?: number }) {
  return (
    <motion.div variants={staggerItemVariants}>
      <Card>
        <CardHeader className="pb-2">
          <ShimmerSkeleton className="h-5 w-32" />
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2 justify-around" style={{ height }}>
            {[60, 80, 45, 90, 70, 55, 85].map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ duration: 0.5, delay: i * 0.1, ease: 'easeOut' }}
                className="flex-1 max-w-12 bg-muted rounded-t"
              />
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

// Table skeleton
function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <motion.div variants={staggerItemVariants}>
      <Card>
        <CardContent className="p-0">
          {/* Header */}
          <div className="border-b p-4 flex gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ShimmerSkeleton key={i} className="h-4 flex-1" />
            ))}
          </div>
          {/* Rows */}
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <div key={rowIndex} className="border-b last:border-0 p-4 flex gap-4">
              {Array.from({ length: 4 }).map((_, colIndex) => (
                <ShimmerSkeleton key={colIndex} className="h-4 flex-1" />
              ))}
            </div>
          ))}
        </CardContent>
      </Card>
    </motion.div>
  );
}

// List item skeleton
function ListItemSkeleton() {
  return (
    <motion.div variants={staggerItemVariants}>
      <div className="border rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShimmerSkeleton className="h-10 w-10 rounded-lg" />
            <div className="space-y-2">
              <ShimmerSkeleton className="h-5 w-32" />
              <ShimmerSkeleton className="h-4 w-48" />
            </div>
          </div>
          <div className="flex gap-2">
            <ShimmerSkeleton className="h-8 w-8 rounded-md" />
            <ShimmerSkeleton className="h-8 w-8 rounded-md" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Skeleton variants for different admin pages
export type AdminSkeletonVariant = 'usage' | 'content' | 'ai' | 'siem' | 'users' | 'audit' | 'system';

interface AdminPageSkeletonProps {
  variant?: AdminSkeletonVariant;
}

export function AdminPageSkeleton({ variant = 'usage' }: AdminPageSkeletonProps) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Header section - common to all */}
      <AdminHeaderSkeleton />

      {/* Variant-specific content */}
      {variant === 'usage' && (
        <>
          {/* KPI Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>
          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ChartSkeleton key={i} height={160} />
            ))}
          </div>
          {/* Activity table */}
          <TableSkeleton rows={5} />
        </>
      )}

      {variant === 'content' && (
        <>
          {/* Tab-like skeleton */}
          <motion.div variants={staggerItemVariants} className="flex gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <ShimmerSkeleton key={i} className="h-10 w-28 rounded-md" />
            ))}
          </motion.div>
          {/* Content cards */}
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <motion.div key={i} variants={staggerItemVariants}>
                <Card className="h-32">
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <ShimmerSkeleton className="h-8 w-8 rounded" />
                      <ShimmerSkeleton className="h-5 w-24" />
                    </div>
                    <ShimmerSkeleton className="h-4 w-full" />
                    <ShimmerSkeleton className="h-4 w-3/4" />
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
          {/* Data table */}
          <TableSkeleton rows={6} />
        </>
      )}

      {variant === 'ai' && (
        <>
          {/* Provider cards */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <ShimmerSkeleton className="h-6 w-40" />
                <ShimmerSkeleton className="h-9 w-36 rounded-md" />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {Array.from({ length: 2 }).map((_, i) => (
                <ListItemSkeleton key={i} />
              ))}
            </CardContent>
          </Card>
        </>
      )}

      {variant === 'siem' && (
        <>
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>
          {/* Integration list */}
          <Card>
            <CardHeader>
              <ShimmerSkeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent className="space-y-3">
              {Array.from({ length: 2 }).map((_, i) => (
                <ListItemSkeleton key={i} />
              ))}
            </CardContent>
          </Card>
        </>
      )}

      {variant === 'users' && (
        <>
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>
          {/* Users table */}
          <TableSkeleton rows={8} />
        </>
      )}

      {variant === 'audit' && (
        <>
          {/* Stats */}
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>
          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ChartSkeleton key={i} height={140} />
            ))}
          </div>
          {/* Audit logs table */}
          <TableSkeleton rows={10} />
        </>
      )}

      {variant === 'system' && (
        <>
          {/* Settings cards grid */}
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <motion.div key={i} variants={staggerItemVariants}>
                <Card>
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <ShimmerSkeleton className="h-5 w-5 rounded" />
                      <ShimmerSkeleton className="h-5 w-32" />
                    </div>
                    <ShimmerSkeleton className="h-4 w-48 mt-1" />
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {Array.from({ length: 3 }).map((_, j) => (
                      <div key={j} className="flex items-center justify-between">
                        <ShimmerSkeleton className="h-4 w-36" />
                        <ShimmerSkeleton className="h-6 w-12 rounded-full" />
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
