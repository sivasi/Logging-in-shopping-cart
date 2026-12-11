const cartService = require('../services/cart.js');
const logger = require('../utils/logger.js');

const getCart = (req, res, next) => {
    const userId = req.user.id;
    const requestId = req.requestId;

    const meta = {requestId, userId};
    logger.info('get cart info routes called', meta);

    try{
        const cart = cartService.getCart(userId, {requestId});

        logger.info('get cart info routes returning response', meta);

        res.status(200).json({
            success: true,
            message: 'User cart fetched successfully',
            data: cart,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const addToCart = (req, res, next) => {
    const userId = req.user.id;

    const {productId, quantity} = req.body;
    const requestId = req.requestId;

    const meta = {requestId, userId}

    logger.info('add to cart info routes called', meta);
    try{

        cartService.addToCart(userId, productId, quantity, {requestId});

        logger.info('added to cart routes returning', meta);

        res.status(201).json({
            success: true,
            message: `Item with id ${productId} and quantity ${quantity} added in the cart`,
            data: null,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const updateQuantity = (req, res, next) => {
    const userId = req.user.id;
    const {productId} = req.params;
    const {quantity} = req.body;

    try{
        cartService.updateQuantity(userId, productId, quantity);

        res.status(200).json({
            success: true,
            message: `Item with id ${productId} and quantity ${quantity} is updated in cart`,
            data: null,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const removeFromCart = (req, res, next) => {
    const userId = req.user.id;

    const {productId} = req.params;

    try{
        cartService.removeFromCart(userId, productId);

        res.status(200).json({
            success: true,
            message: `Item with id ${productId} is removed from cart`,
            data: null,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const clearCart = (req, res, next) => {
    const userId = req.user.id;
    
    try{
        cartService?.clearCart(userId);

        res.status(200).json({
            success: true,
            message: `Cart is cleared`,
            data: null,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

module.exports = {getCart, addToCart, updateQuantity, removeFromCart, clearCart};