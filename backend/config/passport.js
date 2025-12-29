import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { handleGoogleOAuth } from '../services/oauth.service.js';

/**
 * Configure Google OAuth Strategy
 * OAuth users MUST exist in MongoDB - no bypassing database
 */
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        callbackURL: process.env.GOOGLE_CALLBACK_URL || '/api/auth/google/callback',
      },
      async (accessToken, refreshToken, profile, done) => {
        try {
          // Handle OAuth: Create or fetch user from MongoDB
          // This ensures OAuth users MUST exist in database
          const result = await handleGoogleOAuth(profile);

          // Pass user data to callback route
          // JWT is already generated in handleGoogleOAuth (from database)
          return done(null, {
            user: {
              userId: result.user.id,
              organizationId: result.user.organizationId,
              role: result.user.role,
              email: result.user.email,
            },
            token: result.token,
            isNewUser: result.isNewUser,
          });
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );
} else {
  console.warn("Skipping Google OAuth Strategy: Missing GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET");
}

/**
 * Serialize user for session (minimal data)
 */
passport.serializeUser((user, done) => {
  done(null, user);
});

/**
 * Deserialize user from session
 */
passport.deserializeUser((user, done) => {
  done(null, user);
});

export default passport;

