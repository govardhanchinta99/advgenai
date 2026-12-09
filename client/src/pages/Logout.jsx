import React, { useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { ShopContext } from '../context/shopContextDef';

const Logout = () => {
    const navigate = useNavigate();
    const { clearSession } = useContext(ShopContext);

    useEffect(() => {
        clearSession();
        const timeout = setTimeout(() => {
            navigate('/login', { replace: true });
        }, 1200);
        return () => clearTimeout(timeout);
    }, [clearSession, navigate]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
            <div className="max-w-md w-full bg-white border border-slate-200/80 shadow-sm rounded-2xl p-8 text-center">
                <div className="h-12 w-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="h-6 w-6" />
                </div>
                <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">Signed out safely</h1>
                <p className="text-sm text-slate-500 mb-6">
                    You have been logged out of your ShopMATE account. Redirecting to sign in...
                </p>
                <Link
                    to="/login"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-sm font-semibold transition-colors"
                >
                    Sign In Again <ArrowRight className="h-4 w-4" />
                </Link>
            </div>
        </div>
    );
};

export default Logout;
