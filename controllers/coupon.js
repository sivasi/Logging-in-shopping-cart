const couponService = require('../services/coupon.js');

const getAvailableCoupons = (req, res, next) => {
    try{
        const coupons = couponService.getAvailableCoupons();

        res.status(200).json({
            success: true,
            message: 'All available coupouns fetched successfully',
            data: coupons,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const getCouponDetails = (req, res, next) => {
    const {couponCode} = req.params;

    try{
        const coupon = couponService.getCouponDetails(couponCode);

        res.status(200).json({
            success: true,
            message: `Coupon with code ${couponCode} fetched successfully`,
            data: coupon,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const applyCoupon = (req, res, next) => {
    const userId = req.user.id;
    const {couponCode} = req.params;

    try{
        couponService.applyCoupon(userId, couponCode);

        res.status(201).json({
            success: true,
            message: `Coupon with code: ${couponCode} applied successfully`,
            data: null,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

module.exports = {getAvailableCoupons, getCouponDetails, applyCoupon};