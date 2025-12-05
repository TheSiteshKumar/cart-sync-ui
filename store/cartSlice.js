import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    items: [], // { productId, qty }[]
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const productId = action.payload;
            const existingItem = state.items.find(item => item.productId === productId);

            if (existingItem) {
                existingItem.qty += 1;
            } else {
                state.items.push({ productId, qty: 1 });
            }
        },

        removeFromCart: (state, action) => {
            const productId = action.payload;
            const existingItem = state.items.find(item => item.productId === productId);

            if (existingItem) {
                if (existingItem.qty > 1) {
                    existingItem.qty -= 1;
                } else {
                    state.items = state.items.filter(item => item.productId !== productId);
                }
            }
        },

        setCart: (state, action) => {
            state.items = action.payload;
        },

        mergeCart: (state, action) => {
            const remoteItems = action.payload;

            // Create a map of product quantities
            const mergedMap = {};

            // Add local items
            state.items.forEach(item => {
                mergedMap[item.productId] = item.qty;
            });

            // Merge with remote items (take max quantity)
            remoteItems.forEach(item => {
                if (mergedMap[item.productId]) {
                    mergedMap[item.productId] = Math.max(mergedMap[item.productId], item.qty);
                } else {
                    mergedMap[item.productId] = item.qty;
                }
            });

            // Convert back to array
            state.items = Object.entries(mergedMap).map(([productId, qty]) => ({
                productId,
                qty,
            }));
        },

        clearCart: (state) => {
            state.items = [];
        },
    },
});

export const { addToCart, removeFromCart, setCart, mergeCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
