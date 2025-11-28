import { Link } from 'react-router-dom';
import { FileSearch } from 'lucide-react';
import { Button } from '../../components/shared/Button';

export function AuditorDashboard() {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                    Auditor Dashboard
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Manage pending audits and track your completed work
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="card-base">
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Audits</div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">127</div>
                </div>
                <div className="card-base">
                    <div className="text-sm text-gray-600 dark:text-gray-400">Active</div>
                    <div className="text-3xl font-bold text-primary-600 mt-1">2</div>
                </div>
                <div className="card-base">
                    <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
                    <div className="text-3xl font-bold text-success-600 mt-1">125</div>
                </div>
                <div className="card-base">
                    <div className="text-sm text-gray-600 dark:text-gray-400">Total Earnings</div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-gray-100 mt-1">6.35 ETH</div>
                </div>
            </div>

            {/* Pending Audits Queue */}
            <div className="card-base mb-6">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Pending Audits
                </h2>
                <div className="text-center py-12">
                    <FileSearch className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600 dark:text-gray-400">
                        No pending audits available at the moment
                    </p>
                </div>
            </div>

            {/* Active Audits */}
            <div className="card-base">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
                    Active Audits
                </h2>
                <div className="space-y-4">
                    {[
                        { id: 'contract-2', name: 'NFT Marketplace', progress: 65 },
                    ].map((audit) => (
                        <div key={audit.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <div className="flex justify-between items-center mb-2">
                                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{audit.name}</h3>
                                <Link to={`/auditor/workspace/${audit.id}`}>
                                    <Button size="sm">Continue</Button>
                                </Link>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div
                                    className="bg-primary-600 h-2 rounded-full"
                                    style={{ width: `${audit.progress}%` }}
                                />
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{audit.progress}% complete</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
