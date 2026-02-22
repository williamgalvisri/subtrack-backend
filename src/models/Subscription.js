const mongoose = require('mongoose');
const mongoosePaginate = require('mongoose-paginate-v2');

const subscriptionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true },
  provider: { type: String, default: 'custom' }, 
  amount: { type: Number, required: true, min: 0 },
  frequency: { 
    type: String, 
    enum: ['weekly', 'monthly', 'quarterly', 'yearly'], 
    default: 'monthly' 
  },
  nextPaymentDate: { type: Date, required: true },
  category: { 
    type: String, 
    enum: ['entertainment', 'productivity', 'health', 'utilities', 'other'],
    default: 'other'
  },
  notes: { type: String, maxlength: 500 },
  cancelUrl: { type: String },
  status: { 
    type: String, 
    enum: ['active', 'paused', 'cancelled'], 
    default: 'active' 
  },
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

subscriptionSchema.plugin(mongoosePaginate);
subscriptionSchema.index({ userId: 1, isDeleted: 1 });

module.exports = mongoose.models.Subscription || mongoose.model('Subscription', subscriptionSchema);
