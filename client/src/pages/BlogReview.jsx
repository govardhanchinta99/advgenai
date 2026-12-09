import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Check, RotateCcw, ArrowLeft, Copy, AlertCircle, Code2, FileText } from 'lucide-react';
import api from '../utils/api';
import { ShopContext } from '../context/shopContextDef';

const renderInlineMarkdown = (text) => {
    const parts = [];
    const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
            parts.push(text.slice(lastIndex, match.index));
        }
        const token = match[0];
        if (token.startsWith('**') && token.endsWith('**')) {
            parts.push(
                <strong key={match.index} className="font-semibold text-slate-900">
                    {token.slice(2, -2)}
                </strong>
            );
        } else if (token.startsWith('*') && token.endsWith('*')) {
            parts.push(
                <em key={match.index} className="italic">
                    {token.slice(1, -1)}
                </em>
            );
        } else if (token.startsWith('`') && token.endsWith('`')) {
            parts.push(
                <code
                    key={match.index}
                    className="px-1.5 py-0.5 rounded bg-slate-100 text-indigo-700 font-mono text-xs"
                >
                    {token.slice(1, -1)}
                </code>
            );
        } else if (token.startsWith('[')) {
            const linkMatch = token.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
            if (linkMatch) {
                parts.push(
                    <a
                        key={match.index}
                        href={linkMatch[2]}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-600 hover:text-indigo-800 underline"
                    >
                        {linkMatch[1]}
                    </a>
                );
            } else {
                parts.push(token);
            }
        }
        lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
        parts.push(text.slice(lastIndex));
    }
    return parts.length > 0 ? parts : text;
};

const MarkdownImage = ({ alt, src }) => {
    const [failed, setFailed] = useState(false);
    if (failed) {
        return (
            <div className="my-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs text-slate-500">
                Image unavailable: {alt || src}
            </div>
        );
    }
    return (
        <figure className="my-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <img
                src={src}
                alt={alt || 'Blog illustration'}
                onError={() => setFailed(true)}
                className="w-full max-h-80 object-cover"
                loading="lazy"
            />
            {alt && (
                <figcaption className="px-4 py-2 text-xs text-slate-500 border-t border-slate-200/70">
                    {alt}
                </figcaption>
            )}
        </figure>
    );
};

const MarkdownViewer = ({ content }) => {
    if (!content) return <p className="text-sm text-slate-400 italic">No content generated.</p>;

    const lines = content.split('\n');
    return (
        <div className="space-y-2.5 text-slate-700 text-sm leading-relaxed">
            {lines.map((rawLine, idx) => {
                const line = rawLine.trim();
                if (!line) return <div key={idx} className="h-1" />;
                if (line === '---' || line === '***') {
                    return <hr key={idx} className="border-slate-200 my-3" />;
                }
                const imgMatch = line.match(/^!\[([^\]]*)\]\((https?:\/\/[^)\s]+)\)$/);
                if (imgMatch) {
                    return <MarkdownImage key={idx} alt={imgMatch[1]} src={imgMatch[2]} />;
                }
                if (line.startsWith('### ')) {
                    return (
                        <h4 key={idx} className="font-display text-base font-bold text-slate-900 pt-2">
                            {renderInlineMarkdown(line.slice(4))}
                        </h4>
                    );
                }
                if (line.startsWith('## ')) {
                    return (
                        <h3 key={idx} className="font-display text-lg font-bold text-slate-900 pt-3">
                            {renderInlineMarkdown(line.slice(3))}
                        </h3>
                    );
                }
                if (line.startsWith('# ')) {
                    return (
                        <h2 key={idx} className="font-display text-xl font-extrabold text-slate-900 pt-3">
                            {renderInlineMarkdown(line.slice(2))}
                        </h2>
                    );
                }
                if (line.startsWith('- ') || line.startsWith('* ')) {
                    return (
                        <div key={idx} className="flex items-start gap-2 pl-2">
                            <span className="text-indigo-500 font-bold mt-0.5">&bull;</span>
                            <span>{renderInlineMarkdown(line.slice(2))}</span>
                        </div>
                    );
                }
                const numberedMatch = line.match(/^(\d+\.)\s+(.*)$/);
                if (numberedMatch) {
                    return (
                        <div key={idx} className="flex items-start gap-2 pl-2">
                            <span className="text-indigo-600 font-semibold shrink-0">{numberedMatch[1]}</span>
                            <span>{renderInlineMarkdown(numberedMatch[2])}</span>
                        </div>
                    );
                }
                return <p key={idx}>{renderInlineMarkdown(line)}</p>;
            })}
        </div>
    );
};

