const {carts} = require('../config/cart');
const { orders, orderCounter } = require('../config/order.js');
const {ADMIN_USER_ID} = require('../config/admin.js');

const {getCart} = require('./cart.js');
const {revalidateCoupon} = require('./coupon.js');

const {updateProducts, validateProductStock} = require('./product.js');

const statusTransitions = {
    PLACED: ['SHIPPED', 'CANCELLED'],
    SHIPPED: ['DELIVERED'],
    DELIVERED: ['RETURN_REQUESTED'],
    RETURN_REQUESTED: ['RETURN_REJECTED', 'RETURNED'],
    RETURNED: ['REFUNDED'],
};

const processRefund = (userId, orderId) => {
    if(!userId){
        throw new Error('User id is required');
    }

    if(!orderId){
        throw new Error('Order id is required');
    }

    if(userId !== ADMIN_USER_ID) throw new Error('Only admin can process refund');

    const order = orders.get(orderId);
    if(!order){
        throw new Error('There is no order found');
    }

    if(order.status !== 'RETURNED') throw new Error('couldnt process refund');

    order.refundAmount = order.finalAmount;
    order.status = 'REFUNDED';
    order.refundedAt = new Date();

    return structuredClone(order);
};


const rejectReturn = (userId, orderId, reason) => {
    if(!userId){
        throw new Error('User id is required');
    }

    if(!orderId){
        throw new Error('Order id is required');
    }

    if(!reason) throw new Error('Reason is required');

    if(userId !== ADMIN_USER_ID) throw new Error('Only admin can reject return');

    const order = orders.get(orderId);
    if(!order){
        throw new Error('There is no order found');
    }

    if(order.status !== 'RETURN_REQUESTED'){
        throw new Error('Only the requested return can be approved');
    }

    order.status = 'RETURN_REJECTED';
    order.rejectionReason = reason;
    order.rejectedAt = new Date();

    return structuredClone(order);
}

const updateOrderStatus = (userId, orderId, newStatus) => {
    if(!userId || !orderId || !newStatus){
        throw new Error('userId, orderId and newStatus field are compulsory');
    }

    if(userId !== ADMIN_USER_ID) throw new Error('Only admin can update order status');

    const order = orders.get(orderId);
    if(!order){
        throw new Error('There is no order found');
    }

    if(statusTransitions[order.status]?.includes(newStatus)){
        order.status = newStatus;
        if(newStatus === 'DELIVERED'){
            order.deliveredAt = new Date();
        }
    }
    else{
        throw new Error('cant update order status');
    }

    return structuredClone(order);
};

const approveReturn = (userId, orderId) => {
    if(!userId){
        throw new Error('User id is required');
    }

    if(!orderId){
        throw new Error('Order id is required');
    }

    if(userId !== ADMIN_USER_ID) throw new Error('Only admin can approve return');

    const order = orders.get(orderId);
    if(!order){
        throw new Error('There is no order found');
    }

    if(order.status !== 'RETURN_REQUESTED'){
        throw new Error('Only the requested return can be approved');
    }

    const products = order.items.map((item) => ({
        id: item.productId,
        quantity: -item.quantity,
    }));

    updateProducts(products);

    order.status = 'RETURNED';
    order.returnedAt = new Date();

    return structuredClone(order);
};

const returnOrder = (userId, orderId) => {
    if(!userId){
        throw new Error(`UserId is required`);
    }
    if(!orderId){
        throw new Error(`Order id is required`);
    }

    const order = orders.get(orderId);

    if(!order) throw new Error(`No order found with orderId ${orderId}`);

    if(order.userId !== userId){
        throw new Error(`User with userId ${userId} not authorized`);
    }

    if(order.status !== 'DELIVERED'){
        throw new Error(`Order with id ${orderId} couln't be returned`);
    }

    const deliveryDate = order.deliveredAt.getTime(); // convert date object to ms past 1970;
    const sevenDays = 7*24*60*60*1000;

    if(!deliveryDate || !Number.isFinite(deliveryDate)){
        throw new Error('Invalid delivery date');
    }

    if(Date.now()- deliveryDate > sevenDays){
        throw new Error('Return window has passed');
    }

    order.status = 'RETURN_REQUESTED';
    order.returnRequestedAt = new Date();

    return structuredClone(order);
};

