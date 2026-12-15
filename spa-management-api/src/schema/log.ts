import mongoose from 'mongoose';

const logSchema = new mongoose.Schema({
    level: {
        type: String,
        enum: ['info', 'warn', 'error'],
        index: true,
    },
    message: String,
    context: {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', index: true },
        adminEmail: String,
        clientName: String,
        role:   { type: String, enum: ['admin', 'client'] },
        route:  String,
        userAgent: String,
    },
    metadata:   mongoose.Schema.Types.Mixed,
    sessionURL: String,
    timestamp:  { type: Date, default: Date.now, index: true },
});

// Auto-delete logs after 30 days
logSchema.index({ timestamp: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

export const Log = mongoose.model('Log', logSchema);