import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../utils/formatters';
import clsx from 'clsx';

interface CodeViewerProps {
    code: string;
    language?: string;
    showLineNumbers?: boolean;
    wrapLines?: boolean;
    maxHeight?: string;
    className?: string;
    highlightLines?: number[];
}

export function CodeViewer({
    code,
    language = 'solidity',
    showLineNumbers = true,
    wrapLines = false,
    maxHeight = '600px',
    className,
    highlightLines = [],
}: CodeViewerProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        const success = await copyToClipboard(code);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    // Map file extensions to Prism language names
    const languageMap: Record<string, string> = {
        sol: 'solidity',
        rs: 'rust',
        go: 'go',
        js: 'javascript',
        ts: 'typescript',
        py: 'python',
        move: 'rust', // Move language syntax is similar to Rust
    };

    const prismLanguage = languageMap[language] || language;

    return (
        <div className={clsx('relative rounded-lg overflow-hidden border border-gray-700', className)}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700">
                <span className="text-sm text-gray-400 font-mono">{language.toUpperCase()}</span>
                <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-300 hover:text-white hover:bg-gray-700 rounded transition-colors"
                    title="Copy code"
                >
                    {copied ? (
                        <>
                            <Check className="w-4 h-4 text-success-500" />
                            <span>Copied!</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-4 h-4" />
                            <span>Copy</span>
                        </>
                    )}
                </button>
            </div>

            {/* Code Display */}
            <div className="overflow-auto" style={{ maxHeight }}>
                <SyntaxHighlighter
                    language={prismLanguage}
                    style={vscDarkPlus}
                    showLineNumbers={showLineNumbers}
                    wrapLines={wrapLines}
                    lineProps={(lineNumber) => {
                        const style: React.CSSProperties = { display: 'block' };
                        if (highlightLines.includes(lineNumber)) {
                            style.backgroundColor = 'rgba(255, 200, 0, 0.1)';
                            style.borderLeft = '3px solid #fbbf24';
                        }
                        return { style };
                    }}
                    customStyle={{
                        margin: 0,
                        padding: '1rem',
                        background: '#1e1e1e',
                        fontSize: '14px',
                        lineHeight: '1.5',
                    }}
                    codeTagProps={{
                        style: {
                            fontFamily: 'JetBrains Mono, Fira Code, monospace',
                        },
                    }}
                >
                    {code}
                </SyntaxHighlighter>
            </div>
        </div>
    );
}
