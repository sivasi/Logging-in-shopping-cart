const reviewService = require('../services/review.js');

// addReview, updateReview, getReview

const getReview = (req, res, next) => {
    const userId = req.user.id;
    const {productId} = req.params;

    try{
        const review = reviewService.getReview(userId, productId);
        
        res.status(200).json({
            success: true,
            message: `Review for the productId ${productId} fetched successfully`,
            data: review,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const updateReview = (req, res, next) => {
    const userId = req.user.id;
    const productId = req.params;
    const updates = req.body;

    try{
        const review = reviewService.updateReview(userId, productId, updates);

        res.status(200).json({
            success: true,
            message: `Review updated for the productId ${productId}`,
            data: review,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const addReview = (req, res, next) => {
    const {rating, message} = req.body;
    const {productId} = req.params;
    const userId = req.user.id;

    try{
        const review = reviewService.addReview(userId, productId, rating, Comment);
        res.status(201).json({
            success: true,
            message: `Review for the productId ${productId} with rating ${rating} and comment added successfully`,
            data: review,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};


module.exports = {getReview, updateReview, addReview};