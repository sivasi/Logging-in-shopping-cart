const crypto = require('crypto');
const logger = require('../utils/logger.js');

const requestLogger = (req, res, next) => {
    req.requestId = req.headers["x-request-id"] || crypto.randomUUID();

    console.log(req.requestId);

    res.setHeader("X-Request-Id", req.requestId);
    logger.info('Incoming HTTP request', {
        requestId: req.requestId,
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userId: req.user?.id,
    });

    res.requestId = req.requestId;

    next();
};

module.exports = requestLogger;