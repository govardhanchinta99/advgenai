import React from 'react';
import { ShoppingBag, Sparkles, ShieldCheck, Truck } from 'lucide-react';

const AuthShell = ({ title, subtitle, children }) => {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
            {/* Left Brand Panel */}
            <div className="hidden lg:flex lg:w-5/12 xl:w-1/2 bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white p-12 flex-col justify-between relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-violet-500/15 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-white/10 backdrop-blur border border-white/15 flex items-center justify-center">
                        <ShoppingBag className="h-5 w-5 text-indigo-300" />
                    </div>
                    <span className="font-display font-extrabold text-2xl tracking-tight">
                        Shop<span className="text-indigo-400">MATE</span>
                    </span>
                </div>

                <div className="relative z-10 max-w-md space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-semibold">
                        <Sparkles className="h-3.5 w-3.5" />
                        AI-Powered Shopping Experience
                    </div>
                    <h2 className="font-display text-4xl font-extrabold leading-tight">
                        Discover products effortlessly, shop with confidence.
                    </h2>
                    <p className="text-slate-300 text-base leading-relaxed">
                        Find exactly what you need using natural-language AI search, get instant answers on orders &amp; returns, and enjoy seamless checkout.
                    </p>

                    <div className="grid grid-cols-1 gap-3 pt-4">
                        <div className="flex items-center gap-3 text-sm text-slate-200">
                            <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                                <Sparkles className="h-4 w-4 text-indigo-300" />
                            </div>
                            <span>Semantic AI Search understands what you mean</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-200">
                            <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                                <Truck className="h-4 w-4 text-emerald-300" />
                            </div>
                            <span>Live order tracking &amp; instant support chat</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm text-slate-200">
                            <div className="h-8 w-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0">
                                <ShieldCheck className="h-4 w-4 text-sky-300" />
                            </div>
                            <span>30-day hassle-free returns &amp; buyer protection</span>
                        </div>
                    </div>
                </div>

                <p className="relative z-10 text-xs text-slate-400">
                    &copy; {new Date().getFullYear()} ShopMATE. Smart E-Commerce Platform.
                </p>
            </div>

            {/* Right Form Panel */}
            <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200/80 p-7 sm:p-9">
                    {/* Mobile Brand Header */}
                    <div className="flex lg:hidden items-center justify-center gap-2 mb-6">
                        <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                            <ShoppingBag className="h-5 w-5" />
                        </div>
                        <span className="font-display font-extrabold text-2xl tracking-tight text-slate-900">
                            Shop<span className="text-indigo-600">MATE</span>
                        </span>
                    </div>

                    <div className="mb-6 text-center lg:text-left">
                        <h1 className="font-display text-2xl font-bold text-slate-900">{title}</h1>
                        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
                    </div>

                    {children}
                </div>
            </div>
        </div>
    );
};

export default AuthShell;
