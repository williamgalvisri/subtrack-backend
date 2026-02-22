const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
    {
        // Datos sincronizados (Clerk)
        clerkId: { type: String, required: true, unique: true, index: true },
        email: { type: String, required: true, unique: true },
        firstName: { type: String },
        lastName: { type: String },
        photoUrl: { type: String },

        // Datos Propios (SubTrack)
        isActive: { type: Boolean, default: true },
        plan: { type: String, enum: ['free', 'premium', 'pro'], default: 'free' },
        
        settings: {
            currency: { type: String, default: 'USD' },
            theme: { type: String, default: 'system' }
        },
        
        notificationPreferences: {
            emailAlerts: { type: Boolean, default: true },
            weeklySummary: { type: Boolean, default: false }
        }
    },
    { timestamps: true }
);

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
