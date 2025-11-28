import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileSearch, Search, TrendingUp, Clock, CheckCircle, AlertCircle, Filter, ArrowRight, ExternalLink } from 'lucide-react';
import { StatusBadge } from '../components/shared/StatusBadge';
import { Button } from '../components/shared/Button';
import { PageLoader } from '../components/shared/LoadingStates';
import { useAuth } from '../context/AuthContext';
import type { Contract, AuditStatus, UserStats } from '../types';
import { AuditStatus as AuditStatusEnum } from '../types';
import { getUserContracts, getUserStats } from '../services/auditService';
import { formatDateTime } from '../utils/formatters';
import clsx from 'clsx';

export function UserDashboard() {
    const { user } = useAuth();
    const [contracts, setContracts] = useState<Contract[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedStatus, setSelectedStatus] = useState<AuditStatus | 'all'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [stats, setStats] = useState<UserStats>({
        totalSubmissions: 0,
        pendingAudits: 0,
        completedAudits: 0,
        totalSpent: '0'
    });

    useEffect(() => {
        const fetchData = async () => {
            if (!user?.address) return;

            try {
                setLoading(true);
                // Fetch user contracts and stats in parallel
                const [contractsRes, statsRes] = await Promise.all([
                    getUserContracts(user.address, {}, undefined, 1, 100),
                    getUserStats(user.address)
                ]);

                if (contractsRes.data) {
                    setContracts(contractsRes.data);
                }

                if (statsRes.data) {
                    setStats(statsRes.data);
                }
            } catch (error) {
                console.error('Failed to fetch dashboard data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [user]);

    const filteredContracts = contracts.filter(contract => {
        const matchesStatus = selectedStatus === 'all' || contract.status === selectedStatus;
        const matchesSearch = contract.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const displayStats = {
        total: stats.totalSubmissions,
        pending: stats.pendingAudits,
        inProgress: contracts.filter(c => c.status === AuditStatusEnum.InProgress).length,
        completed: stats.completedAudits,
    };

    if (loading) {
        return <PageLoader message="Loading dashboard..." />;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container-custom">
                {/* Header */}
                <div className="mb-12 animate-fade-in">
                    <h1 className="text-5xl md:text-6xl font-black mb-4">
                        Welcome back, <span className="gradient-text">{user?.name || 'User'}</span>
                    </h1>
                    <p className="text-xl text-gray-600">
                        Track and manage all your smart contract audits in one place
                    </p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    {[
                        {
                            label: 'Total Submissions',
                            value: displayStats.total,
                            icon: TrendingUp,
                            gradient: 'from-blue-500 to-blue-600',
                            bg: 'bg-blue-50',
                            text: 'text-blue-600'
                        },
                        {
                            label: 'Pending Review',
                            value: displayStats.pending,
                            icon: Clock,
                            gradient: 'from-amber-500 to-amber-600',
                            bg: 'bg-amber-50',
                            text: 'text-amber-600'
                        },
                        {
                            label: 'In Progress',
                            value: displayStats.inProgress,
                            icon: AlertCircle,
                            gradient: 'from-orange-500 to-orange-600',
                            bg: 'bg-orange-50',
                            text: 'text-orange-600'
                        },
                        {
                            label: 'Completed',
                            value: displayStats.completed,
                            icon: CheckCircle,
                            gradient: 'from-green-500 to-green-600',
                            bg: 'bg-green-50',
                            text: 'text-green-600'
                        },
                    ].map((stat, index) => (
                        <div
                            key={stat.label}
                            className="card-modern hover-lift group animate-slide-up"
                            style={{ animationDelay: `${index * 0.1}s` }}
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`w-14 h-14 rounded-2xl ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                                    <stat.icon className={`w-7 h-7 ${stat.text}`} />
                                </div>
                            </div>
                            <div className="text-4xl font-black mb-2">{stat.value}</div>
                            <div className="text-sm font-semibold text-gray-600 uppercase tracking-wide">{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div className="card-modern mb-8 animate-slide-up" style={{ animationDelay: '0.4s' }}>
                    <div className="flex flex-col lg:flex-row gap-6">
                        {/* Search */}
                        <div className="flex-1 relative">
                            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search contracts..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 border-2 border-gray-100 rounded-2xl focus:border-orange-500 focus:bg-white focus:outline-none transition-all"
                            />
                        </div>

                        {/* Status Filters */}
                        <div className="flex flex-wrap gap-3">
                            {[
                                { value: 'all', label: 'All', count: displayStats.total },
                                { value: AuditStatusEnum.Pending, label: 'Pending', count: displayStats.pending },
                                { value: AuditStatusEnum.InProgress, label: 'In Progress', count: displayStats.inProgress },
                                { value: AuditStatusEnum.Completed, label: 'Completed', count: displayStats.completed },
                            ].map((filter) => (
                                <button
                                    key={filter.value}
                                    onClick={() => setSelectedStatus(filter.value as any)}
                                    className={clsx(
                                        'px-6 py-3 rounded-full font-semibold transition-all duration-300 flex items-center gap-2',
                                        selectedStatus === filter.value
                                            ? 'bg-gray-900 text-white shadow-xl scale-105'
                                            : 'bg-white border-2 border-gray-100 text-gray-700 hover:border-gray-900'
                                    )}
                                >
                                    {filter.label}
                                    <span className={clsx(
                                        'px-2 py-0.5 rounded-full text-xs font-bold',
                                        selectedStatus === filter.value ? 'bg-white/20' : 'bg-gray-100'
                                    )}>
                                        {filter.count}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contracts List */}
                {filteredContracts.length === 0 ? (
                    <div className="card-modern text-center py-20 animate-scale-in">
                        <FileSearch className="w-20 h-20 mx-auto text-gray-300 mb-6" />
                        <h3 className="text-2xl font-bold text-gray-900 mb-3">
                            No contracts found
                        </h3>
                        <p className="text-gray-600 mb-8 max-w-md mx-auto">
                            {searchQuery || selectedStatus !== 'all'
                                ? 'Try adjusting your filters or search query'
                                : 'Get started by submitting your first smart contract for audit'
                            }
                        </p>
                        {!searchQuery && selectedStatus === 'all' && (
                            <Link to="/submit">
                                <button className="btn-primary">
                                    Submit Your First Contract
                                </button>
                            </Link>
                        )}
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredContracts.map((contract, index) => (
                            <div
                                key={contract.id}
                                className="card-modern hover-lift group animate-slide-up"
                                style={{ animationDelay: `${0.5 + index * 0.05}s` }}
                            >
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="flex-1">
                                        <div className="flex items-start gap-4 mb-4">
                                            <div className="w-12 h-12 rounded-2xl bg-gradient-primary flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                                                <FileSearch className="w-6 h-6 text-white" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-xl font-bold text-gray-900 mb-1 truncate">
                                                    {contract.name}
                                                </h3>
                                                <p className="text-gray-600 line-clamp-2">
                                                    {contract.description}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-wrap items-center gap-4 text-sm">
                                            <span className="flex items-center gap-2 text-gray-600">
                                                <span className="w-2 h-2 rounded-full bg-gray-400"></span>
                                                <span className="font-semibold capitalize">{contract.blockchain}</span>
                                            </span>
                                            <span className="flex items-center gap-2 text-gray-600">
                                                <Clock className="w-4 h-4" />
                                                {formatDateTime(contract.submittedAt)}
                                            </span>
                                            <span className="flex items-center gap-2">
                                                <StatusBadge status={contract.status} />
                                            </span>
                                        </div>
                                    </div>

                                    <Link to={`/audit/${contract.id}`}>
                                        <button className="btn-outline !px-6 !py-3 group-hover:!bg-gray-900 group-hover:!text-white">
                                            <span className="flex items-center gap-2">
                                                View Details
                                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                            </span>
                                        </button>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
