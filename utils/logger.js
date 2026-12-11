const path = require('path');
const fs = require('fs'); 

const logDir = path.join(__dirname, '..', 'logs');
const filePath = path.join(logDir, 'log.log');

fs.mkdirSync(logDir, { recursive: true });

const logWriteStream = fs.createWriteStream(filePath, {flags: 'a'}); //means append to the existing while creating stream// default is clear all data

logWriteStream.on('error', (err) => {
    console.error('error happended in writing log in stream', err);
});

const writeLog = (level, message, meta = {}) => {
    const timestamp = new Date();
    const log = {timestamp, level, message, ...meta};
    
    logWriteStream.write(JSON.stringify(log)+'\n');
};

const closeLogger  = () => {
    logger.info('Closing logger');
    const pr = new Promise((resolve, rej) => {
        writeLog.end(() => resolve())// callback after all the write done and there is empty bucket left
    });

    return pr;
}

const logger = {
    info: (message, meta = {}) =>  writeLog('INFO', message, meta),
    warn: (message, meta = {}) =>  writeLog('WARN', message, meta),
    error: (message, meta = {}) =>  writeLog('ERROR', message, meta),
    closeLogger,
};

module.exports = logger;
