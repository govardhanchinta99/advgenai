import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wand2, Eye, Sparkles, FileCheck2, Clock, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { ShopContext } from '../context/shopContextDef';
import AdminHeader from '../components/AdminHeader';

const SAMPLE_TOPICS = [
    'Best noise-cancelling headphones for remote work',
    'How to build an ergonomic home office on a budget',
    'Essential gear for minimalist daily commuting',
];

const BlogAdmin = () => {
    const { showToast } = useContext(ShopContext);
    const [topic, setTopic] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [inReview, setInReview] = useState([]);
    const [published, setPublished] = useState([]);
    const [activeTab, setActiveTab] = useState('in_review');
    const navigate = useNavigate();

    const fetchBlogs = async () => {
        try {
            setLoading(true);
            setError('');
            const [r1, r2] = await Promise.all([
                api.get('/blogs?status=in_review'),
                api.get('/blogs?status=published'),
            ]);
            setInReview(Array.isArray(r1.data) ? r1.data : []);
            setPublished(Array.isArray(r2.data) ? r2.data : []);
        } catch (err) {
            console.error('Error fetching blogs:', err);
            setError('Could not load blog drafts. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const handleGenerate = async (e) => {
        e.preventDefault();
        if (!topic.trim()) return;

        setIsGenerating(true);
        setError('');
        try {
            const response = await api.post('/blogs/generate', { topic: topic.trim() });
            setTopic('');
            showToast('Blog draft generated! Ready for your review.', 'success');
            navigate(`/admin/blogs/${response.data._id}/review`);
        } catch (err) {
            console.error('Error generating blog:', err);
            setError(err.response?.data?.error || 'Failed to generate blog draft.');
            showToast('Failed to generate blog.', 'error');
        } finally {
            setIsGenerating(false);
        }
    };

    const currentBlogs = activeTab === 'in_review' ? inReview : published;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <AdminHeader
                title="AI Blog Studio"
                subtitle="Generate SEO-ready articles with an AI outline, draft, and human-in-the-loop review workflow."
            />

            {error && (
                <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Generate Card */}
            <form
                onSubmit={handleGenerate}
                className="bg-white shadow-sm rounded-2xl border border-slate-200/80 p-6 mb-8"
            >
                <div className="flex items-center gap-2 text-xs font-semibold text-indigo-600 uppercase tracking-wide mb-2">
                    <Sparkles className="h-3.5 w-3.5" />
                    New Article Draft
                </div>
                <label htmlFor="blog-topic" className="block text-sm font-semibold text-slate-900 mb-2">
                    What topic should ShopMATE write about?
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                    <input
                        id="blog-topic"
                        type="text"
                        required
                        placeholder="e.g., Best budget wireless earbuds in 2026"
                        className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={isGenerating || !topic.trim()}
                        className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <Wand2 className="h-4 w-4" />
                        {isGenerating ? 'Drafting with AI...' : 'Generate Draft'}
                    </button>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-xs text-slate-400 font-medium">Ideas:</span>
                    {SAMPLE_TOPICS.map((sample) => (
                        <button
                            key={sample}
                            type="button"
                            onClick={() => setTopic(sample)}
                            className="px-3 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-xs font-medium transition-colors"
                        >
                            {sample}
                        </button>
                    ))}
                </div>
            </form>

            {/* Status Tabs */}
            <div className="flex items-center gap-2 mb-4">
                <button
                    type="button"
                    onClick={() => setActiveTab('in_review')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                        activeTab === 'in_review'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    <Clock className="h-4 w-4" />
                    Awaiting Review
                    <span className="px-2 py-0.5 rounded-full bg-white text-xs font-bold">{inReview.length}</span>
                </button>
                <button
                    type="button"
                    onClick={() => setActiveTab('published')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                        activeTab === 'published'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                >
                    <FileCheck2 className="h-4 w-4" />
                    Published
                    <span className="px-2 py-0.5 rounded-full bg-white text-xs font-bold">{published.length}</span>
                </button>
            </div>

            {/* Blogs Table */}
            <div className="bg-white shadow-sm rounded-2xl overflow-hidden border border-slate-200/80">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Topic
                                </th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    SEO Title
                                </th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Revision
                                </th>
                                <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">
                                        Loading blog posts...
                                    </td>
                                </tr>
                            ) : currentBlogs.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-10 text-center text-sm text-slate-400">
                                        {activeTab === 'in_review'
                                            ? 'No drafts awaiting review. Generate one above!'
                                            : 'No published blogs yet.'}
                                    </td>
                                </tr>
                            ) : (
                                currentBlogs.map((blog) => (
                                    <tr key={blog._id} className="hover:bg-slate-50/70 transition-colors">
                                        <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                                            {blog.topic}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {blog.seoTitle || '—'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                                                Rev {blog.revisionCount || 1}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <button
                                                type="button"
                                                onClick={() => navigate(`/admin/blogs/${blog._id}/review`)}
                                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors"
                                            >
                                                <Eye className="h-3.5 w-3.5" />
                                                {activeTab === 'in_review' ? 'Review' : 'View'}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default BlogAdmin;
