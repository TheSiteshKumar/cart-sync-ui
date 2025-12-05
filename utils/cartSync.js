import api from './api';

const CART_KEY = 'cart_items';

export const saveToLocalStorage = (cart) => {
    try {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch (error) {
        console.error('Error saving to localStorage:', error);
    }
};

export const loadFromLocalStorage = () => {
    try {
        const cartData = localStorage.getItem(CART_KEY);
        return cartData ? JSON.parse(cartData) : [];
    } catch (error) {
        console.error('Error loading from localStorage:', error);
        return [];
    }
};

export const fetchRemoteCart = async () => {
    try {
        const response = await api.get('/cart');
        return response.data.cart.items || [];
    } catch (error) {
        console.error('Error fetching remote cart:', error);
        return [];
    }
};

export const syncToRemote = async (items) => {
    try {
        const response = await api.post('/cart', { items });
        return response.data.cart.items;
    } catch (error) {
        console.error('Error syncing to remote:', error);
        throw error;
    }
};

export const mergeLocalAndRemote = (local, remote) => {
    const merged = {};

    local.forEach(item => {
        merged[item.productId] = item.qty;
    });

    remote.forEach(item => {
        if (merged[item.productId]) {
            merged[item.productId] = Math.max(merged[item.productId], item.qty);
        } else {
            merged[item.productId] = item.qty;
        }
    });

    return Object.entries(merged).map(([productId, qty]) => ({
        productId,
        qty,
    }));
};
