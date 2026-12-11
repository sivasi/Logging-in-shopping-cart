const express = require('express');
const {getOrders, createOrder, getOrderById, cancelOrder} = require('../controllers/order.js');

const router = express.Router();


router.get('/', getOrders);
router.get('/:orderId', getOrderById);

router.post('/', createOrder);
router.patch('/:orderId/cancel', cancelOrder);

module.exports = router;