const BlogReview = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useContext(ShopContext);

    const [blog, setBlog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [feedback, setFeedback] = useState('');
    const [decisionError, setDecisionError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showRaw, setShowRaw] = useState(false);

    useEffect(() => {
        let active = true;
        const fetchBlog = async () => {
            setLoading(true);
            setError('');
            try {
                const response = await api.get(`/blogs/${id}`);
                if (active) setBlog(response.data);
            } catch (err) {
                console.error('Error fetching blog:', err);
                if (active) setError(err.response?.data?.error || 'Could not load this blog post.');
            } finally {
                if (active) setLoading(false);
            }
        };
        fetchBlog();
        return () => {
            active = false;
        };
    }, [id]);

    const handleCopy = async (text, label) => {
        try {
            await navigator.clipboard.writeText(text || '');
            showToast(`${label} copied to clipboard.`, 'success');
        } catch {
            showToast('Unable to copy to clipboard.', 'error');
        }
    };

    const submitDecision = async (action) => {
        setDecisionError('');
        if (action === 'reject' && !feedback.trim()) {
            setDecisionError('Please provide feedback describing what the AI should revise.');
            return;
        }

        setIsSubmitting(true);
        try {
            const response = await api.post(`/blogs/${id}/decision`, { action, feedback });
            if (action === 'approve') {
                showToast('Blog approved and published!', 'success');
                navigate('/admin/blogs');
            } else {
                setBlog(response.data);
                setFeedback('');
                showToast(`Draft updated to Revision ${response.data.revisionCount || ''}!`, 'info');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } catch (err) {
            console.error('Error submitting decision:', err);
            setDecisionError(err.response?.data?.error || 'Failed to submit decision. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-6 animate-pulse">
                <div className="h-5 bg-slate-200 rounded w-32" />
                <div className="h-9 bg-slate-200 rounded w-2/3" />
                <div className="h-40 bg-white rounded-2xl border border-slate-200" />
                <div className="h-64 bg-white rounded-2xl border border-slate-200" />
            </div>
        );
    }

    if (error || !blog) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-16 text-center">
                <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                    <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-3" />
                    <h2 className="font-display text-xl font-bold text-slate-900 mb-2">Blog Not Found</h2>
                    <p className="text-sm text-slate-500 mb-6">{error || 'This blog draft does not exist.'}</p>
                    <button
                        type="button"
                        onClick={() => navigate('/admin/blogs')}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-semibold"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Blog Studio
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <button
                type="button"
                onClick={() => navigate('/admin/blogs')}
                className="text-slate-500 hover:text-slate-900 text-sm font-medium inline-flex items-center gap-1.5 mb-6"
            >
                <ArrowLeft className="h-4 w-4" /> Back to AI Blog Studio
            </button>

            {/* Title & Status */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
                <div>
                    <h1 className="font-display text-3xl font-extrabold text-slate-900 leading-tight">
                        {blog.seoTitle || blog.topic}
                    </h1>
                    <p className="text-sm text-slate-500 mt-1.5">Topic: {blog.topic}</p>
                </div>
                {blog.status === 'published' ? (
                    <span className="self-start text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-full whitespace-nowrap">
                        Published
                    </span>
                ) : (
                    <span className="self-start text-xs font-semibold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full whitespace-nowrap">
                        Awaiting Review &middot; Rev {blog.revisionCount || 1}
                    </span>
                )}
            </div>

            {/* SEO Metadata */}
            <div className="bg-white shadow-sm rounded-2xl border border-slate-200/80 p-6 mb-6">
                <h2 className="font-display text-base font-bold text-slate-900 mb-4">SEO Metadata</h2>
                <div className="space-y-3 text-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                            <span className="font-semibold text-slate-700">SEO Title: </span>
                            <span className="text-slate-600">{blog.seoTitle || '—'}</span>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0">
                            {(blog.seoTitle || '').length}/60 chars
                        </span>
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div>
                            <span className="font-semibold text-slate-700">Meta Description: </span>
                            <span className="text-slate-600">{blog.metaDescription || '—'}</span>
                        </div>
                        <span className="text-xs text-slate-400 shrink-0">
                            {(blog.metaDescription || '').length}/155 chars
                        </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <div>
                            <span className="font-semibold text-slate-700">URL Slug: </span>
                            <code className="text-xs bg-slate-100 px-2 py-0.5 rounded text-indigo-700">
                                /{blog.slug}
                            </code>
                        </div>
                        <button
                            type="button"
                            onClick={() => handleCopy(`/${blog.slug}`, 'Slug')}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-indigo-600"
                        >
                            <Copy className="h-3.5 w-3.5" /> Copy
                        </button>
                    </div>
                </div>
            </div>

            {/* Outline */}
            <div className="bg-white shadow-sm rounded-2xl border border-slate-200/80 p-6 mb-6">
                <h2 className="font-display text-base font-bold text-slate-900 mb-3">Article Outline</h2>
                <MarkdownViewer content={blog.outline} />
            </div>

            {/* Draft */}
            <div className="bg-white shadow-sm rounded-2xl border border-slate-200/80 p-6 mb-6">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                    <h2 className="font-display text-base font-bold text-slate-900">Article Draft</h2>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowRaw((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                            {showRaw ? <FileText className="h-3.5 w-3.5" /> : <Code2 className="h-3.5 w-3.5" />}
                            {showRaw ? 'Formatted View' : 'Raw Markdown'}
                        </button>
                        <button
                            type="button"
                            onClick={() => handleCopy(blog.draft, 'Article Markdown')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                        >
                            <Copy className="h-3.5 w-3.5" /> Copy Markdown
                        </button>
                    </div>
                </div>

                {showRaw ? (
                    <pre className="whitespace-pre-wrap font-mono text-xs text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-200 overflow-x-auto">
                        {blog.draft}
                    </pre>
                ) : (
                    <MarkdownViewer content={blog.draft} />
                )}
            </div>

            {/* Decision Panel */}
            {blog.status !== 'published' && (
                <div className="bg-white shadow-sm rounded-2xl border border-slate-200/80 p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                        <h2 className="font-display text-base font-bold text-slate-900">Editorial Decision</h2>
                        <span className="text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-0.5 rounded-full">
                            Current: Revision {blog.revisionCount || 1}
                        </span>
                    </div>
                    <p className="text-xs text-slate-500 mb-4">
                        Approve to publish immediately, or describe what needs to change to regenerate a new draft.
                    </p>

                    {decisionError && (
                        <div className="mb-4 flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
                            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                            <span>{decisionError}</span>
                        </div>
                    )}

                    <textarea
                        rows={3}
                        placeholder="Feedback for AI regeneration (required when rejecting)..."
                        className="block w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 px-3.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 mb-4"
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                    />
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            onClick={() => submitDecision('approve')}
                            disabled={isSubmitting}
                            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                        >
                            <Check className="h-4 w-4" /> Approve &amp; Publish
                        </button>
                        <button
                            type="button"
                            onClick={() => submitDecision('reject')}
                            disabled={isSubmitting}
                            className="px-5 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center gap-2 transition-colors disabled:opacity-50"
                        >
                            <RotateCcw className="h-4 w-4" />
                            {isSubmitting ? 'Regenerating...' : 'Reject & Regenerate'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BlogReview;
