const { getAuth } = require('@clerk/express');

/**
 * Middleware para asegurar que la solicitud contiene un JWT válido de Clerk.
 * Devuelve 401 si no está autenticado, usando el formato preestablecido de res.error()
 */
const requireAuth = (req, res, next) => {
    if (process.env.NODE_ENV === 'test') { return next(); }
    try {
        const auth = getAuth(req);
        console.log('AUTH IS', auth);
        if (!auth || !auth.userId) {
            return res.error({ statusCode: 401, message: 'Unauthorized: Invalid or missing token' });
        }
        
        next();
    } catch (err) {
        console.error('CLERK MOCK ERROR', err);
        return res.error({ statusCode: 401, message: 'Unauthorized: Error validating token' });
    }
};

module.exports = requireAuth;
