const express = require('express');
const router = express.Router();
const subscriptionController = require('../controllers/subscriptionController');
const { validateRequest } = require('../middlewares/validateRequest');
const { subscriptionZodSchema } = require('../validations/subscription.validation');
const { requireAuth } = require('@clerk/express'); // O el custom middleware '../middlewares/authMiddleware'
const customRequireAuth = require('../middlewares/authMiddleware');

// Validar y parsear body usando zod en post y put
const zodMiddleware = validateRequest(subscriptionZodSchema);

router.post('/', customRequireAuth, zodMiddleware, subscriptionController.createSubscription);
router.get('/', customRequireAuth, subscriptionController.getSubscriptions);
router.put('/:id', customRequireAuth, zodMiddleware, subscriptionController.updateSubscription);
router.delete('/:id', customRequireAuth, subscriptionController.deleteSubscription);

module.exports = router;
