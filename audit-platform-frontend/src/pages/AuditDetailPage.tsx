import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Lock, Download, User, TrendingUp, Shield, Sparkles, CheckCircle, AlertTriangle, ArrowRight, Lock as LockIcon } from 'lucide-react';
import { Button } from '../components/shared/Button';
import { StatusBadge } from '../components/shared/StatusBadge';
import { CodeViewer } from '../components/shared/CodeViewer';
import { SeverityChart } from '../components/shared/SeverityChart';
import { PageLoader } from '../components/shared/LoadingStates';
import type { Contract, AuditReport } from '../types';
import { getContractById, getAuditReport } from '../services/auditService';
import { formatDateTime, formatCurrency, truncateAddress } from '../utils/formatters';
import { BUG_SEVERITY_LABELS } from '../utils/constants';
import toast from 'react-hot-toast';

export function AuditDetailPage() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [contract, setContract] = useState<Contract | null>(null);
    const [report, setReport] = useState<AuditReport | null>(null);
    const [loading, setLoading] = useState(true);
    const [unlocking, setUnlocking] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            if (!id) return;
            try {
                setLoading(true);
                const contractRes = await getContractById(id);
                if (contractRes.success && contractRes.data) {
                    setContract(contractRes.data);

                    // If contract has a report, fetch it
                    if (contractRes.data.reportId) {
                        const reportRes = await getAuditReport(contractRes.data.reportId);
                        if (reportRes.success && reportRes.data) {
                            setReport(reportRes.data);
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to fetch audit details:", error);
                toast.error("Failed to load audit details");
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [id]);

    const handleUnlockReport = async () => {
        setUnlocking(true);
        try {
            await new Promise(resolve => setTimeout(resolve, 2000));
            toast.success('🎉 Report unlocked successfully!');
            if (report) {
                setReport({ ...report, isPurchased: true });
            }
        } catch (error) {
            toast.error('Failed to unlock report. Please try again.');
        } finally {
            setUnlocking(false);
        }
    };

    if (loading) {
        return <PageLoader message="Loading audit details..." />;
    }

    if (!contract) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-3xl font-bold mb-4">Contract Not Found</h1>
                    <Button onClick={() => navigate('/dashboard')}>
                        Back to Dashboard
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="container-custom">
                {/* Back Button */}
                <button
                    onClick={() => navigate(-1)}
                    className="btn-ghost mb-8 animate-fade-in"
                >
                    ← Back
                </button>

                {/* Contract Header */}
                <div className="card-modern mb-8 animate-slide-up">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-8">
                        <div className="flex-1">
                            <div className="flex items-start gap-4 mb-4">
                                <div className="w-16 h-16 rounded-3xl bg-gradient-primary flex items-center justify-center flex-shrink-0">
                                    <Shield className="w-8 h-8 text-white" />
                                </div>
                                <div className="flex-1">
                                    <h1 className="text-4xl font-black mb-2">{contract.name}</h1>
                                    <p className="text-xl text-gray-600">{contract.description}</p>
                                </div>
                            </div>
                            <StatusBadge status={contract.status} />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-6 border-t border-gray-100">
                        {[
                            { label: 'Blockchain', value: contract.blockchain, icon: TrendingUp },
                            { label: 'Submitted', value: formatDateTime(contract.submittedAt), icon: AlertTriangle },
                            { label: 'Urgency', value: contract.urgency, icon: Sparkles },
                            { label: 'Status', value: contract.status.replace('_', ' '), icon: CheckCircle },
                        ].map((item, i) => (
                            <div key={i} className="text-center">
                                <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-gray-100 mb-2">
                                    <item.icon className="w-5 h-5 text-gray-600" />
                                </div>
                                <div className="text-sm text-gray-600 mb-1">{item.label}</div>
                                <div className="font-bold text-gray-900 capitalize">{item.value}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Contract Code */}
                <div className="card-modern mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center">
                            <Shield className="w-6 h-6 text-purple-600" />
                        </div>
                        <h2 className="text-2xl font-bold">Contract Code</h2>
                    </div>
                    <CodeViewer code={contract.code} language="sol" />
                </div>

                {/* Audit Report Section */}
                {report && (
                    <>
                        {/* Public Metadata */}
                        <div className="card-modern mb-8 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                            <div className="flex items-center gap-3 mb-8">
                                <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                                    <TrendingUp className="w-6 h-6 text-blue-600" />
                                </div>
                                <h2 className="text-2xl font-bold">Audit Summary</h2>
                            </div>

                            <div className="grid md:grid-cols-2 gap-8">
                                <div>
                                    <h3 className="font-bold text-lg mb-4">Bug Distribution</h3>
                                    <SeverityChart distribution={report.publicMetadata.bugCounts} variant="bar" />
                                </div>

                                <div>
                                    <h3 className="font-bold text-lg mb-4">Security Analysis</h3>
                                    <div className="space-y-4">
                                        <div className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                                            <span className="font-semibold text-gray-700">Total Issues Found</span>
                                            <span className="text-3xl font-black">{report.publicMetadata.totalBugs}</span>
                                        </div>
                                        {Object.entries(report.publicMetadata.bugCounts).map(([severity, count]) => (
                                            <div key={severity} className="flex justify-between items-center p-4 bg-gray-50 rounded-2xl">
                                                <span className={`severity-${severity} !px-3 !py-1.5`}>
                                                    {BUG_SEVERITY_LABELS[severity as keyof typeof BUG_SEVERITY_LABELS]}
                                                </span>
                                                <span className="text-2xl font-bold text-gray-900">{count}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl border-2 border-blue-100">
                                <h4 className="font-bold text-lg mb-3">Executive Summary</h4>
                                <p className="text-gray-700 leading-relaxed">{report.publicMetadata.summary}</p>
                            </div>
                        </div>

                        {/* Auditor Info */}
                        <div className="card-modern mb-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">
                                    <User className="w-6 h-6 text-green-600" />
                                </div>
                                <h2 className="text-2xl font-bold">Auditor Information</h2>
                            </div>

                            <div className="flex flex-col md:flex-row items-start gap-6 p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl">
                                <div className="w-20 h-20 rounded-3xl bg-gradient-primary flex items-center justify-center text-white text-3xl font-black flex-shrink-0">
                                    {report.publicMetadata.auditorInfo.name[0]}
                                </div>
                                <div className="flex-1">
                                    <h3 className="text-2xl font-bold mb-2">{report.publicMetadata.auditorInfo.name}</h3>
                                    <p className="text-gray-600 mb-4 font-mono text-sm">
                                        {truncateAddress(report.publicMetadata.auditorInfo.address)}
                                    </p>
                                    <div className="flex flex-wrap gap-6">
                                        <div>
                                            <div className="text-sm text-gray-600 mb-1">Reputation</div>
                                            <div className="text-2xl font-black text-green-600">
                                                {report.publicMetadata.auditorInfo.reputation}%
                                            </div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-gray-600 mb-1">Total Audits</div>
                                            <div className="text-2xl font-black text-gray-900">
                                                {report.publicMetadata.auditorInfo.totalAudits}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 🌟 MVP: UNLOCK FULL REPORT SECTION */}
                        {!report.isPurchased ? (
                            <div className="relative overflow-hidden animate-slide-up" style={{ animationDelay: '0.4s' }}>
                                {/* Glow effect */}
                                <div className="absolute inset-0 bg-gradient-primary opacity-20 blur-3xl rounded-[4rem]"></div>

                                <div className="relative card-modern border-4 border-orange-200 shadow-2xl">
                                    {/* Decorative elements */}
                                    <div className="absolute top-6 right-6 w-24 h-24 opacity-10">
                                        <Sparkles className="w-full h-full text-orange-500 animate-float" />
                                    </div>
                                    <div className="absolute bottom-6 left-6 w-20 h-20 opacity-10">
                                        <Lock className="w-full h-full text-orange-500 animate-float" style={{ animationDelay: '1s' }} />
                                    </div>

                                    <div className="relative z-10 text-center py-12">
                                        {/* Icon */}
                                        <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-primary mb-8 shadow-2xl shadow-orange-500/30 animate-float">
                                            <LockIcon className="w-12 h-12 text-white" />
                                        </div>

                                        {/* Title */}
                                        <h2 className="text-5xl md:text-6xl font-black mb-6">
                                            Unlock Full Audit Report
                                        </h2>

                                        {/* Description */}
                                        <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
                                            Get comprehensive access to detailed vulnerability analysis, annotated code snippets,
                                            proof-of-concept exploits, and step-by-step remediation recommendations from our expert auditors.
                                        </p>

                                        {/* Features */}
                                        <div className="grid md:grid-cols-3 gap-6 mb-12 max-w-4xl mx-auto">
                                            {[
                                                { icon: Shield, title: 'Detailed Findings', desc: 'Every vulnerability documented with proof-of-concept' },
                                                { icon: Download, title: 'PDF Report', desc: 'Professional report you can share with your team' },
                                                { icon: CheckCircle, title: 'Code Snippets', desc: 'Highlighted vulnerable code with line numbers' },
                                            ].map((feature, i) => (
                                                <div key={i} className="p-6 bg-white rounded-3xl border-2 border-gray-100 hover:border-orange-300 hover:shadow-xl transition-all duration-300 group">
                                                    <div className="w-14 h-14 rounded-2xl bg-orange-100 flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform">
                                                        <feature.icon className="w-7 h-7 text-orange-600" />
                                                    </div>
                                                    <h4 className="font-bold mb-2">{feature.title}</h4>
                                                    <p className="text-sm text-gray-600">{feature.desc}</p>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Price */}
                                        <div className="mb-10">
                                            {/* Report Hash Display */}
                                            <div className="mb-6 p-4 bg-gray-900 rounded-2xl">
                                                <div className="text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wide">Private Report Hash</div>
                                                <div className="font-mono text-sm text-orange-400 break-all">
                                                    {report.privateReport.reportHash}
                                                </div>
                                            </div>

                                            <div className="inline-block p-8 bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl border-2 border-orange-200 mb-4">
                                                <div className="text-gray-600 text-sm font-semibold mb-2 uppercase tracking-wide">One-Time Payment</div>
                                                <div className="text-6xl font-black gradient-text">
                                                    {formatCurrency(report.privateReport.price)}
                                                </div>
                                                <div className="text-gray-600 text-sm mt-2">Lifetime Access • Instant Download</div>
                                            </div>
                                        </div>

                                        {/* CTA Buttons */}
                                        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                                            <button
                                                onClick={handleUnlockReport}
                                                disabled={unlocking}
                                                className="btn-primary !px-12 !py-5 !text-lg disabled:opacity-50 disabled:cursor-not-allowed group relative overflow-hidden"
                                            >
                                                {unlocking ? (
                                                    <span className="flex items-center gap-3">
                                                        <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                                                        Processing Payment...
                                                    </span>
                                                ) : (
                                                    <span className="relative z-10 flex items-center gap-3">
                                                        <LockIcon className="w-6 h-6" />
                                                        Unlock Full Report Now
                                                        <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                                                    </span>
                                                )}
                                            </button>

                                            <button className="btn-outline !px-8 !py-5">
                                                Contact Auditor
                                            </button>
                                        </div>

                                        {/* Trust badges */}
                                        <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-sm text-gray-500">
                                            <div className="flex items-center gap-2">
                                                <Shield className="w-4 h-4" />
                                                <span>Secure Payment</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4" />
                                                <span>Instant Access</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Download className="w-4 h-4" />
                                                <span>Downloadable PDF</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Full Report View */
                            <div className="card-modern animate-slide-up" style={{ animationDelay: '0.4s' }}>
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-2xl bg-green-100 flex items-center justify-center">
                                            <CheckCircle className="w-6 h-6 text-green-600" />
                                        </div>
                                        <h2 className="text-3xl font-black">Full Audit Report</h2>
                                    </div>
                                    <button className="btn-primary !px-6 !py-3">
                                        <span className="flex items-center gap-2">
                                            <Download className="w-5 h-5" />
                                            Download PDF
                                        </span>
                                    </button>
                                </div>

                                <div className="space-y-6">
                                    {report.privateReport.bugs.map((bug) => (
                                        <div key={bug.id} className="p-8 border-2 border-gray-100 rounded-3xl hover:border-gray-300 hover:shadow-xl transition-all duration-300">
                                            <div className="flex items-start justify-between mb-4">
                                                <h3 className="text-2xl font-bold text-gray-900 flex-1">{bug.title}</h3>
                                                <span className={`severity-${bug.severity}`}>
                                                    {BUG_SEVERITY_LABELS[bug.severity]}
                                                </span>
                                            </div>

                                            <p className="text-gray-700 mb-6 leading-relaxed text-lg">{bug.description}</p>

                                            {bug.codeSnippet && (
                                                <div className="mb-6">
                                                    <h4 className="font-bold mb-3 flex items-center gap-2">
                                                        <Shield className="w-5 h-5" />
                                                        Vulnerable Code
                                                    </h4>
                                                    <CodeViewer
                                                        code={bug.codeSnippet}
                                                        language="sol"
                                                        maxHeight="300px"
                                                        highlightLines={bug.lineNumber ? [bug.lineNumber] : []}
                                                    />
                                                </div>
                                            )}

                                            <div className="p-6 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200">
                                                <h4 className="font-bold text-green-900 mb-3 flex items-center gap-2">
                                                    <CheckCircle className="w-5 h-5" />
                                                    Remediation
                                                </h4>
                                                <p className="text-green-800 leading-relaxed">{bug.remediation}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
