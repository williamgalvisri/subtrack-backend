require('dotenv').config();

const app = require('./src/app');
const logger = require('./src/utils/logger');
const connectDB = require('./src/config/db');

const PORT = process.env.PORT || 3000;

// Conectar a base de datos y luego iniciar servidor (sólo si no estamos en pruebas)
if (process.env.NODE_ENV !== 'test') {
    connectDB().then(() => {
        app.listen(PORT, () => {
            logger.info('Server', `Server is up and running on port ${PORT}`);
        });
    });
}

module.exports = app;
