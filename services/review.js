const {reviews} = require('../config/review');
const {productMap} = require('../config/product');
const {orders} = require('../config/order');

const allowedStatus = ["DELIVERED", "RETURN_REQUESTED", "RETURNED", "REFUNDED"];

const updateReview = (userId, productId, updates) => {
    if(typeof userId !== 'string' || typeof productId !== 'string' || userId.trim() === '' || productId.trim() === '' || !updates || typeof updates != 'object' || Array.isArray(updates)){
        throw new Error(`UserId ,productId and updates are required`);
    }

    if (!productMap.has(productId)) {
        throw new Error('Product not found');
    }


    const allowedFields = ['rating', 'comment'];
    const updateFields = Object.keys(updates); //array of allowedFields

    if(updateFields.length === 0 || updateFields.some(field => !allowedFields.includes(field))){
        throw new Error('Provide at least one and valid update field');
    }

    if(Object.hasOwn(updates, 'rating')){
        const { rating } = updates;

        if(!Number.isInteger(rating) || rating >5 || rating < 1){
            throw new Error('Rating must be integer between 1 and 5');
        }
    }
    
    if(Object.hasOwn(updates, 'comment')){
        const {comment} = updates;
        
        if(typeof comment !== 'string' || comment.trim() === ''){
            throw new Error('Comment should be non-empty string');
        }
    }

    const key = `${userId}_${productId}`;
    const review = reviews.get(key);
    if(!review) throw new Error(`No review found with userid ${userId} and productid ${productId}`);

    if(Object.hasOwn(updates, 'rating')){
        review.rating = updates.rating;
    }

    if(Object.hasOwn(updates, 'comment')){
        review.comment = updates.comment.trim();
    }

    review.updatedAt = new Date();

    return structuredClone(review);
};

const addReview = (userId, productId, rating, comment) => {
    if(!userId || !productId || !rating || !comment){
        throw new Error('All fields are compulsory');
    }

    if(!Number.isInteger(rating) || rating < 1 || rating > 5) throw new Error(`Rating must be integer and between 1 and 5`);

    if(!productMap.has(productId)) throw new Error(`No product found with productId ${productId}`);

    const key = `${userId}_${productId}`;
    if(reviews.has(key)) throw new Error(`Already rated for the productid ${productId} and userid ${userId}`);

    // reviews only allowed on purchased product;
    // check if the product already purchased;

    let hasPurchased = false;    

    for (const order of orders.values()) {
        if(order.userId !== userId || !allowedStatus.includes(order.status)) continue;

        const item = order.items.find(
            item => item.productId === productId
        );
        
        if (item) {
            hasPurchased = true;
            break;
        }
    }

    if(!hasPurchased) throw new Error(`product with id ${productId} and userId ${userId} is not purchased before to rate it`);

    const review = {reviewId: key, userId, productId, rating, comment, createdAt: new Date(), updatedAt: null};

    reviews.set(key, review);

    return structuredClone(review);
};

const getReview = (userId, productId) => {
    if(typeof userId !== 'string' || userId.trim() === '' ) throw new Error(`user id is required`);
    if(typeof productId !== 'string' || productId.trim() === '' ) throw new Error('productId is required');

    const key = `${userId}_${productId}`;
    const review = reviews.get(key);

    if(!review){
        const err = new Error(`No review found for the product id ${productId}`);
        err.statusCode = 404;
        throw err;
    }

    return structuredClone(review);
};

module.exports = {addReview, updateReview, getReview}