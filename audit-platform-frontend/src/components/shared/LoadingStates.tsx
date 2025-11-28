import React from 'react';
import clsx from 'clsx';

// Skeleton Loader
interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
}

export function Skeleton({ className, variant = 'rectangular', width, height }: SkeletonProps) {
    const style: React.CSSProperties = {};
    if (width) style.width = typeof width === 'number' ? `${width}px` : width;
    if (height) style.height = typeof height === 'number' ? `${height}px` : height;

    return (
        <div
            className={clsx(
                'skeleton',
                variant === 'text' && 'h-4',
                variant === 'circular' && 'rounded-full',
                variant === 'rectangular' && 'rounded',
                className
            )}
            style={style}
        />
    );
}

// Card Skeleton
export function CardSkeleton({ className }: { className?: string }) {
    return (
        <div className={clsx('card-base space-y-4', className)}>
            <Skeleton variant="text" width="60%" height={24} />
            <Skeleton variant="text" width="100%" height={16} />
            <Skeleton variant="text" width="80%" height={16} />
            <div className="flex gap-2 mt-4">
                <Skeleton variant="rectangular" width={100} height={32} />
                <Skeleton variant="rectangular" width={100} height={32} />
            </div>
        </div>
    );
}

// Table Skeleton
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex gap-4">
                    <Skeleton variant="rectangular" width="30%" height={48} />
                    <Skeleton variant="rectangular" width="20%" height={48} />
                    <Skeleton variant="rectangular" width="30%" height={48} />
                    <Skeleton variant="rectangular" width="20%" height={48} />
                </div>
            ))}
        </div>
    );
}

// Spinner Component
interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

const spinnerSizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
};

export function Spinner({ size = 'md', className }: SpinnerProps) {
    return (
        <div
            className={clsx(
                'animate-spin rounded-full border-2 border-gray-300 border-t-primary-600',
                spinnerSizes[size],
                className
            )}
        />
    );
}

// Loading Overlay
export function LoadingOverlay({ message = 'Loading...' }: { message?: string }) {
    return (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-2xl flex flex-col items-center gap-4">
                <Spinner size="lg" />
                <p className="text-lg font-medium text-gray-900 dark:text-gray-100">{message}</p>
            </div>
        </div>
    );
}

// Page Loader (centered in page)
export function PageLoader({ message = 'Loading...' }: { message?: string }) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
            <Spinner size="lg" />
            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">{message}</p>
        </div>
    );
}
