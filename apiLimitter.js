const { RateLimiterRedis } = require("rate-limiter-flexible");
const redisClient = require("./redis");

const MAX_REQUESTS = 2;
const DURATION_SECONDS = 60;

const rateLimiter = new RateLimiterRedis({
  storeClient: redisClient,
  keyPrefix: "page_rate_limit",
  points: MAX_REQUESTS,
  duration: DURATION_SECONDS,
  blockDuration: 60,
});

async function apiLimiter(req, res, next) {
  try {
    const result = await rateLimiter.consume(req.ip);

    // Optional: available inside EJS if you want to display it.
    res.locals.remainingRequests = result.remainingPoints;

    return next();
  } catch (error) {
    // Redis connection/service error
    if (error instanceof Error) {
      console.error("Rate limiter error:", error);

      req.flash(
        "error",
        "We could not process your request right now. Please try again."
      );

      return res.redirect(req.get("Referer") || "/listings");
    }

    // User exceeded the request limit
    const retryAfterSeconds = Math.ceil(error.msBeforeNext / 1000);

    req.flash(
      "error",
      `Too many requests. Please wait ${retryAfterSeconds} seconds and try again.`
    );

    return res.redirect(req.get("Referer") || "/listings");
  }
}

module.exports = apiLimiter;