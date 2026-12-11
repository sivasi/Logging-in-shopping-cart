const express = require('express');
const orderRoutes = require('./order.js');
const cartRoutes = require('./cart.js');
const productRoutes = require('./product.js');
const couponRoutes = require('./coupon.js');

const router = express.Router();

router.use('/cart', cartRoutes);
router.use('/orders',  orderRoutes);
router.use('/products', productRoutes);
router.use('/coupons', couponRoutes);

module.exports = router;