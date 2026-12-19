import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { getAuth } from '../server/auth';
import { getDb } from './client';
import { authUsers } from './schema';

const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.ADMIN_PASSWORD;
const name = process.env.ADMIN_NAME?.trim() || 'Équipe TABLÉO';

if (!email || !password) {
  throw new Error(
    'Définissez ADMIN_EMAIL et ADMIN_PASSWORD avant de lancer ce script.'
  );
}

if (password.length < 10) {
  throw new Error('ADMIN_PASSWORD doit contenir au moins 10 caractères.');
}

const main = async () => {
  const db = getDb();
  const [existing] = await db
    .select({ id: authUsers.id })
    .from(authUsers)
    .where(eq(authUsers.email, email))
    .limit(1);

  if (!existing) {
    await getAuth().api.signUpEmail({
      body: {
        email,
        password,
        name,
      },
    });
  }

  await db
    .update(authUsers)
    .set({ role: 'admin', emailVerified: true })
    .where(eq(authUsers.email, email));

  console.log(`Compte admin prêt : ${email}`);
  process.exit(0);
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
