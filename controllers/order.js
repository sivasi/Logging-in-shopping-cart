const orderService = require('../services/order.js');

const getOrders = (req, res, next) => {
    const userId = req.user?.id;
    const { status, sortBy, order, page, limit } = req.query;
    
    try{
        const { orders, pagination } = orderService.getOrders(userId, {
            status,
            sortBy,
            order,
            page,
            limit
        });
       
        res.status(200).json({
            success: true,
            message: "Orders fetched successfully",
            data: orders,
            meta: {pagination}
        });
    }
    catch(err){
        next(err);
    }
}; 

const getOrderById = (req, res, next) => {
    const userId = req.user.id;
    const {orderId} = req.params;
    
    try{
        const order = orderService.getOrderById(orderId, userId);
        res.status(200).json({
            success: true,
            message: `Order fetched successfully for id ${orderId}`,
            data: order,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
} 

const createOrder = (req, res, next) => {
    const userId = req.user.id;

    try{
        const order = orderService.createOrder(userId);
        res.status(201).json({
            success: true,
            message: `Order created for the user`,
            data: order,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const cancelOrder = (req, res, next) => {
    const userId = req.user.id;
    const orderId = req.params;

    try{
        orderService.cancelOrder(userId, orderId);
        res.status(200).json({
            success: true,
            message: `Order with id ${orderId} is cancelled successfully`,
            data: null,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
}


module.exports = {getOrders, createOrder, getOrderById, cancelOrder};