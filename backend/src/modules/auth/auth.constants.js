const AUTH_CONSTANTS = Object.freeze({
  ACCESS_TOKEN_COOKIE: "accessToken",
  REFRESH_TOKEN_COOKIE: "refreshToken",

  ACCESS_TOKEN_MAX_AGE: 15 * 60 * 1000, // 15 minutes
  REFRESH_TOKEN_MAX_AGE: 7 * 24 * 60 * 60 * 1000, // 7 days

  PASSWORD_MIN_LENGTH: 8,

  COOKIE_OPTIONS: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  },
});

module.exports = AUTH_CONSTANTS;