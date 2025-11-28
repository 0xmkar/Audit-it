import { Clock, AlertCircle, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

interface StatusBadgeProps {
    status: string;
    showIcon?: boolean;
}

export function StatusBadge({ status, showIcon = true }: StatusBadgeProps) {
    const getStatusConfig = () => {
        switch (status) {
            case 'pending':
                return {
                    label: 'Pending Review',
                    icon: Clock,
                    className: 'badge-modern badge-pending',
                };
            case 'in_progress':
                return {
                    label: 'In Progress',
                    icon: AlertCircle,
                    className: 'badge-modern badge-progress',
                };
            case 'completed':
                return {
                    label: 'Completed',
                    icon: CheckCircle,
                    className: 'badge-modern badge-completed',
                };
            default:
                return {
                    label: status,
                    icon: AlertCircle,
                    className: 'badge-modern bg-gray-100 text-gray-700',
                };
        }
    };

    const config = getStatusConfig();
    const Icon = config.icon;

    return (
        <span className={clsx(config.className, 'inline-flex items-center gap-2')}>
            {showIcon && <Icon className="w-4 h-4" />}
            <span className="font-semibold">{config.label}</span>
        </span>
    );
}
