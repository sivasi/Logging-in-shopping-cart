const {products, productMap} = require('../config/product.js');

const validateProductStock  = (items) => {
    if(!items){
        throw new Error('no items found');
    }
    
    items.forEach((item) => {
        const quantity  = item.quantity;
        const product = productMap.get(item.productId);

        if(product.stock < quantity){
            throw new Error(`Insufficient Stock of item with productid ${item.productId}`);
        }
    });
} 

const updateProducts = (updates) => {
    // First pass: validate all updates
    updates.forEach(({ id, quantity }) => {
        const product = productMap.get(id);

        if (!product) {
            throw new Error(`Product not found: ${id}`);
        }

        if (!Number.isInteger(quantity) || quantity === 0) {
            throw new Error('Invalid stock update quantity');
        }

        if (quantity > 0 && product.stock < quantity) {
            throw new Error(`Insufficient stock: ${id}`);
        }
    });

    // Second pass: update stock
    updates.forEach(({ id, quantity }) => {
        const product = productMap.get(id);
        product.stock -= quantity;
    });
};

const getAllProducts = () => {
    return [...productMap.values()];
};

const getProductById = (productId) => {
    if(typeof productId !== 'string' || productId.trim() === '') throw new Error(`Product id is required`);
    

    const product = productMap.get(productId);
    if(!product) throw new Error(`No product found with the id ${productId}`);

    return structuredClone(product);
};


module.exports = {updateProducts, validateProductStock, getAllProducts, getProductById};