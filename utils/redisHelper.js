// utils/cache.js

const redis = require("../redis.js");

const invalidateListingCaches = async (...categories) => {
    const keys = ["listings:all"];

    categories.forEach(category => {
        if (category) {
            keys.push(`listings:category:${category}`);
        }
    });

    await redis.del(...keys);

    console.log("Invalidated cache:", keys);
};

module.exports = {
    invalidateListingCaches
};