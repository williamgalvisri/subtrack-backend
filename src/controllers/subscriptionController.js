const Subscription = require('../models/Subscription');
const User = require('../models/User');
const { getAuth } = require('@clerk/express');
const logger = require('../utils/logger');

const getMongoUser = async (req, res) => {
    let clerkId;
    if (process.env.NODE_ENV === 'test') {
        clerkId = 'clerk_fake_123';
    } else {
        const auth = getAuth(req);
        if (!auth || !auth.userId) return null;
        clerkId = auth.userId;
    }
    
    const user = await User.findOne({ clerkId });
    if (!user) {
        throw new Error('Usuario no encontrado en la base de datos local');
    }
    return user;
};

exports.createSubscription = async (req, res) => {
    try {
        const user = await getMongoUser(req, res);
        
        const newSub = new Subscription({
            ...req.body,
            userId: user._id
        });
        
        await newSub.save();
        logger.info('SubscriptionController', 'Suscripción creada', { subId: newSub._id });
        
        return res.success({ data: newSub, statusCode: 201, message: 'Suscripción creada exitosamente' });
    } catch (error) {
        logger.error('SubscriptionController', 'Error creando suscripción', error);
        return res.error({ message: error.message || 'Error creando suscripción', statusCode: 500 });
    }
};

exports.getSubscriptions = async (req, res) => {
    try {
        const user = await getMongoUser(req, res);
        
        const { page = 1, limit = 10 } = req.query;
        const options = {
            page: parseInt(page, 10),
            limit: parseInt(limit, 10),
            sort: { createdAt: -1 } // Más recientes primero
        };
        
        const result = await Subscription.paginate({ userId: user._id, isDeleted: false }, options);
        return res.success({ data: result });
    } catch (error) {
        logger.error('SubscriptionController', 'Error obteniendo suscripciones', error);
        return res.error({ message: error.message || 'Error obteniendo suscripciones', statusCode: 500 });
    }
};

exports.updateSubscription = async (req, res) => {
    try {
        const user = await getMongoUser(req, res);
        const { id } = req.params;
        
        const updatedSub = await Subscription.findOneAndUpdate(
            { _id: id, userId: user._id, isDeleted: false },
            { $set: req.body },
            { new: true, runValidators: true }
        );
        
        if (!updatedSub) {
            return res.error({ message: 'Suscripción no encontrada', statusCode: 404 });
        }
        
        logger.info('SubscriptionController', 'Suscripción actualizada', { subId: updatedSub._id });
        return res.success({ data: updatedSub, message: 'Suscripción actualizada' });
    } catch (error) {
        logger.error('SubscriptionController', 'Error actualizando suscripción', error);
        return res.error({ message: error.message || 'Error actualizando suscripción', statusCode: 500 });
    }
};

exports.deleteSubscription = async (req, res) => {
    try {
        const user = await getMongoUser(req, res);
        const { id } = req.params;
        
        const deletedSub = await Subscription.findOneAndUpdate(
            { _id: id, userId: user._id, isDeleted: false },
            { $set: { status: 'cancelled', isDeleted: true } },
            { new: true }
        );
        
        if (!deletedSub) {
            return res.error({ message: 'Suscripción no encontrada', statusCode: 404 });
        }
        
        logger.info('SubscriptionController', 'Suscripción borrada lógicamente', { subId: deletedSub._id });
        return res.success({ data: deletedSub, message: 'Suscripción eliminada' });
    } catch (error) {
        logger.error('SubscriptionController', 'Error eliminando suscripción', error);
        return res.error({ message: error.message || 'Error eliminando suscripción', statusCode: 500 });
    }
};
