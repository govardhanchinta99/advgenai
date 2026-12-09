import React, { useState, useEffect, useContext, useMemo } from 'react';
import {
    Trash2,
    Edit,
    Plus,
    X,
    Wand2,
    Camera,
    Search,
    Package,
    AlertTriangle,
    Layers,
    AlertCircle,
    Upload,
} from 'lucide-react';
import api from '../utils/api';
import { ShopContext } from '../context/shopContextDef';
import AdminHeader from '../components/AdminHeader';
import ProductImage from '../components/ProductImage';

const DEFAULT_CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Furniture', 'Home'];

const AdminDashboard = () => {
    const { showToast, fetchProducts: refreshStoreProducts } = useContext(ShopContext);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [isSaving, setIsSaving] = useState(false);
    const [modalError, setModalError] = useState('');
    const [isGeneratingDescription, setIsGeneratingDescription] = useState(false);
    const [isGeneratingFromImage, setIsGeneratingFromImage] = useState(false);
    const [imageFile, setImageFile] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        image: '',
    });

    const loadProducts = async () => {
        try {
            setLoading(true);
            const response = await api.get('/products');
            setProducts(Array.isArray(response.data) ? response.data : []);
        } catch (error) {
            console.error('Error fetching products:', error);
            showToast('Failed to load inventory.', 'error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') {
                setIsModalOpen(false);
                setDeleteTarget(null);
            }
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, []);

    const existingCategories = useMemo(() => {
        const set = new Set(DEFAULT_CATEGORIES);
        products.forEach((p) => {
            if (p.category) set.add(p.category.trim());
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b));
    }, [products]);

    const filteredProducts = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        return products.filter((p) => {
            if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
            if (q) {
                const hay = `${p.name || ''} ${p.category || ''} ${p.description || ''}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            return true;
        });
    }, [products, searchTerm, categoryFilter]);

    const stats = useMemo(() => {
        const totalUnits = products.reduce((acc, p) => acc + Number(p.stock || 0), 0);
        const lowOrOut = products.filter((p) => Number(p.stock || 0) <= 5).length;
        const categories = new Set(products.map((p) => p.category).filter(Boolean)).size;
        return { totalProducts: products.length, totalUnits, lowOrOut, categories };
    }, [products]);

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            await api.delete(`/products/${deleteTarget._id}`);
            showToast(`Deleted "${deleteTarget.name}".`, 'info');
            setDeleteTarget(null);
            await loadProducts();
            refreshStoreProducts();
        } catch (error) {
            console.error('Error deleting product:', error);
            showToast(error.response?.data?.message || 'Failed to delete product.', 'error');
        } finally {
            setIsDeleting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setModalError('');
        setIsSaving(true);
        try {
            const payload = {
                ...formData,
                price: Number(formData.price),
                stock: Number(formData.stock),
            };
            if (editingProduct) {
                await api.put(`/products/${editingProduct._id}`, payload);
                showToast(`Updated "${formData.name}".`, 'success');
            } else {
                await api.post('/products', payload);
                showToast(`Added "${formData.name}" to catalog.`, 'success');
            }
            setIsModalOpen(false);
            setEditingProduct(null);
            setImageFile(null);
            setFormData({ name: '', description: '', price: '', category: '', stock: '', image: '' });
            await loadProducts();
            refreshStoreProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            setModalError(error.response?.data?.message || 'Failed to save product. Please check your inputs.');
        } finally {
            setIsSaving(false);
        }
    };

    const generateDescription = async () => {
        if (!formData.name && !formData.category) {
            setModalError('Please enter a product name or category before generating a description.');
            return;
        }
        setModalError('');
        setIsGeneratingDescription(true);
        try {
            const response = await api.post('/products/generate-description', {
                name: formData.name,
                features: formData.category,
            });
            setFormData((prev) => ({ ...prev, description: response.data.description }));
            showToast('Generated description with AI.', 'success');
        } catch (error) {
            console.error('Error generating description:', error);
            setModalError(error.response?.data?.message || 'Failed to generate description with AI.');
        } finally {
            setIsGeneratingDescription(false);
        }
    };

    const generateDetailsFromImage = async () => {
        if (!imageFile) {
            setModalError('Please upload an image file first to use Snap & Sell.');
            return;
        }
        setModalError('');
        setIsGeneratingFromImage(true);
        const data = new FormData();
        data.append('image', imageFile);

        try {
            const response = await api.post('/products/generate-details-from-image', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const { name, description, category } = response.data.data || {};
            setFormData((prev) => ({
                ...prev,
                name: name || prev.name,
                description: description || prev.description,
                category: category || prev.category,
            }));
            showToast('Auto-filled product details from image!', 'success');
        } catch (error) {
            console.error('Error generating details:', error);
            setModalError('Failed to analyze image with AI. Please enter details manually.');
        } finally {
            setIsGeneratingFromImage(false);
        }
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onload = (ev) => {
                setFormData((prev) => ({ ...prev, image: ev.target.result }));
            };
            reader.readAsDataURL(file);
        }
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setImageFile(null);
        setModalError('');
        setFormData({
            name: product.name || '',
            description: product.description || '',
            price: product.price ?? '',
            category: product.category || '',
            stock: product.stock ?? 0,
            image: product.image || '',
        });
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setEditingProduct(null);
        setImageFile(null);
        setModalError('');
        setFormData({ name: '', description: '', price: '', category: '', stock: '', image: '' });
        setIsModalOpen(true);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <AdminHeader
                title="Inventory Dashboard"
                subtitle="Manage your store catalog, stock levels, and AI-generated listings."
                action={
                    <button
                        type="button"
                        onClick={openAddModal}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition-colors"
                    >
                        <Plus className="h-4 w-4" /> Add Product
                    </button>
                }
            />

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                        <span>Total Products</span>
                        <Package className="h-4 w-4 text-indigo-500" />
                    </div>
                    <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">{stats.totalProducts}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                        <span>Total Units</span>
                        <Layers className="h-4 w-4 text-emerald-500" />
                    </div>
                    <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">{stats.totalUnits}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                        <span>Low / Out Stock</span>
                        <AlertTriangle className="h-4 w-4 text-amber-500" />
                    </div>
                    <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">{stats.lowOrOut}</p>
                </div>
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
                    <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                        <span>Categories</span>
                        <Wand2 className="h-4 w-4 text-violet-500" />
                    </div>
                    <p className="font-display text-2xl font-extrabold text-slate-900 mt-2">{stats.categories}</p>
                </div>
            </div>

            {/* Table Filters */}
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 justify-between items-stretch sm:items-center">
                    <div className="relative flex-1 max-w-sm">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search products..."
                            className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                    </div>
                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        aria-label="Filter by category"
                        className="text-sm rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-slate-700 focus:outline-none focus:border-indigo-500 cursor-pointer"
                    >
                        <option value="All">All Categories</option>
                        {existingCategories.map((cat) => (
                            <option key={cat} value={cat}>
                                {cat}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Responsive Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Product
                                </th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Category
                                </th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Price
                                </th>
                                <th className="px-6 py-3.5 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Stock
                                </th>
                                <th className="px-6 py-3.5 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                                        Loading inventory...
                                    </td>
                                </tr>
                            ) : filteredProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-400">
                                        No products match your filter.
                                    </td>
                                </tr>
                            ) : (
                                filteredProducts.map((product) => {
                                    const stock = Number(product.stock || 0);
                                    return (
                                        <tr key={product._id} className="hover:bg-slate-50/70 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-11 w-11 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200/70">
                                                        <ProductImage
                                                            src={product.image}
                                                            alt={product.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="text-sm font-semibold text-slate-900 max-w-[220px] truncate">
                                                            {product.name}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                                                    {product.category}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-900">
                                                ${Number(product.price || 0).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span
                                                    className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                        stock === 0
                                                            ? 'bg-rose-50 text-rose-700'
                                                            : stock <= 5
                                                              ? 'bg-amber-50 text-amber-700'
                                                              : 'bg-emerald-50 text-emerald-700'
                                                    }`}
                                                >
                                                    {stock === 0 ? 'Out of stock' : `${stock} units`}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    type="button"
                                                    onClick={() => openEditModal(product)}
                                                    aria-label={`Edit ${product.name}`}
                                                    className="inline-flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors mr-1"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDeleteTarget(product)}
                                                    aria-label={`Delete ${product.name}`}
                                                    className="inline-flex items-center justify-center p-2 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            {deleteTarget && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-xl border border-slate-200 animate-slide-in">
                        <h3 className="font-display text-lg font-bold text-slate-900 mb-2">Delete Product?</h3>
                        <p className="text-sm text-slate-600 mb-6">
                            Are you sure you want to remove <strong>{deleteTarget.name}</strong>? This action cannot be undone.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setDeleteTarget(null)}
                                disabled={isDeleting}
                                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                disabled={isDeleting}
                                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60"
                            >
                                {isDeleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add / Edit Product Modal */}
            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto"
                    onClick={() => setIsModalOpen(false)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8 animate-slide-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100">
                            <div>
                                <h3 className="font-display text-lg font-bold text-slate-900">
                                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                                </h3>
                                <p className="text-xs text-slate-500">
                                    Upload a photo to auto-fill with AI or enter product details below.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                aria-label="Close modal"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
                                {modalError && (
                                    <div className="flex items-start gap-2.5 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-sm text-rose-700">
                                        <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                                        <span>{modalError}</span>
                                    </div>
                                )}

                                {/* Image Preview + Upload */}
                                <div className="flex flex-col sm:flex-row gap-4 items-center p-4 rounded-xl bg-slate-50 border border-slate-200/70">
                                    <div className="h-24 w-24 rounded-xl overflow-hidden bg-white border border-slate-200 shrink-0">
                                        <ProductImage
                                            src={formData.image}
                                            alt={formData.name || 'Preview'}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1 w-full space-y-2">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                                                Product Photo
                                            </label>
                                            {imageFile && (
                                                <button
                                                    type="button"
                                                    onClick={generateDetailsFromImage}
                                                    disabled={isGeneratingFromImage}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors disabled:opacity-50"
                                                >
                                                    <Camera className="h-3.5 w-3.5" />
                                                    {isGeneratingFromImage ? 'Analyzing Image...' : 'Snap & Sell with AI'}
                                                </button>
                                            )}
                                        </div>
                                        <label className="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl border border-dashed border-slate-300 bg-white hover:border-indigo-400 cursor-pointer text-xs font-medium text-slate-600 transition-colors">
                                            <Upload className="h-4 w-4 text-indigo-500" />
                                            <span>{imageFile ? imageFile.name : 'Choose an image file'}</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={handleImageChange}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder="e.g., Wireless Headphones"
                                            className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                                        <input
                                            type="text"
                                            required
                                            list="category-suggestions"
                                            placeholder="e.g., Electronics"
                                            className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            value={formData.category}
                                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                        />
                                        <datalist id="category-suggestions">
                                            {existingCategories.map((cat) => (
                                                <option key={cat} value={cat} />
                                            ))}
                                        </datalist>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex justify-between items-center mb-1">
                                        <label className="block text-sm font-medium text-slate-700">Description</label>
                                        <button
                                            type="button"
                                            onClick={generateDescription}
                                            disabled={isGeneratingDescription}
                                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:opacity-50"
                                        >
                                            <Wand2 className="h-3.5 w-3.5" />
                                            {isGeneratingDescription ? 'Generating...' : 'Generate with AI'}
                                        </button>
                                    </div>
                                    <textarea
                                        required
                                        rows={3}
                                        placeholder="Describe key features, materials, and benefits..."
                                        className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Price ($)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0.01"
                                            required
                                            placeholder="29.99"
                                            className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1">Stock</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="1"
                                            required
                                            placeholder="50"
                                            className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                            value={formData.stock}
                                            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">
                                        Image URL <span className="text-xs text-slate-400 font-normal">(or upload above)</span>
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="https://example.com/product.jpg"
                                        className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                        value={formData.image}
                                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 text-sm font-semibold hover:bg-slate-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
                                >
                                    {isSaving ? 'Saving...' : editingProduct ? 'Save Changes' : 'Create Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
