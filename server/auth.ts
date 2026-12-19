import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { admin } from 'better-auth/plugins/admin';
import { getDb } from '../db/client';
import {
  authAccounts,
  authSessions,
  authUsers,
  authVerifications,
} from '../db/schema';
import { sendAuthEmail } from './email';

const baseURL = process.env.BETTER_AUTH_URL ?? 'http://localhost:8787';

const trustedOrigins = [
  'http://localhost:5173',
  'http://localhost:4173',
  'https://tableo.ca',
  'https://www.tableo.ca',
  'https://api.tableo.ca',
  'https://tableo-api-production.up.railway.app',
];

const requireEmailVerification =
  process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === 'true';

let authInstance: ReturnType<typeof betterAuth<any>> | null = null;

export const getAuth = () => {
  if (authInstance) return authInstance;

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) {
    throw new Error('BETTER_AUTH_SECRET manquante dans les variables d’environnement.');
  }

  authInstance = betterAuth({
    appName: 'TABLÉO',
    baseURL,
    secret,
    database: drizzleAdapter(getDb(), {
      provider: 'pg',
      schema: {
        user: authUsers,
        session: authSessions,
        account: authAccounts,
        verification: authVerifications,
      },
    }),
    trustedOrigins,
    rateLimit: {
      enabled: true,
      window: 60,
      max: 100,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      requireEmailVerification,
      sendResetPassword: async ({
        user,
        url,
      }: {
        user: { email: string };
        url: string;
      }) => {
        await sendAuthEmail({
          to: user.email,
          subject: 'Réinitialiser votre mot de passe TABLÉO',
          url,
          intro: 'Vous avez demandé à réinitialiser le mot de passe de votre Espace Famille.',
          action: 'Choisir un nouveau mot de passe',
        });
      },
    },
    emailVerification: {
      sendOnSignUp: requireEmailVerification,
      sendVerificationEmail: async ({
        user,
        url,
      }: {
        user: { email: string };
        url: string;
      }) => {
        await sendAuthEmail({
          to: user.email,
          subject: 'Confirmez votre adresse courriel TABLÉO',
          url,
          intro: 'Merci de confirmer votre adresse pour activer votre Espace Famille.',
          action: 'Confirmer mon adresse',
        });
      },
    },
    plugins: [admin()],
    advanced: {
      useSecureCookies: process.env.NODE_ENV === 'production',
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
      },
    },
  });

  return authInstance;
};

