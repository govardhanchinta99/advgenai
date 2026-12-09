import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Sparkles, Search, AlertCircle, ArrowLeft } from 'lucide-react';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';

const SAMPLE_QUERIES = [
    'quiet headphones for flights and commuting',
    'ergonomic setup for long desk work',
    'outdoor waterproof portable audio',
    'eco-friendly kitchen essentials',
];

const SemanticSearch = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const query = (new URLSearchParams(location.search).get('q') || '').trim();

    const [inputQuery, setInputQuery] = useState(query);
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        setInputQuery(query);
    }, [query]);

    useEffect(() => {
        let active = true;
        const fetchResults = async () => {
            if (!query) {
                setResults([]);
                setLoading(false);
                setError('');
                return;
            }
            setLoading(true);
            setError('');
            try {
                const response = await api.get(`/products/search/semantic?q=${encodeURIComponent(query)}`);
                if (active) {
                    setResults(Array.isArray(response.data) ? response.data : []);
                }
            } catch (err) {
                console.error('Error fetching semantic search results:', err);
                if (active) {
                    setError(
                        err.response?.data?.message ||
                            'Semantic search is temporarily unavailable. Try browsing the catalog directly.'
                    );
                    setResults([]);
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        fetchResults();
        return () => {
            active = false;
        };
    }, [query]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = inputQuery.trim();
        if (trimmed) {
            navigate(`/semantic-search?q=${encodeURIComponent(trimmed)}`);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <Link
                    to="/home"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 mb-6"
                >
                    <ArrowLeft className="h-4 w-4" /> Back to Catalog
                </Link>

                {/* Search Header Card */}
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 mb-8">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold mb-3">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI-Powered Semantic Search
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                        {query ? `Matches for "${query}"` : 'Search by meaning, not just keywords'}
                    </h1>
                    <p className="text-sm text-slate-500 mb-5">
                        Describe what you&apos;re looking for, how you&apos;ll use it, or the problem you want to solve.
                    </p>

                    <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={inputQuery}
                                onChange={(e) => setInputQuery(e.target.value)}
                                placeholder="e.g., comfortable chair for working from home..."
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            />
                        </div>
                        <button
                            type="submit"
                            className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2"
                        >
                            <Sparkles className="h-4 w-4" /> Search
                        </button>
                    </form>

                    {/* Sample Prompts */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        <span className="text-xs text-slate-400 font-medium">Try:</span>
                        {SAMPLE_QUERIES.map((sample) => (
                            <button
                                key={sample}
                                type="button"
                                onClick={() => navigate(`/semantic-search?q=${encodeURIComponent(sample)}`)}
                                className="px-3 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-600 text-xs font-medium transition-colors"
                            >
                                {sample}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Error State */}
                {error && (
                    <div className="mb-8 rounded-2xl bg-rose-50 border border-rose-200 p-5 flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                            <h3 className="text-sm font-semibold text-rose-900">Search Error</h3>
                            <p className="text-sm text-rose-700 mt-0.5">{error}</p>
                        </div>
                    </div>
                )}

                {/* Loading Skeletons */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {Array.from({ length: 4 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
                            >
                                <div className="aspect-square bg-slate-200" />
                                <div className="p-4 space-y-3">
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                    <div className="h-3 bg-slate-100 rounded w-full" />
                                    <div className="h-9 bg-slate-200 rounded-xl w-full" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : query && !error && results.length === 0 ? (
                    <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
                        <p className="font-display text-lg font-bold text-slate-900 mb-1">
                            No matching products found
                        </p>
                        <p className="text-sm text-slate-500 mb-6">
                            Try rephrasing your description or browse the full store catalog.
                        </p>
                        <Link
                            to="/home"
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
                        >
                            Browse All Products
                        </Link>
                    </div>
                ) : (
                    results.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {results.map((product) => (
                                <ProductCard key={product._id} product={product} showScore />
                            ))}
                        </div>
                    )
                )}
            </div>
        </div>
    );
};

export default SemanticSearch;
