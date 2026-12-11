const express = require('express');
const {addReview, updateReview, getReview} = require('../controllers/review.js');
const {getAllProducts, getProductById, updateProducts} = require('../controllers/product.js');

const router = express.Router();

router.get('/', getAllProducts);
router.get('/:productId', getProductById);
router.get('/:productId/review', getReview);

router.post('/:productId/reviews', addReview);

router.patch('/', updateProducts);
router.patch('/:productId/review', updateReview);

module.exports = router;