import React, { useContext, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, SlidersHorizontal, RefreshCw, AlertCircle, X, ArrowRight } from 'lucide-react';
import { ShopContext } from '../context/shopContextDef';
import ProductCard from '../components/ProductCard';

const Home = () => {
    const { products, loading, productsError, fetchProducts } = useContext(ShopContext);
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [keyword, setKeyword] = useState('');
    const [sortBy, setSortBy] = useState('featured');
    const [inStockOnly, setInStockOnly] = useState(false);

    const categories = useMemo(() => {
        const counts = new Map();
        products.forEach((p) => {
            const cat = (p.category || 'Other').trim();
            counts.set(cat, (counts.get(cat) || 0) + 1);
        });
        const sorted = Array.from(counts.keys()).sort((a, b) => a.localeCompare(b));
        return [
            { name: 'All', count: products.length },
            ...sorted.map((name) => ({ name, count: counts.get(name) })),
        ];
    }, [products]);

    const filteredProducts = useMemo(() => {
        const normalizedKeyword = keyword.trim().toLowerCase();

        const list = products.filter((p) => {
            if (selectedCategory !== 'All' && (p.category || 'Other').trim() !== selectedCategory) {
                return false;
            }
            if (inStockOnly && !((p.stock ?? 0) > 0)) {
                return false;
            }
            if (normalizedKeyword) {
                const hay = `${p.name || ''} ${p.description || ''} ${p.category || ''}`.toLowerCase();
                if (!hay.includes(normalizedKeyword)) return false;
            }
            return true;
        });

        if (sortBy === 'price-asc') {
            return [...list].sort((a, b) => Number(a.price) - Number(b.price));
        }
        if (sortBy === 'price-desc') {
            return [...list].sort((a, b) => Number(b.price) - Number(a.price));
        }
        if (sortBy === 'name-asc') {
            return [...list].sort((a, b) => (a.name || '').localeCompare(b.name || ''));
        }
        return list;
    }, [products, selectedCategory, keyword, sortBy, inStockOnly]);

    const hasActiveFilters = selectedCategory !== 'All' || keyword.trim() !== '' || sortBy !== 'featured' || inStockOnly;

    const resetFilters = () => {
        setSelectedCategory('All');
        setKeyword('');
        setSortBy('featured');
        setInStockOnly(false);
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Hero Section */}
            <section className="relative bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white overflow-hidden">
                <div className="absolute -top-24 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-10 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 relative z-10">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold mb-4">
                            <Sparkles className="h-3.5 w-3.5" />
                            Curated Essentials &amp; AI-Assisted Shopping
                        </div>
                        <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight mb-4 leading-tight">
                            Thoughtfully picked gear for everyday life.
                        </h1>
                        <p className="text-base sm:text-lg text-slate-300 mb-7 max-w-2xl leading-relaxed">
                            Explore tech, workspace upgrades, and home favorites. Not sure what to call it? Try our AI Search to describe what you need in plain English.
                        </p>
                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={() => document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' })}
                                className="px-6 py-3 rounded-xl bg-white text-slate-900 font-semibold text-sm hover:bg-indigo-50 transition-colors inline-flex items-center gap-2 shadow-sm"
                            >
                                Browse Catalog <ArrowRight className="h-4 w-4" />
                            </button>
                            <Link
                                to="/semantic-search"
                                className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 font-semibold text-sm transition-colors inline-flex items-center gap-2"
                            >
                                <Sparkles className="h-4 w-4 text-indigo-300" /> Try AI Search
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* Main Catalog */}
            <section id="catalog" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {/* Filter & Search Toolbar */}
                <div className="bg-white rounded-2xl border border-slate-200/80 p-4 mb-6 shadow-sm space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                        {/* Quick Local Filter */}
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <input
                                type="text"
                                value={keyword}
                                onChange={(e) => setKeyword(e.target.value)}
                                placeholder="Filter catalog by name or keyword..."
                                aria-label="Filter catalog"
                                className="w-full pl-10 pr-9 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                            />
                            {keyword && (
                                <button
                                    type="button"
                                    onClick={() => setKeyword('')}
                                    aria-label="Clear filter"
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>

                        {/* Sort & Availability Controls */}
                        <div className="flex flex-wrap items-center gap-3">
                            <label className="inline-flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-100/70">
                                <input
                                    type="checkbox"
                                    checked={inStockOnly}
                                    onChange={(e) => setInStockOnly(e.target.checked)}
                                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                                <span>In stock only</span>
                            </label>

                            <div className="flex items-center gap-2">
                                <SlidersHorizontal className="h-4 w-4 text-slate-400 hidden sm:block" />
                                <select
                                    aria-label="Sort products"
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="text-sm rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 cursor-pointer"
                                >
                                    <option value="featured">Sort: Featured</option>
                                    <option value="price-asc">Price: Low to High</option>
                                    <option value="price-desc">Price: High to Low</option>
                                    <option value="name-asc">Name: A to Z</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Category Pills */}
                    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                        {categories.map((cat) => {
                            const active = selectedCategory === cat.name;
                            return (
                                <button
                                    key={cat.name}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat.name)}
                                    className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all inline-flex items-center gap-1.5 ${
                                        active
                                            ? 'bg-slate-900 text-white shadow-sm'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-slate-900'
                                    }`}
                                >
                                    <span>{cat.name}</span>
                                    <span
                                        className={`text-[11px] px-1.5 py-0.5 rounded-full ${
                                            active ? 'bg-white/20 text-white' : 'bg-white text-slate-500'
                                        }`}
                                    >
                                        {cat.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Error State */}
                {productsError && (
                    <div className="mb-8 rounded-2xl bg-rose-50 border border-rose-200 p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-rose-600 mt-0.5 shrink-0" />
                            <div>
                                <h3 className="font-semibold text-rose-900 text-sm">Could not load products</h3>
                                <p className="text-sm text-rose-700 mt-0.5">{productsError}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => fetchProducts()}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors shrink-0"
                        >
                            <RefreshCw className="h-4 w-4" /> Retry
                        </button>
                    </div>
                )}

                {/* Loading Skeletons */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {Array.from({ length: 8 }).map((_, idx) => (
                            <div
                                key={idx}
                                className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden animate-pulse"
                            >
                                <div className="aspect-square bg-slate-200" />
                                <div className="p-4 space-y-3">
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                    <div className="h-3 bg-slate-100 rounded w-full" />
                                    <div className="h-9 bg-slate-200 rounded-xl w-full mt-2" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <>
                        {/* Results Header */}
                        <div className="flex items-center justify-between mb-4 text-sm text-slate-500">
                            <span>
                                Showing <strong className="text-slate-900">{filteredProducts.length}</strong>{' '}
                                {filteredProducts.length === 1 ? 'product' : 'products'}
                            </span>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="text-indigo-600 hover:text-indigo-700 font-semibold text-xs sm:text-sm"
                                >
                                    Reset all filters
                                </button>
                            )}
                        </div>

                        {/* Product Grid */}
                        {filteredProducts.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {filteredProducts.map((product) => (
                                    <ProductCard key={product._id} product={product} />
                                ))}
                            </div>
                        ) : (
                            !productsError && (
                                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center">
                                    <p className="font-display text-lg font-bold text-slate-900 mb-1">
                                        No matching products found
                                    </p>
                                    <p className="text-sm text-slate-500 mb-6">
                                        Try clearing your filters or search using our AI Semantic Search.
                                    </p>
                                    <div className="flex flex-wrap justify-center gap-3">
                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                onClick={resetFilters}
                                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-semibold"
                                            >
                                                Clear Filters
                                            </button>
                                        )}
                                        {keyword.trim() && (
                                            <Link
                                                to={`/semantic-search?q=${encodeURIComponent(keyword.trim())}`}
                                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                                            >
                                                <Sparkles className="h-4 w-4" /> Search &ldquo;{keyword.trim()}&rdquo; with AI
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            )
                        )}
                    </>
                )}
            </section>
        </div>
    );
};

export default Home;
