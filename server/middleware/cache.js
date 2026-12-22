const mongoose = require('mongoose');

const cacheSchema = new mongoose.Schema({
    key: {
        type: String,
        required: true,
        index: true
    },
    value: {
        type: String,
        required: true
    },
    expiresAt: {
        type: Date,
        required: true,
        index: true
    }
});

cacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
const Cache = mongoose.model('Cache', cacheSchema);

const cache = (duration) => {
    return async (req, res, next) => {
        const key = `ad-account:${req.user._id}:${req.path}`;
        
        try {
            const cachedData = await Cache.findOne({
                key,
                expiresAt: { $gt: new Date() }
            });
            
            if (cachedData) {
                return res.json(JSON.parse(cachedData.value));
            }
            
            const originalSend = res.json;
            res.json = async function(body) {
                await Cache.findOneAndUpdate(
                    { key },
                    {
                        value: JSON.stringify(body),
                        expiresAt: new Date(Date.now() + duration * 1000)
                    },
                    { upsert: true }
                );
                
                return originalSend.call(this, body);
            };
            
            next();
        } catch (error) {
            console.error('Cache error:', error);
            next();
        }
    };
};

module.exports = cache;