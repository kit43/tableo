import React, { useEffect, useState } from 'react';
import { ArrowLeft, KeyRound, ShieldCheck } from 'lucide-react';
import {
  authRequest,
  AuthUser,
  getAuthSession,
  signOutAuth,
} from '../lib/auth-client';

interface AdminAuthGateProps {
  children: React.ReactNode;
  onExit: () => void;
}

export const AdminAuthGate: React.FC<AdminAuthGateProps> = ({
  children,
  onExit,
}) => {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    getAuthSession()
      .then((user) => setCurrentUser(user))
      .finally(() => setChecking(false));
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Entrez votre courriel et votre mot de passe.');
      return;
    }

    setBusy(true);
    try {
      const result = await authRequest<{ user: AuthUser }>('/sign-in/email', {
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError('Courriel ou mot de passe incorrect.');
        return;
      }

      const user = result.data?.user;

      if (user?.role !== 'admin') {
        await signOutAuth();
        setError("Ce compte n'a pas les droits administrateur.");
        return;
      }

      setPassword('');
      setCurrentUser(user);
    } catch {
      setError('API indisponible. Réessayez dans un instant.');
    } finally {
      setBusy(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F9F8F6] font-sans-custom">
        <p className="font-serif-custom text-xl tracking-widest text-[#2F5D50]">
          TABLÉO ADMIN
        </p>
      </div>
    );
  }

  if (currentUser?.role === 'admin') {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#2F5D50] p-4 font-sans-custom">
      <div className="w-full max-w-md overflow-hidden rounded-lg bg-white shadow-2xl">
        <div className="flex items-center justify-center border-b border-[#D9BE96] bg-[#F9F8F6] px-6 py-5">
          <img src="logo_tableo.png" alt="TABLÉO" className="h-10 w-auto" />
        </div>

        <div className="p-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE8DC] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-widest text-[#2F5D50]">
            <ShieldCheck size={12} />
            Accès équipe uniquement
          </span>
          <h1 className="mt-3 font-serif-custom text-2xl font-black uppercase leading-tight text-[#2F5D50]">
            CONNEXION ADMIN
          </h1>
          <p className="mt-1 text-[11px] leading-relaxed text-gray-600">
            Cet espace est réservé aux personnes autorisées de l’équipe TABLÉO.
          </p>

          <form onSubmit={submit} className="mt-5 space-y-3">
            <label className="block text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
              Courriel professionnel
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError('');
                }}
                className="mt-1 w-full rounded-[4px] border border-[#2F5D50]/25 px-3 py-2.5 text-xs focus:border-[#2F5D50] focus:outline-hidden"
                placeholder="prenom@tableo.ca"
              />
            </label>

            <label className="block text-[9px] font-bold uppercase tracking-wide text-[#2F5D50]">
              Mot de passe
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError('');
                }}
                className="mt-1 w-full rounded-[4px] border border-[#2F5D50]/25 px-3 py-2.5 text-xs focus:border-[#2F5D50] focus:outline-hidden"
                placeholder="••••••••••"
              />
            </label>

            {error && (
              <p className="text-[11px] font-bold text-[#C96E4B]" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-1.5 rounded-[25px] bg-[#C96E4B] py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#C96E4B]/90 disabled:opacity-60"
            >
              <KeyRound size={14} />
              {busy ? 'CONNEXION...' : 'OUVRIR LE POSTE DE PILOTAGE'}
            </button>
          </form>

          <button
            type="button"
            onClick={onExit}
            className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-[#7A9E7E] hover:text-[#2F5D50]"
          >
            <ArrowLeft size={12} />
            Retour au site famille
          </button>
        </div>
      </div>
    </div>
  );
};
