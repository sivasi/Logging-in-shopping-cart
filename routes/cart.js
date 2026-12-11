const express = require('express');
const {getCart, addToCart, updateQuantity, removeFromCart, clearCart} = require('../controllers/cart.js');
const { applyCoupon } = require('../controllers/coupon.js');

const router = express.Router();

router.get('/', getCart);

router.post('/items', addToCart);
router.post('/coupon/:couponCode', applyCoupon);

router.patch('/items/:productId', updateQuantity);

router.delete('/items/:productId', removeFromCart);
router.delete('/', clearCart);

module.exports = router;