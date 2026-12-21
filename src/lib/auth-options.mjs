/** @param {import("pg").Pool} database
 * @returns {import("better-auth").BetterAuthOptions} */
export function authOptions(database) {
  return {
    database,
    appName: "কক্ষপথ",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 16,
    },
    session: { expiresIn: 8 * 60 * 60, disableSessionRefresh: true },
    rateLimit: {
      enabled: true,
      storage: "database",
      customRules: { "/sign-in/email": { window: 60, max: 8 } },
    },
    advanced: { cookiePrefix: "kokkhopoth" },
  };
}
