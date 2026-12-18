
import rateLimit from "express-rate-limit";

// Login: limit repeated login attempts from one IP.
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

// Registration: prevent automated account creation.
export const registrationRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many registration attempts. Please try again later.",
  },
});

// Password change: limit repeated attempts to guess the current password.
export const changePasswordRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password change attempts. Please try again later.",
  },
});

function customerSubmissionLimiter(limit: number) {
  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    keyGenerator: (_req, res) => String(res.locals.authUser.id),
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { success: false, message: "Too many submissions. Please try again in 15 minutes." },
  });
}

export const contactRateLimiter = customerSubmissionLimiter(4);
export const enquiryRateLimiter = customerSubmissionLimiter(8);
