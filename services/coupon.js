const {coupons} = require('../config/coupon.js');
const {carts} = require('../config/cart.js');
const {products, productMap} = require('../config/product.js');

const getCartSubTotal = (userId) => {
    const cart = carts.get(userId);

    if(!cart){
        throw new Error(`Cart is empty`);
    }

    const items = cart.items;
    const subTotal = items.reduce((acc, item) => acc+ item.quantity*productMap.get(item.productId).price, 0);
    return subTotal;
};

const getAvailableCoupons = () => {
    const now = new Date();
    const year = String(now.getFullYear());
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const currentDate = `${year}-${month}-${day}`;

    return coupons.filter(coupon => coupon.expiryDate >= currentDate);
};

const getCouponDetails = (couponCode) => {
    if(typeof couponCode !== 'string' || couponCode.trim() === ''){
        throw new Error('Coupon code must be non-empty string');
    }
    
    const coupon = coupons.find(coupon => coupon.code === couponCode);

    if(!coupon){
        throw new Error(`Invalid coupon code: ${couponCode}`).statusCode = 404;
    }

    return coupon;
};

const validateCoupon = (couponCode, subTotal) => {
    const coupon = coupons.find(coupon => coupon.code === couponCode);

    if (!coupon) {
        throw new Error(`Invalid coupon code: ${couponCode}`);
    }

    const now = new Date();
    const year = String(now.getFullYear());
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const currentDate = `${year}-${month}-${day}`;

    if(coupon.expiryDate < currentDate){
        throw new Error(`Coupon with code ${couponCode} is expired`);
    }
    
    if(subTotal < coupon.minCartValue){
        throw new Error(`Min cart value should be ${coupon.minCartValue} for coupon code ${couponCode}`);
    }
};

const calculateDiscount = (couponCode, subTotal) => {
    let discount = 0;
    const coupon = coupons.find(coupon => coupon.code === couponCode );

    if(!coupon){
      discount = 0;
    }
    else if(coupon.type === 'FLAT'){
      discount = coupon.discount;
    }
    else if(coupon.type === 'PERCENTAGE'){
      discount = Math.min((coupon.discount*subTotal)/100, coupon.maxDiscount);
    }

    return discount;
};

const revalidateCoupon = (userId) => {
    const cart = carts.get(userId);
    if(!cart){
        throw new Error('cart is empty');
    }

    const appliedCoupon = cart?.appliedCoupon;

    if(!appliedCoupon) return;

    const subTotal = getCartSubTotal(userId);

    if(subTotal === 0){
        cart.appliedCoupon = null;
        return;
    }
    
    try{ 
        validateCoupon(appliedCoupon, subTotal)
    }catch(err){
        cart.appliedCoupon = null
    }
};

const applyCoupon = (userId, couponCode) => {
    const subTotal = getCartSubTotal(userId);
    if(subTotal === 0){
        throw new Error('Please add some items');
    }

    validateCoupon(couponCode, subTotal);

    const cart = carts.get(userId);
    cart.appliedCoupon = couponCode;

};

module.exports = {coupons, getAvailableCoupons, revalidateCoupon, applyCoupon, calculateDiscount};