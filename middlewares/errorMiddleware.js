const logger = require("../utils/logger");

const errorMiddleware = (err, req, res, next) => {
    const statusCode = err.statusCode;
    const errorCode = err.errorCode;
    const errorName = err.errorName;
    const message = err.message || 'Something went wrong';

    const isOperational = err?.isOperational || false;

    const meta = {
        requestId: req.requestId,
        ip: req.ip,
        userId: req.user?.id || 'unknown',
        url: req.originalUrl,
        statusCode,
    };

    if(!isOperational || err.statusCode >= 500){
        logger.error(message, {
            ...meta, 
            errorName, 
            errorStack:err.stack, 
            errorCode,
        });

        return res.status(err.statusCode || 500).json({
            success: false,
            message: 'Something went wrong',
        });
    }

    if([401, 429, 403].includes(statusCode)){
        logger.warn(message, {
            ...meta, 
            errorName,  
            errorCode,
        });

        return res.status(statusCode).json({
            success: false,
            message,
        });
    } 

    logger.info(message, meta);

    return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || 'Internal server error',
    });
};

module.exports = errorMiddleware;