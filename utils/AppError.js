class AppError extends Error{
    constructor(message, statusCode, errorCode = null){
        super(message);

        //custom properties
        this.statusCode = statusCode;
        this.errorCode = errorCode,
        this.isOperational = true, // this AppError means business error 
        //always called by developer custom error code, which is related to business,
        // and most of it are not critical system error, generally buiness error which is intended to happen,

        //dont include error trace of app error trace only files where it called
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = AppError;