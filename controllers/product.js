// {updateProducts, validateProductStock, getAllProducts, getProductById};

const productService = require('../services/product.js');

const getAllProducts = (req, res, next) => {
    try{
        const products = productService.getAllProducts();

        res.status(200).json({
            success: true,
            message: 'All products are fetched successfully',
            data: products,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const getProductById = (req, res, next) => {
    const {productId} = req.params;
    
    try{
        const product = productService.getProductById(productId);

        res.status(200).json({
            success: true,
            message: `Product with id ${productId} fetched successfully`,
            data: product,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

const updateProducts = (req, res, next) => {
    const {products} = req.body;

    try{
        productService.updateProducts(products);
        
        res.status(200).json({
            success: true,
            message: 'Products updated successfully',
            data: null,
            meta: null,
        });
    }
    catch(err){
        next(err);
    }
};

module.exports = {getAllProducts, getProductById, updateProducts};