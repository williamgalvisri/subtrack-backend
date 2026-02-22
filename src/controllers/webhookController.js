const { Webhook } = require('svix');
const User = require('../models/User');
const logger = require('../utils/logger');

const clerkWebhookController = async (req, res) => {
    try {
        const payloadString = req.body.toString();
        const svixHeaders = req.headers;

        const webhook = new Webhook(process.env.CLERK_WEBHOOK_SECRET);
        
        // Throw an error if the signature is invalid
        const evt = webhook.verify(payloadString, svixHeaders);

        const { type, data } = evt;

        logger.info('WebhookController', `Received Clerk webhook: ${type}`, { clerkId: data.id });

        if (type === 'user.created') {
            const email = data.email_addresses && data.email_addresses.length > 0 
                ? data.email_addresses[0].email_address 
                : `${data.id}@mock.clerk.test`; // Fallback para los test events vacíos de Clerk

            await User.create({
                clerkId: data.id,
                email: email,
                firstName: data.first_name || '',
                lastName: data.last_name || '',
                photoUrl: data.image_url || ''
            });
            logger.info('WebhookController', 'User created successfully', { clerkId: data.id });
        }

        if (type === 'user.updated') {
            const email = data.email_addresses && data.email_addresses.length > 0 
                ? data.email_addresses[0].email_address 
                : '';

            await User.findOneAndUpdate(
                { clerkId: data.id },
                {
                    email: email,
                    firstName: data.first_name || '',
                    lastName: data.last_name || '',
                    photoUrl: data.image_url || ''
                },
                { new: true }
            );
            logger.info('WebhookController', 'User updated successfully', { clerkId: data.id });
        }

        if (type === 'user.deleted') {
            await User.findOneAndUpdate(
                { clerkId: data.id },
                { isActive: false },
                { new: true }
            );
            logger.info('WebhookController', 'User soft deleted successfully (isActive=false)', { clerkId: data.id });
        }

        return res.status(200).json({ success: true, message: 'Webhook received' });
        
    } catch (err) {
        logger.error('WebhookController', 'Clerk Webhook signature verification or processing failed', err);
        return res.status(400).json({
            success: false,
            statusCode: 400,
            message: 'Invalid signature or request data',
            error: err.message
        });
    }
};

module.exports = {
    clerkWebhookController
};
