'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/layout/Logo';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Une erreur est survenue.');
        return;
      }

      router.push('/admin');
      router.refresh();
    } catch {
      setError('Impossible de se connecter. Vérifiez votre connexion.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] min-h-0 -mx-4 -my-8 items-center justify-center overflow-hidden bg-blanc-casse px-4 dark:bg-nuit sm:-mx-6 lg:-mx-8">
      <div className="w-full max-w-sm">
        <div className="mb-8 flex justify-center">
          <Logo />
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg dark:bg-marine">
          <h1 className="text-center font-heading text-2xl font-bold">
            Connexion
          </h1>
          <p className="mt-1 text-center text-sm text-marine/60 dark:text-blanc-casse/60">
            Espace administration
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className="mt-1 block w-full rounded-xl border border-sable/50 bg-blanc-casse/50 px-4 py-2.5 text-sm transition-colors focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-nuit dark:bg-nuit/50 dark:focus:border-azur dark:focus:ring-azur/20"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium"
              >
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete="current-password"
                className="mt-1 block w-full rounded-xl border border-sable/50 bg-blanc-casse/50 px-4 py-2.5 text-sm transition-colors focus:border-ocean focus:outline-none focus:ring-2 focus:ring-ocean/20 dark:border-nuit dark:bg-nuit/50 dark:focus:border-azur dark:focus:ring-azur/20"
                placeholder="••••••••"
              />
            </div>

            <div className="h-12">
              {error && (
                <div className="flex h-full items-center rounded-xl bg-red-50 px-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                  {error}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-ocean py-2.5 text-sm font-semibold text-white transition-colors hover:bg-ocean/90 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-azur dark:hover:bg-azur/90"
            >
              {loading ? 'Connexion…' : 'Se connecter'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
