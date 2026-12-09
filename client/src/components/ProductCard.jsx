import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Check, Sparkles } from 'lucide-react';
import { ShopContext } from '../context/shopContextDef';
import ProductImage from './ProductImage';

const ProductCard = ({ product, showScore = false }) => {
    const { cart, addToCart } = useContext(ShopContext);
    const inStock = (product.stock ?? 0) > 0;
    const isLowStock = inStock && product.stock <= 5;
    const cartItem = cart.find((item) => item._id === product._id);
    const atMaxStock = cartItem && cartItem.quantity >= (product.stock ?? 0);

    return (
        <div className="bg-white rounded-2xl overflow-hidden border border-slate-200/80 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-200/50 transition-all duration-200 flex flex-col group">
            <Link to={`/product/${product._id}`} className="relative aspect-square w-full overflow-hidden bg-slate-100 block">
                <ProductImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                />

                {/* Top Badges */}
                <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2 pointer-events-none">
                    <span className="px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-semibold shadow-sm">
                        {product.category || 'General'}
                    </span>

                    {showScore && typeof product.score === 'number' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-600/95 text-white text-xs font-semibold shadow-sm">
                            <Sparkles className="h-3 w-3" />
                            {Math.round(product.score * 100)}% Match
                        </span>
                    )}
                </div>

                {/* Stock Overlay Badge */}
                {!inStock && (
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center">
                        <span className="px-3 py-1 rounded-full bg-white text-slate-900 text-xs font-bold uppercase tracking-wide shadow">
                            Out of Stock
                        </span>
                    </div>
                )}
                {isLowStock && (
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-amber-500/95 text-white text-[11px] font-semibold shadow-sm">
                        Only {product.stock} left
                    </span>
                )}
            </Link>

            <div className="p-4 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3 mb-1.5">
                    <Link to={`/product/${product._id}`} className="flex-1 min-w-0">
                        <h3 className="font-display text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">
                            {product.name}
                        </h3>
                    </Link>
                    <span className="font-display text-base font-extrabold text-slate-900 shrink-0">
                        ${Number(product.price || 0).toFixed(2)}
                    </span>
                </div>

                <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1 leading-relaxed">
                    {product.description || 'Explore this item for full specifications and details.'}
                </p>

                <button
                    type="button"
                    onClick={() => addToCart(product)}
                    disabled={!inStock || atMaxStock}
                    className={`w-full py-2.5 px-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                        !inStock
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : atMaxStock
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                              : cartItem
                                ? 'bg-slate-900 hover:bg-indigo-600 text-white'
                                : 'bg-slate-900 hover:bg-indigo-600 text-white'
                    }`}
                >
                    {!inStock ? (
                        'Sold Out'
                    ) : atMaxStock ? (
                        <>
                            <Check className="h-4 w-4" /> Max in Cart ({cartItem.quantity})
                        </>
                    ) : cartItem ? (
                        <>
                            <Plus className="h-4 w-4" /> Add Another ({cartItem.quantity} in cart)
                        </>
                    ) : (
                        <>
                            <Plus className="h-4 w-4" /> Add to Cart
                        </>
                    )}
                </button>
            </div>
        </div>
    );
};

export default ProductCard;
