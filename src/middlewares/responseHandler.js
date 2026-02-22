/**
 * Express middleware to standardize API responses
 */
const responseHandler = (req, res, next) => {
    /**
     * Standard success response
     * @param {Object} options Options for success response
     * @param {Object} options.data The main payload
     * @param {String} options.message Optional success message
     * @param {Number} options.statusCode HTTP status code (default: 200)
     */
    res.success = ({ data = {}, message = 'Request successful', statusCode = 200 }) => {
        return res.status(statusCode).json({
            success: true,
            data,
            message
        });
    };

    /**
     * Standard error response
     * @param {Object} options Options for error response
     * @param {String} options.message Error message
     * @param {Object} options.errors Detailed error objects or validation errors
     * @param {Number} options.statusCode HTTP status code (default: 500)
     */
    res.error = ({ message = 'An unexpected error occurred', errors = null, statusCode = 500 }) => {
        const response = {
            success: false,
            message
        };
        
        if (errors) {
            response.errors = errors;
        }

        return res.status(statusCode).json(response);
    };

    next();
};

module.exports = responseHandler;
