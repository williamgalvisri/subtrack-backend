const { ZodError } = require('zod');

const validateRequest = (schema) => (req, res, next) => {
  try {
    const parsedParams = schema.parse(req.body);
    req.body = parsedParams;
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      const issues = error.errors || error.issues || [];
      const messages = issues.map((e) => `${e.path.join('.')}: ${e.message}`);
      return res.error({ message: `Fallo en validación de datos: ${messages.join(', ')}`, statusCode: 400 });
    }
    return res.error({ message: 'Fallo interno en validación', statusCode: 500 });
  }
};

module.exports = {
  validateRequest
};
