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
    const router = useRouter();
    const dispatch = useDispatch();
    const cartItems = useSelector((state) => state.cart.items);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            router.push('/login');
            return;
        }

        const localCart = loadFromLocalStorage();
        if (localCart.length > 0) {
            dispatch(setCart(localCart));
        }

        fetchProducts();
    }, [dispatch, router]);

    useEffect(() => {
        saveToLocalStorage(cartItems);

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
        router.push('/login');
    };

    const getTotalItems = () => {
        return cartItems.reduce((total, item) => total + item.qty, 0);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
                <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-white"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
            {/* Header */}
            <header className="bg-white shadow-lg sticky top-0 z-50 backdrop-blur-md bg-white/95">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex justify-between items-center">
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            Tech Store
                        </h1>
                        <div className="flex items-center gap-4">
                            <div className="relative">
                                <button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 transition-all">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                    Cart
                                    {getTotalItems() > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center animate-pulse">
                                            {getTotalItems()}
                                        </span>
                                    )}
                                </button>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="px-4 py-2 border-2 border-gray-300 rounded-lg font-semibold hover:bg-gray-100 transition-all"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <h2 className="text-4xl font-bold text-gray-800 mb-8">Featured Products</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {products.map((product) => {
                        const qty = getProductQuantity(product._id);

                        return (
                            <div
                                key={product._id}
                                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300"
                            >
                                <div className="aspect-square overflow-hidden bg-gray-100">
                                    <img
                                        src={product.image}
                                        alt={product.name}
                                        className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                                    />
                                </div>

                                <div className="p-5">
                                    <h3 className="font-bold text-lg text-gray-800 mb-2">{product.name}</h3>
                                    <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-4">
                                        ${product.price.toFixed(2)}
                                    </p>

                                    {qty === 0 ? (
                                        <button
                                            onClick={() => handleAddToCart(product._id)}
                                            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all shadow-md"
                                        >
                                            Add to Cart
                                        </button>
                                    ) : (
                                        <div className="flex items-center justify-between gap-2">
                                            <button
                                                onClick={() => handleRemoveFromCart(product._id)}
                                                className="flex-1 bg-red-500 text-white font-semibold py-3 rounded-lg hover:bg-red-600 transition-all shadow-md"
                                            >
                                                -
                                            </button>
                                            <span className="flex-1 text-center font-bold text-2xl text-gray-800 bg-gray-100 py-3 rounded-lg">
                                                {qty}
                                            </span>
                                            <button
                                                onClick={() => handleAddToCart(product._id)}
                                                className="flex-1 bg-green-500 text-white font-semibold py-3 rounded-lg hover:bg-green-600 transition-all shadow-md"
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
