const express = require('express');
const { getAvailableCoupons,  getCouponDetails} = require('../controllers/coupon.js');
const router = express.Router();

router.get('/', getAvailableCoupons);
router.get('/:couponCode', getCouponDetails);

module.exports = router;