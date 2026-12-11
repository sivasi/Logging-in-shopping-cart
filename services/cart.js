const {products, productMap} = require('../config/product.js');
const {carts} = require('../config/cart.js');
const {coupons,} = require('../config/coupon.js');
const {calculateDiscount, revalidateCoupon} = require('./coupon.js');
const logger = require('../utils/logger.js');
const AppError = require('../utils/AppError.js');
  
const addToCart = (userId, productId, quantity, {requestId}) => {
    if(!Number.isInteger(quantity) || quantity <= 0){
      throw new AppError(`quantity can't be negative`, 400, 'INVALID_INPUT');
    }
  
    const product = productMap.get(productId);
  
    if(!product){
      throw new AppError(`product not found with id ${productId}`, 404, 'MISSING_RESOURCES');
    }

    const meta = {requestId, userId, productId, quantity};

    const cart = carts.get(userId);

    let items = cart?.items;
    
    if(!items){
      items = [];
    }
  
    let item = items.find(item => item.productId === productId);

    const updatedItems = items.filter(item => item.productId !== productId);
    const itemQuantity = (item?.quantity || 0) + quantity;

    logger.info(`Checking product stock with id`, {...meta, stock :product.stock});

    if(product.stock < itemQuantity){
      throw new AppError(`Stock is not available for the productid ${productId}`, 409, "OUT_OF_STOCK");
    }

    if(!item){
      item = {
        productId,
        quantity: itemQuantity,
      };
    }
    else{
      item = {
        ...item,
        quantity: itemQuantity,
      }
    }

  updatedItems.push(item);
  
  carts.set(userId, {...cart, items: updatedItems});

  logger.info('Added to the cart', meta);

  revalidateCoupon(userId)
};

const removeFromCart = (userId, productId) => {
    const cart = carts.get(userId);

    if(!cart){
      throw new Error(`Cart is empty`);
    }

    const items = cart?.items;

    const item = items.find(item => item.productId === productId);
    if(!item){
        throw new Error(`No item is present in the cart with product id ${productId}`);
    }

    const updatedItems = items.filter(item => item.productId !== productId);

    carts.set(userId, {...cart, items: updatedItems});
    revalidateCoupon(userId);
};

const updateQuantity = (userId, productId, quantity) => {
    if(!Number.isInteger(quantity) || quantity <= 0){
      throw new Error(`quantity can't be negative`);
    }

    const cart = carts.get(userId);

    if(!cart){
      throw new Error(`Cart is empty`);
    }

    const items = cart?.items;

    const item = items.find(item => item.productId === productId);

    if(!item){
      throw new Error(`Item with productId ${productId} is not in cart`);
    }

    const product = productMap.get(productId);

    if (quantity > product.stock) {
      throw new Error('Insufficient stock');  
    }

    item.quantity = quantity;
    revalidateCoupon(userId);
};

const clearCart = (userId) => {
    carts.delete(userId);
};

const getCartTotal = (userId) => {
  const cart = carts.get(userId);
  if(!cart){
    throw new Error(`Cart is empty`);
  }
  
  const items = cart.items;
  const totalPrice = items.reduce((acc, item) => acc+ item.quantity*productMap.get(item.productId).price, 0);
  return totalPrice;
};
  

const getCart = (userId, {requestId}) => {
    const meta = {requestId, userId};

    logger.info('getcart service function called', meta);

    const cart = carts.get(userId);

    
    if(!cart){
      logger.info(`Didn't get any cart data for userId ${userId}`, meta);

        return {
          userId,
          items: [],
          subTotal: 0,
          appliedCoupon: null,
          discount: 0,
          finalAmount: 0,
        }
    }

    logger.info(`Got the cart data for userId ${userId}`, {...meta, ...cart});

    const items = cart.items;

    const cartItems = items.map((item) => {
      const product = productMap.get(item.productId);

      return {
        ...item,
        name: product.name,
        price: product.price,
        subTotal: product.price * item.quantity,
      }
    });

    const totalPrice = getCartTotal(userId);
    
    const discount = calculateDiscount(cart.appliedCoupon, totalPrice);
  
    return {
      ...cart,
      userId,
      items: cartItems,
      subTotal: totalPrice,
      discount,
      finalAmount: totalPrice - discount,
    }
};


module.exports = {carts, addToCart, removeFromCart, updateQuantity, clearCart, getCart, getCartTotal};


//  items: [
//     {
//       productId: "P101",
//       quantity: 2,
//     },

// const products = [
//   {
//     id: "P101",
//     name: "Keyboard",
//     price: 1000,
//     stock: 10
//   },