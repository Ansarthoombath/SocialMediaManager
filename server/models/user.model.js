const mongoose = require('mongoose');

const socialAccountSchema = new mongoose.Schema({
    id: { type: String, required: true },
    name: { type: String },
    username: { type: String },
    profilePicture: { type: String },
    accessToken: { type: String, required: true },
    email: { type: String },
    adAccounts: [{  // Ad accounts related to the platform (Facebook only)
        id: String,
        name: String,
        status: Number,
        currency: String,
        amountSpent: Number,
        balance: Number,
        businessName: String,
        timezone: String
    }]
});

const userSchema = new mongoose.Schema({
    email: { 
        type: String, 
        required: true,
    },
    userId: String,  // Could be Facebook or Instagram user ID
    primaryPlatform: { 
        type: String, 
        required: true, 
        enum: ['facebook', 'instagram'] 
    }, // Platform they initially authenticated with

    // Social platform account details
    facebook: socialAccountSchema,
    instagram: socialAccountSchema,

    // OAuth-related fields (optional if needed for debugging purposes)
    currentCode: { type: String, required: false },
    codes: { type: [String], default: [] } // Array to store multiple received OAuth codes
}, { timestamps: true });

const User = mongoose.model('AuthUser', userSchema);

module.exports = User;
