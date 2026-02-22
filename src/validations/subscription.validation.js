const { z } = require('zod');

const subscriptionZodSchema = z.object({
  name: z.string().min(1, 'El nombre es obligatorio').max(50, 'El nombre debe tener menos de 50 caracteres'),
  provider: z.string().optional().default('custom'),
  amount: z.number().positive('El monto debe ser numérico y mayor a cero'),
  frequency: z.enum(['weekly', 'monthly', 'quarterly', 'yearly'], {
    errorMap: () => ({ message: 'Frecuencia de pago inválida' })
  }),
  nextPaymentDate: z.string().datetime({ message: "Fecha de pago inválida (debe ser formato ISO 8601)" }),
  category: z.enum(['entertainment', 'productivity', 'health', 'utilities', 'other']).optional(),
  notes: z.string().max(500, 'Las notas no pueden exceder 500 caracteres').optional(),
  cancelUrl: z.string().url('URL de cancelación inválida').optional().or(z.literal('')),
  status: z.enum(['active', 'paused', 'cancelled']).optional()
});

module.exports = {
  subscriptionZodSchema
};
