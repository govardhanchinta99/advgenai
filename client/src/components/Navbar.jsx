import React, { useContext, useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
    ShoppingCart,
    Search,
    Menu,
    X,
    LogOut,
    Sparkles,
    ShoppingBag,
    LayoutDashboard,
    PenTool,
    Store,
} from 'lucide-react';
import { ShopContext } from '../context/shopContextDef';

const Navbar = () => {
    const { cart, user, isLoggedIn, isAdmin, clearSession } = useContext(ShopContext);
    const [searchTerm, setSearchTerm] = useState('');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (location.pathname === '/semantic-search') {
            const q = new URLSearchParams(location.search).get('q') || '';
            setSearchTerm(q);
        }
    }, [location.pathname, location.search]);

    useEffect(() => {
        setMobileMenuOpen(false);
    }, [location.pathname, location.search]);

    const handleSearch = (e) => {
        e.preventDefault();
        const trimmed = searchTerm.trim();
        if (trimmed) {
            navigate(`/semantic-search?q=${encodeURIComponent(trimmed)}`);
            setMobileMenuOpen(false);
        } else {
            navigate('/semantic-search');
        }
    };

    const handleLogout = () => {
        clearSession();
        navigate('/logout');
    };

    const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    const isActive = (path) =>
        location.pathname === path || (path !== '/home' && location.pathname.startsWith(path));

    const navLinkClass = (path) =>
        `inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
            isActive(path)
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
        }`;

    return (
        <nav className="bg-white/90 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center gap-4">
                    {/* Brand */}
                    <Link
                        to="/home"
                        className="flex-shrink-0 flex items-center gap-2.5 group"
                    >
                        <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-sm group-hover:bg-indigo-600 transition-colors">
                            <ShoppingBag className="h-5 w-5" />
                        </div>
                        <span className="font-display font-extrabold text-xl tracking-tight text-slate-900">
                            Shop<span className="text-indigo-600">MATE</span>
                        </span>
                    </Link>

                    {/* Desktop AI Search Bar */}
                    <form
                        onSubmit={handleSearch}
                        className="hidden md:flex flex-1 max-w-lg relative items-center"
                    >
                        <Search className="absolute left-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                        <input
                            type="text"
                            placeholder="Try AI search: e.g. 'quiet headphones for travel'..."
                            aria-label="Search products with AI"
                            className="w-full pl-10 pr-24 py-2 text-sm border border-slate-200 rounded-full bg-slate-50/80 text-slate-900 placeholder-slate-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {searchTerm && (
                            <button
                                type="button"
                                onClick={() => setSearchTerm('')}
                                aria-label="Clear search"
                                className="absolute right-20 text-slate-400 hover:text-slate-600 p-1"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                        <button
                            type="submit"
                            className="absolute right-1.5 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 hover:bg-indigo-600 text-white text-xs font-semibold transition-colors"
                        >
                            <Sparkles className="h-3 w-3" />
                            AI Search
                        </button>
                    </form>

                    {/* Desktop Nav Actions */}
                    <div className="hidden md:flex items-center gap-1.5">
                        <Link to="/home" className={navLinkClass('/home')}>
                            <Store className="h-4 w-4" />
                            Shop
                        </Link>

                        {isAdmin && (
                            <>
                                <Link to="/admin" className={navLinkClass('/admin')}>
                                    <LayoutDashboard className="h-4 w-4" />
                                    Inventory
                                </Link>
                                <Link to="/admin/blogs" className={navLinkClass('/admin/blogs')}>
                                    <PenTool className="h-4 w-4" />
                                    Blog AI
                                </Link>
                            </>
                        )}

                        {isLoggedIn && (
                            <Link
                                to="/cart"
                                aria-label="Shopping cart"
                                className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                                    isActive('/cart')
                                        ? 'bg-slate-100 text-slate-900'
                                        : 'text-slate-700 hover:text-slate-900 hover:bg-slate-50'
                                }`}
                            >
                                <ShoppingCart className="h-4 w-4" />
                                <span>Cart</span>
                                {cartCount > 0 && (
                                    <span className="ml-0.5 bg-indigo-600 text-white text-xs font-bold rounded-full min-w-[20px] h-5 px-1.5 flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                        )}

                        {isLoggedIn ? (
                            <div className="flex items-center gap-2 pl-2 ml-1 border-l border-slate-200">
                                <div className="hidden lg:flex items-center gap-2 px-2.5 py-1 rounded-full bg-slate-100 text-xs font-medium text-slate-700">
                                    <span className="h-5 w-5 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold uppercase text-[11px]">
                                        {(user?.name || user?.email || 'U')[0]}
                                    </span>
                                    <span className="max-w-[100px] truncate">{user?.name || 'Account'}</span>
                                    {isAdmin && (
                                        <span className="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-semibold uppercase">
                                            Admin
                                        </span>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                >
                                    <LogOut className="h-4 w-4" />
                                    <span>Logout</span>
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="ml-2 px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-indigo-600 transition-colors"
                            >
                                Sign In
                            </Link>
                        )}
                    </div>

                    {/* Mobile Right Controls */}
                    <div className="flex md:hidden items-center gap-2">
                        {isLoggedIn && (
                            <Link
                                to="/cart"
                                aria-label="Shopping cart"
                                className="relative p-2 rounded-lg text-slate-700 hover:bg-slate-100"
                            >
                                <ShoppingCart className="h-5 w-5" />
                                {cartCount > 0 && (
                                    <span className="absolute -top-0.5 -right-0.5 bg-indigo-600 text-white text-[10px] font-bold rounded-full h-4 w-4 flex items-center justify-center">
                                        {cartCount}
                                    </span>
                                )}
                            </Link>
                        )}
                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((prev) => !prev)}
                            aria-label="Toggle navigation menu"
                            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
                        >
                            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Search + Drawer */}
                {mobileMenuOpen && (
                    <div className="md:hidden pb-4 pt-2 border-t border-slate-100 space-y-3">
                        <form onSubmit={handleSearch} className="relative flex items-center">
                            <Search className="absolute left-3 h-4 w-4 text-slate-400 pointer-events-none" />
                            <input
                                type="text"
                                placeholder="AI Search products..."
                                className="w-full pl-9 pr-24 py-2 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:outline-none focus:bg-white focus:border-indigo-500"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button
                                type="submit"
                                className="absolute right-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                            >
                                <Sparkles className="h-3 w-3" />
                                Search
                            </button>
                        </form>

                        <div className="flex flex-col gap-1">
                            <Link to="/home" className={navLinkClass('/home')}>
                                <Store className="h-4 w-4" />
                                Shop Catalog
                            </Link>
                            <Link to="/semantic-search" className={navLinkClass('/semantic-search')}>
                                <Sparkles className="h-4 w-4" />
                                AI Semantic Search
                            </Link>
                            {isAdmin && (
                                <>
                                    <Link to="/admin" className={navLinkClass('/admin')}>
                                        <LayoutDashboard className="h-4 w-4" />
                                        Inventory Dashboard
                                    </Link>
                                    <Link to="/admin/blogs" className={navLinkClass('/admin/blogs')}>
                                        <PenTool className="h-4 w-4" />
                                        AI Blog Studio
                                    </Link>
                                </>
                            )}
                            {isLoggedIn ? (
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-600 hover:bg-rose-50 text-left"
                                >
                                    <LogOut className="h-4 w-4" />
                                    Logout ({user?.name || user?.email})
                                </button>
                            ) : (
                                <Link to="/login" className={navLinkClass('/login')}>
                                    Sign In
                                </Link>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
