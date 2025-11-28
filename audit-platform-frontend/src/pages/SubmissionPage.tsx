import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Upload, FileCode, X, Check, AlertCircle, Sparkles, ExternalLink, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAccount } from 'wagmi';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Button } from '../components/shared/Button';
import { CodeViewer } from '../components/shared/CodeViewer';
import { contractSubmissionSchema, ContractSubmissionSchema } from '../utils/validators';
import { BLOCKCHAIN_OPTIONS, URGENCY_OPTIONS, SUPPORTED_FILE_EXTENSIONS, UPLOAD_MAX_SIZE } from '../utils/constants';
import { validateFile } from '../utils/validators';
import { formatFileSize, getFileExtension } from '../utils/formatters';
import { submitContract, pollContractPublishing } from '../services/auditService';
import { formatPollingProgress } from '../utils/polling';
import clsx from 'clsx';

export function SubmissionPage() {
    const navigate = useNavigate();
    const { isConnected, address } = useAccount();
    const [uploadedFile, setUploadedFile] = useState<File | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [showPreview, setShowPreview] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);
    const [publishingProgress, setPublishingProgress] = useState('');
    const [publishedUAL, setPublishedUAL] = useState<string | null>(null);
    const [explorerUrl, setExplorerUrl] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        setValue,
        watch,
    } = useForm<ContractSubmissionSchema>({
        resolver: zodResolver(contractSubmissionSchema),
        defaultValues: {
            blockchain: 'ethereum',
            urgency: 'normal',
        },
    });

    const codeValue = watch('code');

    const handleFileUpload = useCallback((file: File) => {
        const validation = validateFile(file);
        if (!validation.valid) {
            toast.error(validation.error!);
            return;
        }

        setUploadedFile(file);

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            setValue('code', content, { shouldValidate: true });

            const currentName = watch('name');
            if (!currentName) {
                const nameWithoutExt = file.name.replace(getFileExtension(file.name), '');
                setValue('name', nameWithoutExt);
            }
        };
        reader.readAsText(file);
    }, [setValue, watch]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);

        const files = Array.from(e.dataTransfer.files);
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    }, [handleFileUpload]);

    const handleFileInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleFileUpload(files[0]);
        }
    }, [handleFileUpload]);

    const onSubmit = async (data: ContractSubmissionSchema) => {
        if (!isConnected || !address) {
            toast.error('Please connect your wallet first');
            return;
        }

        setIsSubmitting(true);
        setPublishedUAL(null);
        setExplorerUrl(null);

        try {
            // Submit contract
            const submissionData = {
                ...data,
                userId: address,
                submittedBy: address,
                fileName: uploadedFile?.name,
                fileSize: uploadedFile?.size,
            };

            const response = await submitContract(submissionData);

            if (!response.success || !response.data) {
                throw new Error(response.error || 'Failed to submit contract');
            }

            const { operationId } = response.data;
            toast.success('Contract submitted! Publishing to DKG...');

            setIsSubmitting(false);
            setIsPublishing(true);

            // Poll for DKG publishing completion
            const pollingResult = await pollContractPublishing(
                operationId,
                (attempt) => {
                    setPublishingProgress(formatPollingProgress(attempt));
                }
            );

            if (!pollingResult.success || !pollingResult.data) {
                throw new Error(pollingResult.error || 'DKG publishing failed');
            }

            const { ual, data: contractData } = pollingResult.data;

            if (ual) {
                setPublishedUAL(ual);
                setExplorerUrl(`https://dkg-testnet.origintrail.io/explore?ual=${encodeURIComponent(ual)}`);
            }

            toast.success('Contract published to DKG successfully!');

            // Wait a moment to show the UAL before navigating
            setTimeout(() => {
                navigate('/dashboard');
            }, 3000);
        } catch (error: any) {
            console.error('Submission error:', error);
            toast.error(error.message || 'Failed to submit contract. Please try again.');
        } finally {
            setIsSubmitting(false);
            setIsPublishing(false);
            setPublishingProgress('');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-12">
            <div className="max-w-5xl mx-auto px-6">
                {/* Header */}
                <div className="text-center mb-12 animate-fade-in">
                    <h1 className="text-5xl md:text-6xl font-black mb-4">
                        Submit Your <span className="gradient-text">Contract</span>
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Upload your smart contract and our expert auditors will review it for security vulnerabilities
                    </p>
                </div>

                {/* Wallet Warning */}
                {!isConnected && (
                    <div className="warning-box mb-8 animate-slide-up">
                        <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
                        <div className="flex-1">
                            <h3 className="font-bold text-amber-900 mb-1">Wallet Connection Required</h3>
                            <p className="text-amber-700 text-sm mb-3">
                                Please connect your wallet to submit a contract for audit. This ensures secure authentication and payment processing.
                            </p>
                            <ConnectButton.Custom>
                                {({ openConnectModal }) => (
                                    <button onClick={openConnectModal} className="btn-primary !py-3 !px-6">
                                        Connect Wallet Now
                                    </button>
                                )}
                            </ConnectButton.Custom>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                    {/* File Upload Section */}
                    <div className="card-modern animate-slide-up" style={{ animationDelay: '0.1s' }}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                                <FileCode className="w-6 h-6 text-orange-600" />
                            </div>
                            <h2 className="text-2xl font-bold">Contract Code</h2>
                        </div>

                        <div
                            className={clsx(
                                'relative border-3 border-dashed rounded-3xl p-12 text-center transition-all duration-300',
                                isDragging
                                    ? 'border-orange-500 bg-orange-50 scale-[1.02]'
                                    : uploadedFile
                                        ? 'border-green-300 bg-green-50'
                                        : 'border-gray-200 hover:border-orange-300 hover:bg-gray-50'
                            )}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            {uploadedFile ? (
                                <div className="space-y-6">
                                    <div className="flex items-center justify-center gap-4">
                                        <div className="w-16 h-16 rounded-2xl bg-green-500 flex items-center justify-center">
                                            <Check className="w-8 h-8 text-white" />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-bold text-lg text-gray-900">{uploadedFile.name}</p>
                                            <p className="text-sm text-gray-500">{formatFileSize(uploadedFile.size)}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setUploadedFile(null);
                                                setValue('code', '');
                                            }}
                                            className="ml-auto p-2 hover:bg-gray-100 rounded-xl transition-colors"
                                        >
                                            <X className="w-5 h-5 text-gray-500" />
                                        </button>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setShowPreview(!showPreview)}
                                        className="btn-outline !px-6 !py-3"
                                    >
                                        {showPreview ? 'Hide' : 'Show'} Code Preview
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="mb-6">
                                        <Upload className="w-16 h-16 mx-auto text-gray-400 mb-4" />
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">
                                            Drop your contract file here
                                        </h3>
                                        <p className="text-gray-500">
                                            or click to browse from your computer
                                        </p>
                                    </div>
                                    <p className="text-sm text-gray-400 mb-6">
                                        Supported: {SUPPORTED_FILE_EXTENSIONS.join(', ')} • Max {formatFileSize(UPLOAD_MAX_SIZE)}
                                    </p>
                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        accept={SUPPORTED_FILE_EXTENSIONS.join(',')}
                                        onChange={handleFileInputChange}
                                    />
                                    <label htmlFor="file-upload" className="inline-block">
                                        <span className="btn-primary cursor-pointer inline-flex items-center gap-2">
                                            <FileCode className="w-5 h-5" />
                                            Browse Files
                                        </span>
                                    </label>
                                </>
                            )}
                        </div>

                        {showPreview && codeValue && (
                            <div className="mt-6">
                                <CodeViewer code={codeValue} language={getFileExtension(uploadedFile?.name || '').slice(1)} />
                            </div>
                        )}

                        {errors.code && (
                            <p className="text-red-600 text-sm mt-3 flex items-center gap-2">
                                <AlertCircle className="w-4 h-4" />
                                {errors.code.message}
                            </p>
                        )}
                    </div>

                    {/* Contract Details */}
                    <div className="card-modern animate-slide-up" style={{ animationDelay: '0.2s' }}>
                        <div className="flex items-center gap-3 mb-6">
                            <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center">
                                <Sparkles className="w-6 h-6 text-blue-600" />
                            </div>
                            <h2 className="text-2xl font-bold">Contract Details</h2>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <label htmlFor="name" className="block text-sm font-bold text-gray-700 mb-2">
                                    Contract Name *
                                </label>
                                <input
                                    id="name"
                                    type="text"
                                    {...register('name')}
                                    className="input-modern"
                                    placeholder="e.g., Token Contract"
                                />
                                {errors.name && (
                                    <p className="text-red-600 text-sm mt-2 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {errors.name.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label htmlFor="description" className="block text-sm font-bold text-gray-700 mb-2">
                                    Description *
                                </label>
                                <textarea
                                    id="description"
                                    {...register('description')}
                                    rows={4}
                                    className="input-modern"
                                    placeholder="Describe what your contract does and its main features..."
                                />
                                {errors.description && (
                                    <p className="text-red-600 text-sm mt-2 flex items-center gap-2">
                                        <AlertCircle className="w-4 h-4" />
                                        {errors.description.message}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="blockchain" className="block text-sm font-bold text-gray-700 mb-2">
                                        Blockchain *
                                    </label>
                                    <select
                                        id="blockchain"
                                        {...register('blockchain')}
                                        className="input-modern"
                                    >
                                        {BLOCKCHAIN_OPTIONS.map(option => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label htmlFor="urgency" className="block text-sm font-bold text-gray-700 mb-2">
                                        Urgency Level *
                                    </label>
                                    <select
                                        id="urgency"
                                        {...register('urgency')}
                                        className="input-modern"
                                    >
                                        {URGENCY_OPTIONS.map(option => (
                                            <option key={option.value} value={option.value}>
                                                {option.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Publishing Progress */}
                    {isPublishing && (
                        <div className="card-modern animate-slide-up bg-blue-50 border-2 border-blue-200">
                            <div className="flex items-center gap-4">
                                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                                <div className="flex-1">
                                    <h3 className="font-bold text-blue-900 mb-1">Publishing to DKG</h3>
                                    <p className="text-sm text-blue-700">{publishingProgress}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Success with UAL */}
                    {publishedUAL && explorerUrl && (
                        <div className="card-modern animate-slide-up bg-green-50 border-2 border-green-200">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="w-12 h-12 rounded-2xl bg-green-500 flex items-center justify-center">
                                    <Check className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-green-900">Published Successfully!</h3>
                                    <p className="text-sm text-green-700">Your contract is now on the DKG</p>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-4 border border-green-200">
                                <p className="text-xs font-semibold text-gray-500 mb-2">Universal Asset Locator (UAL)</p>
                                <p className="text-sm font-mono text-gray-900 break-all mb-3">{publishedUAL}</p>
                                <a
                                    href={explorerUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-outline !py-2 !px-4 inline-flex items-center gap-2"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                    View on DKG Explorer
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex justify-end gap-4 animate-slide-up" style={{ animationDelay: '0.3s' }}>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="btn-ghost"
                            disabled={isSubmitting || isPublishing}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!codeValue || !isConnected || isSubmitting || isPublishing}
                            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-none"
                        >
                            {isSubmitting ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                    Submitting...
                                </span>
                            ) : isPublishing ? (
                                <span className="flex items-center gap-2">
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    Publishing to DKG...
                                </span>
                            ) : (
                                'Submit for Audit'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
