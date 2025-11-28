import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Save } from 'lucide-react';
import { Button } from '../../components/shared/Button';
import { CodeViewer } from '../../components/shared/CodeViewer';
import { Modal } from '../../components/shared/Modal';
import { getMockContractById } from '../../services/mockData';
import type { BugSeverity } from '../../types';
import { BUG_SEVERITY_LABELS } from '../../utils/constants';
import toast from 'react-hot-toast';

export function AuditWorkspace() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [showBugModal, setShowBugModal] = useState(false);
    const [bugs, setBugs] = useState<Array<{
        title: string;
        severity: BugSeverity;
        description: string;
        remediation: string;
    }>>([]);

    const contract = getMockContractById(id!);

    if (!contract) {
        return (
            <div className="max-w-7xl mx-auto px-4 py-8 text-center">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                    Contract Not Found
                </h1>
                <Button onClick={() => navigate('/auditor/dashboard')}>
                    Back to Dashboard
                </Button>
            </div>
        );
    }

    const handlePublish = () => {
        toast.success('Audit published successfully!');
        navigate('/auditor/dashboard');
    };

    return (
        <div className="h-[calc(100vh-4rem)] flex flex-col">
            {/* Header */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{contract.name}</h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{contract.description}</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline" icon={<Save className="w-4 h-4" />}>
                            Save Draft
                        </Button>
                        <Button onClick={handlePublish}>
                            Publish Audit
                        </Button>
                    </div>
                </div>
            </div>

            {/* Split View */}
            <div className="flex-1 flex overflow-hidden">
                {/* Left: Code Viewer */}
                <div className="w-1/2 overflow-auto p-6 bg-gray-50 dark:bg-gray-900">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                        Contract Code
                    </h2>
                    <CodeViewer code={contract.code} language="sol" maxHeight="none" />
                </div>

                {/* Right: Bug Tracker */}
                <div className="w-1/2 overflow-auto p-6 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Bug Findings ({bugs.length})
                        </h2>
                        <Button
                            size="sm"
                            icon={<Plus className="w-4 h-4" />}
                            onClick={() => setShowBugModal(true)}
                        >
                            Add Bug
                        </Button>
                    </div>

                    {bugs.length === 0 ? (
                        <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                            No bugs added yet. Click "Add Bug" to document findings.
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {bugs.map((bug, index) => (
                                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{bug.title}</h3>
                                        <span className={`px-2 py-1 rounded text-xs severity-${bug.severity}`}>
                                            {BUG_SEVERITY_LABELS[bug.severity]}
                                        </span>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{bug.description}</p>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Notes Section */}
                    <div className="mt-8">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
                            Audit Notes
                        </h3>
                        <textarea
                            className="input-base"
                            rows={6}
                            placeholder="Add general observations and notes..."
                        />
                    </div>
                </div>
            </div>

            {/* Add Bug Modal */}
            <Modal
                isOpen={showBugModal}
                onClose={() => setShowBugModal(false)}
                title="Add Bug Finding"
                size="lg"
            >
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        const formData = new FormData(e.currentTarget);
                        setBugs([...bugs, {
                            title: formData.get('title') as string,
                            severity: formData.get('severity') as BugSeverity,
                            description: formData.get('description') as string,
                            remediation: formData.get('remediation') as string,
                        }]);
                        setShowBugModal(false);
                        toast.success('Bug added successfully');
                    }}
                    className="space-y-4"
                >
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Title *
                        </label>
                        <input
                            name="title"
                            type="text"
                            required
                            className="input-base"
                            placeholder="e.g., Reentrancy Vulnerability"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Severity *
                        </label>
                        <select name="severity" required className="input-base">
                            {Object.entries(BUG_SEVERITY_LABELS).map(([value, label]) => (
                                <option key={value} value={value}>{label}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Description *
                        </label>
                        <textarea
                            name="description"
                            required
                            rows={4}
                            className="input-base"
                            placeholder="Describe the vulnerability..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Remediation *
                        </label>
                        <textarea
                            name="remediation"
                            required
                            rows={4}
                            className="input-base"
                            placeholder="Recommended fix..."
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button type="button" variant="ghost" onClick={() => setShowBugModal(false)}>
                            Cancel
                        </Button>
                        <Button type="submit">
                            Add Bug
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
