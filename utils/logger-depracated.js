const fs = require('fs/promises');
const path = require('path');
const fs1 = require('fs'); 

const logDir = path.join(__dirname, '..', 'logs');
const filePath = path.join(logDir, 'log.log');

fs1.mkdirSync(logDir, { recursive: true });

const writeLog = async (level, message, meta = {}) => {
    try {

        const timestamp = new Date();
        const log = {timestamp, level, message, ...meta};
        
        await fs.appendFile(filePath, JSON.stringify(log)+'\n');
    } catch (err) {
        console.error(`Failed to write log at level ${level} and message "${message}":`, err);
    }
};

const logger = {
    info: (message, meta = {}) =>  writeLog('INFO', message, meta),
    warn: (message, meta = {}) =>  writeLog('WARN', message, meta),
    error: (message, meta = {}) =>  writeLog('ERROR', message, meta),
};

module.exports = logger;