const cancelOrder = (userId, orderId) => {
    if(!orderId || !userId){
        throw new Error('Both userId and orderId is compulsory');
    }

    const order = orders.get(orderId); 
    if(!order) throw new Error('No order exists');
    if(order.userId !== userId){
        throw new Error('User not Unauthorized');
    }

    if(order.status !== 'PLACED') {
        throw new Error('Order cant be cancelled');
    }

    const products = order.items.map((item) => ({
        id: item.productId,
        quantity: -item.quantity,
    }));

    updateProducts(products);
    order.status = 'CANCELLED';
}

const createOrder = (userId) => {
    if(!userId){
        throw new Error('userid is required');
    }

    revalidateCoupon(userId);

    const cart = getCart(userId);
    if (!cart || cart.items.length === 0) {
        throw new Error('Cart is empty');
    }
 

    validateProductStock(cart.items);

    const orderId = `ORD${orderCounter.value++}`;

    // no need of deep copy items of cart as the cart will be deleted so one object one reference uses
    // as the cart is not reference of original cart of user it is just deep copy
    // but stll the getCart items array can be equal to the order.items , so I will create deep copy instead;
    //const order = {...cart, status: 'PLACED', createdAt: new Date()};

    const orderItems = cart.items.map((item) => ({
        ...item,
    }));

    const order = {
        ...cart,
        orderId,
        items: orderItems,
        status: 'PLACED',
        createdAt: new Date()
    };

    orders.set(orderId, order);

    const products = order.items.map((item) => ({
        id: item.productId,
        quantity: item.quantity,
    }));

    updateProducts(products);

    carts.delete(userId);

    return structuredClone(order); //return only deep copy so that the db wouln't be changed
}

const getOrdersByUserId = (userId) => {
    if(!userId){
        throw new Error('UserId is required');
    }

    const userOrders = []; 

    for(const [orderId, order] of orders){
        if(order.userId === userId){
            userOrders.push(order);
        }
    }

    return structuredClone(userOrders);
};

const getOrders = (userId, options={}) => {
    if(!userId){
        const err = new Error('user id is required');
        err.statusCode = 401;
        throw err;
    }
    
    const {status, sortBy, order, page, limit} = options;

    const pageLimit = parseInt(limit) || 5;
    const currentPage = parseInt(page) || 1;   


    let orderList = [];
    const isAdmin = userId === ADMIN_USER_ID ;

    // filtering
    const isFiltering = typeof status === 'string' && status.trim() !== '';

    for(const order of orders.values()){
        if((isAdmin || order.userId === userId) && (!isFiltering || order.status === status)){
            orderList.push(order);
        }
    }
    

    //sorting 
    if(sortBy && (!order || order === '' || order ==='asc' || order ==='desc') ){
        const direction = order === 'asc' ? 1 : -1;

        orderList.sort((a,b) => {
            const valA = a?.[sortBy];
            const valB = b?.[sortBy];

            if (valA < valB) return -1 * direction;
            if (valA > valB) return 1 * direction;
            return 0;
        });
    }

    //pagination
    const skip = (currentPage-1) * (pageLimit);
    
    const totalOrders = orderList.length;
    const totalPage = Math.ceil(totalOrders / (limit || 5));
    orderList = orderList.slice(skip, skip + pageLimit);

    return {
        orders: orderList,
        pagination: {
            currentPage,
            limit: pageLimit,
            totalOrders,
            totalPage,
        }
    };
};

const getOrderById = (orderId, userId) => {
    if(!orderId){
        throw new Error('orderid is required');
    }
    if(!userId){
        throw new Error('user id is required');   
    }

    const order = orders.get(orderId);
    if(!order){
        throw new Error(`No order found with order id ${orderId}`);
    }

    if(order.userId !== userId){
        throw new Error(`userId ${userId} is invalid or unauthorized`);
    }

    return structuredClone(order);
};

module.exports = {createOrder, getOrders,  returnOrder, getOrdersByUserId, cancelOrder, getOrderById};


