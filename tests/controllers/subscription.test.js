import request from 'supertest';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import app from '../../server';
import { getAuth } from '@clerk/express';
import User from '../../src/models/User';
import Subscription from '../../src/models/Subscription';

// Bypass auth middleware
// handled by NODE_ENV='test' in source code

// No hacemos vi.mock para Mongoose, usaremos vi.spyOn

describe('Subscription Endpoints CRUD', () => {

    const fakeUserId = 'clerk_fake_123';
    const fakeMongoUserId = '507f1f77bcf86cd799439011';

    beforeEach(() => {
        vi.clearAllMocks();
        
        // Simular token válido de clerk
        // No necesario, manejado por test flag
        
        
        // Simular que el usuario existe en ddbb
        vi.spyOn(User, 'findOne').mockResolvedValue({ _id: fakeMongoUserId, clerkId: fakeUserId });
    });

    describe('POST /api/subscriptions', () => {
        it('debe crear una subscripción exitosamente validando payload', async () => {
            const validPayload = {
                name: 'Netflix',
                amount: 15,
                currency: 'USD',
                frequency: 'monthly',
                nextPaymentDate: new Date().toISOString()
            };
            
            // Mock object return value de `new Subscription().save()` no es tan directo
            // porque new Subscription es un constructor.
            // Para testear mongoose model constructors sin .mockImplementation(), spyOn no sirve fácilmente para `new`,
            // pero podemos espiar `Subscription.prototype.save`.
            vi.spyOn(Subscription.prototype, 'save').mockResolvedValue(true);

            const response = await request(app)
                .post('/api/subscriptions')
                .send(validPayload);
            
            console.log('POST ERROR:', response.body);

            expect(response.status).toBe(201);
            expect(response.body.success).toBe(true);
            expect(response.body.data.name).toBe('Netflix');
            // Verificamos mongoose
            expect(User.findOne).toHaveBeenCalledWith({ clerkId: fakeUserId });
        });

        it('debe fallar la validación si falta un campo requerido', async () => {
            // "amount" is missing
            const invalidPayload = {
                name: 'Netflix',
                currency: 'USD',
                frequency: 'monthly',
                nextPaymentDate: new Date().toISOString()
            };

            const response = await request(app)
                .post('/api/subscriptions')
                .send(invalidPayload);

            expect(response.status).toBe(400);
            expect(response.body.success).toBe(false);
            // El guardado ni siquiera debería suceder
            expect(Subscription.prototype.save).not.toHaveBeenCalled();
        });
    });

    describe('GET /api/subscriptions', () => {
        it('debe retornar lista paginada de subscripciones', async () => {
            const mockPaginatedResult = {
                docs: [{ name: 'Netflix', amount: 15 }],
                totalDocs: 1,
                limit: 10,
                page: 1,
                totalPages: 1
            };
            
            vi.spyOn(Subscription, 'paginate').mockResolvedValue(mockPaginatedResult);

            const response = await request(app).get('/api/subscriptions');

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.docs[0].name).toBe('Netflix');
            
            expect(Subscription.paginate).toHaveBeenCalledWith(
                { userId: fakeMongoUserId, isDeleted: false },
                expect.objectContaining({ limit: 10, page: 1, sort: { createdAt: -1 } })
            );
        });
    });

    describe('PUT /api/subscriptions/:id', () => {
        it('debe actualizar subscripción exitosamente', async () => {
            const updatedPayload = { 
                name: 'Netflix',
                amount: 20,
                frequency: 'monthly',
                nextPaymentDate: new Date().toISOString()
            };
            const expectedPayload = {
                ...updatedPayload,
                provider: 'custom'
            };
            const fakeSubId = '507f1f77bcf86cd799439022';

            vi.spyOn(Subscription, 'findOneAndUpdate').mockResolvedValue({
                _id: fakeSubId,
                name: 'Netflix',
                amount: 20
            });

            const response = await request(app)
                .put(`/api/subscriptions/${fakeSubId}`)
                .send(updatedPayload);
            
            console.log('PUT ERROR:', response.body);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.data.amount).toBe(20);
            expect(Subscription.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: fakeSubId, userId: fakeMongoUserId, isDeleted: false },
                { $set: expectedPayload },
                { new: true, runValidators: true }
            );
        });
    });

    describe('DELETE /api/subscriptions/:id', () => {
        it('debe hacer soft-delete a la subscripción estableciendo isDeleted=true y status=cancelled', async () => {
            const fakeSubId = '507f1f77bcf86cd799439033';

            vi.spyOn(Subscription, 'findOneAndUpdate').mockResolvedValue({
                _id: fakeSubId,
                name: 'Netflix',
                status: 'cancelled',
                isDeleted: true
            });

            const response = await request(app).delete(`/api/subscriptions/${fakeSubId}`);

            expect(response.status).toBe(200);
            expect(response.body.success).toBe(true);
            expect(response.body.message).toBe('Suscripción eliminada');
            expect(Subscription.findOneAndUpdate).toHaveBeenCalledWith(
                { _id: fakeSubId, userId: fakeMongoUserId, isDeleted: false },
                { $set: { status: 'cancelled', isDeleted: true } },
                { new: true }
            );
        });
    });
});
