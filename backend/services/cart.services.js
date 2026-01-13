// Vo Lam Thuy Vi
const Cart = require('../models/Cart');
const CartItem = require('../models/CartItem');
require('../models/ProductVariation');
const mongoose = require('mongoose');
const ProductVariation = require('../models/ProductVariation');

exports.addToCart = async (userId, variationId, quantity) => {
    let cart = await Cart.findOne({ user_id: userId });
    if (cart) { 
          const listCart = await CartItem.find({cart_id: cart._id })
    if(listCart.length == 5 ) { 
    return 0;
    }
    }
  
    //Check status variation
    const variation = await ProductVariation.findOne({
        _id: variationId,
        status: 'active',
        isDeleted: false
    });
    if (!variation) throw new Error("Variation not found or inactive");
    //Check stock of variation
    if (variation.stock < quantity) {
        throw new Error(`Not enough stock. Only ${variation.stock} left`);
    }
    //Check cart is exists or does not exists
    // If cart does not exists
    if (!cart) {
        cart = await Cart.create({ user_id: userId })
    }

    // If cart exists 
    let cartItem = await CartItem.findOne({ cart_id: cart._id, variation_id: variationId });

    if (cartItem) {
        if (variation.stock < cartItem.quantity + quantity) {
            throw new Error(`Not enough stock. Only ${variation.stock} left`);
        }
        cartItem.quantity += quantity;
        await cartItem.save();
    } else {
        cartItem = await CartItem.create({
            cart_id: cart._id,
            variation_id: variationId,
            quantity
        });
        // Add cartItem to cart's items array
        cart.items.push(cartItem._id);
        await cart.save();
    }
    //Populate cart de tra ve 
    const populateCart = await Cart.findById(cart._id).populate({
        path: 'items',
        populate: { path: 'variation_id' }
    })
    return populateCart;
}



exports.getCartsByUser = async (userId) => {
    const cart = await Cart.findOne({ user_id: userId }).populate({
        path: 'items',
        populate: { path: 'variation_id' }
    })
    
    // If cart exists but items array is empty, check if CartItems exist and sync
    if (cart && (!cart.items || cart.items.length === 0)) {
        const existingItems = await CartItem.find({ cart_id: cart._id });
        if (existingItems.length > 0) {
            // Sync the items array with existing CartItems
            cart.items = existingItems.map(item => item._id);
            await cart.save();
            // Re-populate after syncing
            await cart.populate({
                path: 'items',
                populate: { path: 'variation_id' }
            });
        }
    }
    
    return cart;
}




exports.editCartItemQuantity = async (userId, itemId, newQuantity) => {
    //Check cart is exists or does not exists
    const cart = await Cart.findOne({ user_id: userId });
    //Cart does not exists
    if (!cart) throw new Error("Cart not found!!");
    
    //Cart exists, find cartItem exists or does not exists
    const cartItem = await CartItem.findOne({ _id: itemId, cart_id: cart._id });
    //CartItem does not exists
    if (!cartItem)  throw new Error("Cart item not found!");
    //CartItem exists
    const variation = await ProductVariation.findById(cartItem.variation_id);
    //Variation not found
    if(!variation) throw new Error("Variation not found!");
    //Variation is founded
    if(newQuantity > variation.stock) {
            throw new Error(`Not enough stock. Only ${variation.stock} left`);
    }
    //If newQuantity nho hon or bang 0 thi xoa luon
    if (newQuantity <= 0) {
        await CartItem.deleteOne({ _id: itemId });
        // Remove cartItem from cart's items array
        cart.items = cart.items.filter(itemId => itemId.toString() !== cartItem._id.toString());
        await cart.save();
    } else {
        cartItem.quantity = newQuantity; //Lon hon 0 thi lay gia tri moi gan vao va save
        await cartItem.save();
    }

    //Populate de tra ve 
    const updatedCart = await Cart.findById(cart._id).populate({
        path: 'items',
        populate: { path: 'variation_id' }
    });

    return updatedCart;
};





exports.removeItem = async (userId, variationId) => {
    const cart = await Cart.findOne({ user_id: userId })
    if (!cart) {
        throw new Error("Cart not found!!!");
    }
    const deleted = await CartItem.findOneAndDelete({ cart_id: cart._id, variation_id: variationId })
    if (!deleted) {
        throw new Error("Cart item not found!")
    }
    // Remove cartItem from cart's items array
    cart.items = cart.items.filter(itemId => itemId.toString() !== deleted._id.toString());
    await cart.save();

    return;
}




exports.clearAllCart = async (userId) => {
    const cart = await Cart.findOne({ user_id: userId });
    if (!cart) {
        throw new Error("Cart not found!!!");
    }
    await CartItem.deleteMany({ cart_id: cart._id })
    cart.items = [];
    cart.original_price = 0;
    cart.promotion_amount = 0;
    cart.total_price = 0;
    await cart.save();
    return cart;
}


