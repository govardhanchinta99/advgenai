import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Sparkles, ShieldCheck, MessageSquare } from 'lucide-react';

const Footer = () => {
    return (
        <footer className="bg-white border-t border-slate-200 mt-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div>
                        <Link to="/home" className="inline-flex items-center gap-2">
                            <div className="h-8 w-8 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                                <ShoppingBag className="h-4 w-4" />
                            </div>
                            <span className="font-display font-extrabold text-lg text-slate-900">
                                Shop<span className="text-indigo-600">MATE</span>
                            </span>
                        </Link>
                        <p className="text-sm text-slate-500 mt-2 max-w-md">
                            Smart e-commerce powered by AI semantic search, automated order assistance, and instant policy help.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-6 text-sm text-slate-600">
                        <Link to="/home" className="hover:text-slate-900 transition-colors">
                            Catalog
                        </Link>
                        <Link to="/semantic-search" className="inline-flex items-center gap-1 hover:text-indigo-600 transition-colors">
                            <Sparkles className="h-3.5 w-3.5" /> AI Search
                        </Link>
                        <Link to="/cart" className="hover:text-slate-900 transition-colors">
                            Shopping Cart
                        </Link>
                    </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-400">
                    <p>&copy; {new Date().getFullYear()} ShopMATE. All rights reserved.</p>
                    <div className="flex items-center gap-4">
                        <span className="inline-flex items-center gap-1">
                            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                            30-Day Return Guarantee
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <MessageSquare className="h-3.5 w-3.5 text-indigo-500" />
                            24/7 AI Support Chat
                        </span>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
