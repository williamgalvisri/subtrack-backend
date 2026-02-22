const logger = require('../utils/logger');

const checkHealth = (req, res) => {
    logger.info('HealthCheck', 'Health check requested');
    
    res.success({
        data: {
            status: 'UP',
            timestamp: new Date().toISOString(),
            version: '1.0.0'
        },
        message: 'Service is healthy'
    });
};

module.exports = {
    checkHealth
};
