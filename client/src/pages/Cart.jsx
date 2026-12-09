import React, { useContext, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ArrowRight, ShoppingBag, CheckCircle2, Truck, ShieldCheck } from 'lucide-react';
import { ShopContext } from '../context/shopContextDef';
import ProductImage from '../components/ProductImage';

const FREE_SHIPPING_THRESHOLD = 50;

const Cart = () => {
    const { cart, removeFromCart, updateQuantity, clearCart, showToast } = useContext(ShopContext);
    const [orderSuccess, setOrderSuccess] = useState(null);

    const subtotal = cart.reduce((acc, item) => acc + Number(item.price) * item.quantity, 0);
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD;
    const shipping = cart.length === 0 || qualifiesFreeShipping ? 0 : 6.99;
    const orderTotal = subtotal + shipping;
    const amountToFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

    const handleCheckout = () => {
        const orderNumber = `ORD-${Math.floor(100000 + Math.random() * 900000)}`;
        setOrderSuccess({
            orderNumber,
            itemCount: totalItems,
            total: orderTotal,
        });
        clearCart();
        showToast(`Order ${orderNumber} placed successfully!`, 'success');
    };

    if (orderSuccess) {
        return (
            <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
                <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-sm p-8 text-center">
                    <div className="h-14 w-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-5">
                        <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h1 className="font-display text-2xl font-extrabold text-slate-900 mb-2">
                        Order Confirmed!
                    </h1>
                    <p className="text-sm text-slate-500 mb-6">
                        Thank you for shopping with ShopMATE. Your demo order has been placed.
                    </p>

                    <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 text-sm space-y-2 mb-6">
                        <div className="flex justify-between">
                            <span className="text-slate-500">Order Reference</span>
                            <span className="font-semibold text-slate-900">{orderSuccess.orderNumber}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-slate-500">Items Ordered</span>
                            <span className="font-semibold text-slate-900">{orderSuccess.itemCount}</span>
                        </div>
                        <div className="flex justify-between border-t border-slate-200 pt-2">
                            <span className="text-slate-700 font-semibold">Total Paid</span>
                            <span className="font-display font-extrabold text-slate-900">
                                ${orderSuccess.total.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <Link
                        to="/home"
                        className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
                    >
                        Continue Shopping <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="min-h-[75vh] flex flex-col items-center justify-center px-4 py-12">
                <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-sm p-10 text-center">
                    <div className="h-14 w-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-5">
                        <ShoppingBag className="h-7 w-7" />
                    </div>
                    <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">Your cart is empty</h1>
                    <p className="text-sm text-slate-500 mb-7">
                        Looks like you haven&apos;t added anything yet. Discover curated essentials in our catalog.
                    </p>
                    <Link
                        to="/home"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold transition-colors"
                    >
                        Start Shopping <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="font-display text-3xl font-extrabold text-slate-900">Shopping Cart</h1>
                    <p className="text-sm text-slate-500 mt-1">
                        {totalItems} {totalItems === 1 ? 'item' : 'items'} in your bag
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        clearCart();
                        showToast('Cart cleared.', 'info');
                    }}
                    className="text-sm font-medium text-slate-500 hover:text-rose-600 transition-colors"
                >
                    Clear cart
                </button>
            </div>

            <div className="lg:grid lg:grid-cols-12 lg:gap-8 lg:items-start">
                {/* Cart Items */}
                <div className="lg:col-span-7 space-y-4">
                    {cart.map((item) => {
                        const maxStock = typeof item.stock === 'number' ? item.stock : Infinity;
                        const atMax = item.quantity >= maxStock;
                        const lineTotal = Number(item.price) * item.quantity;

                        return (
                            <div
                                key={item._id}
                                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex gap-4 sm:gap-5 shadow-sm"
                            >
                                <Link
                                    to={`/product/${item._id}`}
                                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-100 shrink-0"
                                >
                                    <ProductImage
                                        src={item.image}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                    />
                                </Link>

                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <span className="text-xs font-medium text-indigo-600">
                                                {item.category}
                                            </span>
                                            <Link to={`/product/${item._id}`}>
                                                <h3 className="font-display text-base font-bold text-slate-900 hover:text-indigo-600 truncate">
                                                    {item.name}
                                                </h3>
                                            </Link>
                                            <p className="text-sm text-slate-500 mt-0.5">
                                                ${Number(item.price).toFixed(2)} each
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => removeFromCart(item._id)}
                                            aria-label={`Remove ${item.name}`}
                                            className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-slate-100">
                                        <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50">
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item._id, -1)}
                                                aria-label="Decrease quantity"
                                                className="p-2 text-slate-600 hover:text-slate-900 transition-colors"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <span className="px-3 text-sm font-semibold text-slate-900 min-w-[2rem] text-center">
                                                {item.quantity}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => updateQuantity(item._id, 1)}
                                                disabled={atMax}
                                                aria-label="Increase quantity"
                                                className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40 transition-colors"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>

                                        <span className="font-display text-base font-extrabold text-slate-900">
                                            ${lineTotal.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-5 mt-8 lg:mt-0 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sticky top-24">
                    <h2 className="font-display text-lg font-bold text-slate-900 mb-4">Order Summary</h2>

                    {/* Free shipping progress */}
                    <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-3.5 mb-5">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-700 mb-2">
                            <Truck className="h-4 w-4 text-indigo-600 shrink-0" />
                            {qualifiesFreeShipping ? (
                                <span className="text-emerald-700 font-semibold">
                                    You unlocked FREE standard shipping!
                                </span>
                            ) : (
                                <span>
                                    Add <strong>${amountToFreeShipping.toFixed(2)}</strong> more for free shipping
                                </span>
                            )}
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                            <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                    qualifiesFreeShipping ? 'bg-emerald-500' : 'bg-indigo-600'
                                }`}
                                style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%` }}
                            />
                        </div>
                    </div>

                    <div className="space-y-3 text-sm">
                        <div className="flex items-center justify-between text-slate-600">
                            <span>Subtotal ({totalItems} {totalItems === 1 ? 'item' : 'items'})</span>
                            <span className="font-medium text-slate-900">${subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-600">
                            <span>Shipping</span>
                            <span className="font-medium text-slate-900">
                                {shipping === 0 ? (
                                    <span className="text-emerald-600 font-semibold">Free</span>
                                ) : (
                                    `$${shipping.toFixed(2)}`
                                )}
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-base">
                            <span className="font-bold text-slate-900">Estimated Total</span>
                            <span className="font-display text-xl font-extrabold text-slate-900">
                                ${orderTotal.toFixed(2)}
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleCheckout}
                        className="mt-6 w-full py-3.5 px-4 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2"
                    >
                        Place Order (Demo) <ArrowRight className="h-4 w-4" />
                    </button>

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-400">
                        <ShieldCheck className="h-4 w-4 text-emerald-500" />
                        <span>30-day return guarantee on all eligible items</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Cart;
