import React, { useState, useEffect, useContext, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Minus, Plus, ShieldCheck, Truck, RotateCcw, ChevronRight, AlertCircle } from 'lucide-react';
import api from '../utils/api';
import { ShopContext } from '../context/shopContextDef';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';

const ProductDetails = () => {
    const { id } = useParams();
    const { addToCart, products, cart } = useContext(ShopContext);
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        let active = true;
        const fetchProduct = async () => {
            setLoading(true);
            setError('');
            setQuantity(1);
            try {
                const response = await api.get(`/products/${id}`);
                if (active) setProduct(response.data);
            } catch (err) {
                console.error('Error fetching product:', err);
                if (active) setError(err.response?.data?.message || 'Product not found or unavailable.');
            } finally {
                if (active) setLoading(false);
            }
        };
        fetchProduct();
        return () => {
            active = false;
        };
    }, [id]);

    const relatedProducts = useMemo(() => {
        if (!product) return [];
        return products
            .filter((p) => p._id !== product._id && p.category === product.category)
            .slice(0, 4);
    }, [products, product]);

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 animate-pulse">
                    <div className="aspect-square rounded-2xl bg-slate-200" />
                    <div className="space-y-4 py-6">
                        <div className="h-4 bg-slate-200 rounded w-24" />
                        <div className="h-9 bg-slate-200 rounded w-3/4" />
                        <div className="h-8 bg-slate-200 rounded w-28" />
                        <div className="h-24 bg-slate-100 rounded w-full" />
                        <div className="h-12 bg-slate-200 rounded-xl w-full mt-6" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="max-w-2xl mx-auto px-4 py-20 text-center">
                <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-sm">
                    <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-3" />
                    <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">Product Unavailable</h1>
                    <p className="text-sm text-slate-500 mb-6">{error || 'This product could not be found.'}</p>
                    <Link
                        to="/home"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" /> Back to Catalog
                    </Link>
                </div>
            </div>
        );
    }

    const stock = product.stock ?? 0;
    const inStock = stock > 0;
    const cartItem = cart.find((item) => item._id === product._id);
    const remainingAddable = Math.max(0, stock - (cartItem?.quantity || 0));

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8 flex-wrap">
                <Link to="/home" className="hover:text-slate-900 inline-flex items-center gap-1 font-medium">
                    <ArrowLeft className="h-4 w-4" /> Shop
                </Link>
                <ChevronRight className="h-4 w-4 text-slate-300" />
                <span className="text-slate-600">{product.category}</span>
                <ChevronRight className="h-4 w-4 text-slate-300" />
                <span className="text-slate-900 font-medium truncate">{product.name}</span>
            </nav>

            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* Image */}
                <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-100">
                    <ProductImage
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover object-center"
                    />
                </div>

                {/* Details */}
                <div className="flex flex-col justify-center">
                    <div className="flex items-center gap-2.5 mb-3">
                        <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold uppercase tracking-wide">
                            {product.category}
                        </span>
                        <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                !inStock
                                    ? 'bg-rose-50 text-rose-700'
                                    : stock <= 5
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-emerald-50 text-emerald-700'
                            }`}
                        >
                            {!inStock ? 'Out of Stock' : stock <= 5 ? `Low Stock (${stock} left)` : `In Stock (${stock} available)`}
                        </span>
                    </div>

                    <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 leading-tight">
                        {product.name}
                    </h1>
                    <p className="font-display text-3xl font-extrabold text-slate-900 mb-6">
                        ${Number(product.price || 0).toFixed(2)}
                    </p>

                    <p className="text-slate-600 text-base leading-relaxed mb-8">
                        {product.description}
                    </p>

                    {/* Quantity + Add to Cart */}
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center gap-4">
                            <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                                    disabled={!inStock || quantity <= 1}
                                    aria-label="Decrease quantity"
                                    className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                                >
                                    <Minus className="h-4 w-4" />
                                </button>
                                <span className="px-4 font-semibold text-slate-900 min-w-[2.5rem] text-center">
                                    {quantity}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setQuantity((q) => Math.min(Math.max(1, remainingAddable), q + 1))}
                                    disabled={!inStock || quantity >= remainingAddable}
                                    aria-label="Increase quantity"
                                    className="p-3 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                                >
                                    <Plus className="h-4 w-4" />
                                </button>
                            </div>

                            <button
                                type="button"
                                onClick={() => addToCart(product, quantity)}
                                disabled={!inStock || remainingAddable === 0}
                                className={`flex-1 min-w-[200px] py-3.5 px-6 rounded-xl flex items-center justify-center gap-2 text-base font-semibold transition-all shadow-sm ${
                                    inStock && remainingAddable > 0
                                        ? 'bg-slate-900 hover:bg-indigo-600 text-white'
                                        : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                                }`}
                            >
                                <ShoppingBag className="h-5 w-5" />
                                {!inStock
                                    ? 'Sold Out'
                                    : remainingAddable === 0
                                      ? `Max Stock in Cart (${cartItem?.quantity})`
                                      : 'Add to Cart'}
                            </button>
                        </div>

                        {cartItem && (
                            <div className="flex items-center justify-between rounded-xl bg-indigo-50/70 border border-indigo-100 px-4 py-2.5 text-sm">
                                <span className="text-indigo-900">
                                    You currently have <strong>{cartItem.quantity}</strong> in your cart.
                                </span>
                                <Link to="/cart" className="font-semibold text-indigo-600 hover:text-indigo-800">
                                    View Cart &rarr;
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Guarantees */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-8 pt-6 border-t border-slate-100 text-xs text-slate-600">
                        <div className="flex items-center gap-2">
                            <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
                            <span>Free shipping over $50</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <RotateCcw className="h-4 w-4 text-indigo-600 shrink-0" />
                            <span>30-day easy returns</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-indigo-600 shrink-0" />
                            <span>Quality guaranteed</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <div className="mt-14">
                    <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">
                        More in {product.category}
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {relatedProducts.map((rel) => (
                            <ProductCard key={rel._id} product={rel} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ProductDetails;
