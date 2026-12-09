import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import { ShopContext } from './shopContextDef';

const CART_STORAGE_KEY = 'shopmate_cart';

const readStoredUser = () => {
    try {
        const token = localStorage.getItem('accessToken');
        const userJson = localStorage.getItem('user');
        if (!token || !userJson) return null;
        return JSON.parse(userJson);
    } catch {
        return null;
    }
};

const readStoredCart = () => {
    try {
        const raw = localStorage.getItem(CART_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
};

export const ShopProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [cart, setCart] = useState(readStoredCart);
    const [loading, setLoading] = useState(true);
    const [productsError, setProductsError] = useState('');
    const [user, setUser] = useState(readStoredUser);
    const [toasts, setToasts] = useState([]);

    const dismissToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback((message, type = 'success', duration = 3200) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
        if (duration > 0) {
            setTimeout(() => {
                setToasts((prev) => prev.filter((t) => t.id !== id));
            }, duration);
        }
    }, []);

    const syncAuth = useCallback(() => {
        setUser(readStoredUser());
    }, []);

    useEffect(() => {
        const handleAuthEvent = () => syncAuth();
        window.addEventListener('shopmate-auth-change', handleAuthEvent);
        window.addEventListener('storage', handleAuthEvent);
        return () => {
            window.removeEventListener('shopmate-auth-change', handleAuthEvent);
            window.removeEventListener('storage', handleAuthEvent);
        };
    }, [syncAuth]);

    useEffect(() => {
        try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
        } catch (err) {
            console.error('Failed to persist cart:', err);
        }
    }, [cart]);

    const loginSession = useCallback((data) => {
        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user);
        window.dispatchEvent(new Event('shopmate-auth-change'));
    }, []);

    const clearSession = useCallback(() => {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('user');
        setUser(null);
        window.dispatchEvent(new Event('shopmate-auth-change'));
    }, []);

    const fetchProducts = useCallback(async (search = '') => {
        try {
            setLoading(true);
            setProductsError('');
            const url = search ? `/products?search=${encodeURIComponent(search)}` : '/products';
            const res = await api.get(url);
            setProducts(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Error fetching products:', error);
            if (error.code === 'ECONNABORTED' || !error.response) {
                setProductsError('Unable to reach the server right now. If the backend is waking up, wait a few seconds and click Retry.');
            } else {
                setProductsError(error.response?.data?.message || 'Unable to load products. Please check your connection and try again.');
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
    }, [fetchProducts]);

    const addToCart = useCallback(
        (product, quantityToAdd = 1) => {
            if (!product || !(product.stock > 0)) {
                showToast('This product is currently out of stock.', 'error');
                return false;
            }

            let added = false;
            let hitLimit = false;

            setCart((prevCart) => {
                const existingItem = prevCart.find((item) => item._id === product._id);
                if (existingItem) {
                    if (existingItem.quantity >= product.stock) {
                        hitLimit = true;
                        return prevCart;
                    }
                    const nextQty = Math.min(product.stock, existingItem.quantity + quantityToAdd);
                    added = true;
                    return prevCart.map((item) =>
                        item._id === product._id ? { ...item, ...product, quantity: nextQty } : item
                    );
                }
                const initialQty = Math.min(product.stock, Math.max(1, quantityToAdd));
                added = true;
                return [...prevCart, { ...product, quantity: initialQty }];
            });

            if (hitLimit) {
                showToast(`Maximum available stock (${product.stock}) reached for ${product.name}.`, 'info');
                return false;
            }
            if (added) {
                showToast(`Added "${product.name}" to your cart.`, 'success');
            }
            return added;
        },
        [showToast]
    );

    const removeFromCart = useCallback(
        (productId) => {
            setCart((prevCart) => prevCart.filter((item) => item._id !== productId));
            showToast('Item removed from cart.', 'info');
        },
        [showToast]
    );

    const updateQuantity = useCallback(
        (productId, amount) => {
            let hitMax = false;
            setCart((prevCart) =>
                prevCart
                    .map((item) => {
                        if (item._id !== productId) return item;
                        const newQuantity = item.quantity + amount;
                        if (newQuantity <= 0) return null;
                        if (typeof item.stock === 'number' && newQuantity > item.stock) {
                            hitMax = true;
                            return item;
                        }
                        return { ...item, quantity: newQuantity };
                    })
                    .filter(Boolean)
            );
            if (hitMax) {
                showToast('Reached available stock limit.', 'info');
            }
        },
        [showToast]
    );

    const clearCart = useCallback(() => {
        setCart([]);
    }, []);

    return (
        <ShopContext.Provider
            value={{
                products,
                cart,
                loading,
                productsError,
                user,
                isLoggedIn: Boolean(user),
                isAdmin: user?.role === 'admin',
                toasts,
                showToast,
                dismissToast,
                loginSession,
                clearSession,
                syncAuth,
                fetchProducts,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
            }}
        >
            {children}
        </ShopContext.Provider>
    );
};
