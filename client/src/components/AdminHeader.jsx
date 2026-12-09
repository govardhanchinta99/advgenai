import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, PenTool } from 'lucide-react';

const AdminHeader = ({ title, subtitle, action }) => {
    const location = useLocation();
    const isBlogs = location.pathname.startsWith('/admin/blogs');

    return (
        <div className="mb-8 space-y-5">
            <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
                <Link
                    to="/admin"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                        !isBlogs
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <LayoutDashboard className="h-4 w-4" />
                    Inventory &amp; Products
                </Link>
                <Link
                    to="/admin/blogs"
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                        isBlogs
                            ? 'bg-slate-900 text-white shadow-sm'
                            : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                >
                    <PenTool className="h-4 w-4" />
                    AI Blog Studio
                </Link>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl font-extrabold text-slate-900">{title}</h1>
                    {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
                </div>
                {action && <div className="shrink-0">{action}</div>}
            </div>
        </div>
    );
};

export default AdminHeader;
