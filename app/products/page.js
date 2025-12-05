'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import api from '../../utils/api';
import { addToCart, removeFromCart, setCart } from '../../store/cartSlice';
import { saveToLocalStorage, syncToRemote, loadFromLocalStorage } from '../../utils/cartSync';

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const router = useRouter();
    const dispatch = useDispatch();
    const cartItems = useSelector((state) => state.cart.items);

    useEffect(() => {
        // Check authentication status
        const token = localStorage.getItem('token');
        setIsAuthenticated(!!token);

        // Load cart from localStorage on mount
        const localCart = loadFromLocalStorage();
        if (localCart.length > 0) {
            dispatch(setCart(localCart));
        }

        fetchProducts();
    }, [dispatch]);

    // Sync cart to localStorage and remote whenever it changes
    useEffect(() => {
        saveToLocalStorage(cartItems);

        // Only sync to remote if authenticated
        const token = localStorage.getItem('token');
        if (token && cartItems.length >= 0) {
            syncToRemote(cartItems).catch(err => {
                console.error('Failed to sync cart:', err);
            });
        }
    }, [cartItems]);

    const fetchProducts = async () => {
        try {
            const response = await api.get('/products');
            setProducts(response.data.products);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const getProductQuantity = (productId) => {
        const item = cartItems.find(item => item.productId === productId);
        return item ? item.qty : 0;
    };

    const handleAddToCart = (productId) => {
        dispatch(addToCart(productId));
    };

    const handleRemoveFromCart = (productId) => {
        dispatch(removeFromCart(productId));
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setIsAuthenticated(false);
        router.push('/products');
    };

    const handleLogin = () => {
        router.push('/login');
    };

    const getTotalItems = () => {
        return cartItems.reduce((total, item) => total + item.qty, 0);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-100">
                <div className="text-gray-600">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header */}
            <header className="bg-white shadow-md">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-2xl font-bold text-gray-800">Tech Store</h1>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <button className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-md font-semibold hover:bg-blue-700">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    Cart
                                    {getTotalItems() > 0 && (
                                        <span className="bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                            {getTotalItems()}
                                        </span>
                                    )}
                                </button>
                            </div>
                            {isAuthenticated ? (
                                <button
                                    onClick={handleLogout}
                                    className="px-4 py-2 border border-gray-300 rounded-md font-semibold hover:bg-gray-100"
                                >
                                    Logout
                                </button>
                            ) : (
                                <button
                                    onClick={handleLogin}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-md font-semibold hover:bg-blue-700"
                                >
                                    Login
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Products Grid */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Products</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((product) => {
                        const qty = getProductQuantity(product._id);

                        return (
                            <div
                                key={product._id}
                                className="bg-white rounded-lg shadow-md overflow-hidden"
                            >
                                <div className="aspect-square overflow-hidden bg-gray-100">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover"
                                    />
                                </div>

                                <div className="p-4">
                                    <h3 className="font-semibold text-lg text-gray-800 mb-2">{product.name}</h3>
                                    <p className="text-xl font-bold text-blue-600 mb-4">
                                        ₹{product.price.toFixed(2)}
                                    </p>

                                    {qty === 0 ? (
                                        <button
                                            onClick={() => handleAddToCart(product._id)}
                                            className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700"
                                        >
                                            Add to Cart
                                        </button>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleRemoveFromCart(product._id)}
                                                className="flex-1 bg-red-500 text-white font-semibold py-2 rounded-md hover:bg-red-600"
                                            >
                                                -
                                            </button>
                                            <span className="flex-1 text-center font-bold text-lg text-gray-800 bg-gray-100 py-2 rounded-md">
                                                {qty}
                                            </span>
                                            <button
                                                onClick={() => handleAddToCart(product._id)}
                                                className="flex-1 bg-green-500 text-white font-semibold py-2 rounded-md hover:bg-green-600"
                                            >
                                                +
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </main>
        </div>
    );
}
