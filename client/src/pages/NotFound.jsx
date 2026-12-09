import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft } from 'lucide-react';

const NotFound = () => {
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
            <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-sm p-10 text-center">
                <div className="h-14 w-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-5">
                    <Compass className="h-7 w-7" />
                </div>
                <h1 className="font-display text-3xl font-extrabold text-slate-900 mb-2">Page not found</h1>
                <p className="text-sm text-slate-500 mb-7">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved.
                </p>
                <Link
                    to="/home"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" /> Back to ShopMATE
                </Link>
            </div>
        </div>
    );
};

export default NotFound;
