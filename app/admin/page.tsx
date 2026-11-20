import type { Metadata } from 'next';
import Link from 'next/link';
import { Building2, CheckCircle, XCircle, MessageSquare, Plus } from 'lucide-react';
import { getAdminStats } from '@/lib/db/queries';
import { getLatestProperties } from '@/lib/db/queries';
import { formatPrice } from '@/lib/format';

export const metadata: Metadata = { title: 'Tableau de bord' };

export default async function AdminDashboardPage() {
  const [stats, latest] = await Promise.all([
    getAdminStats(),
    getLatestProperties(5),
  ]);

  const statCards = [
    {
      label: 'Total biens',
      value: stats.total,
      icon: Building2,
      color: 'bg-ocean/10 text-ocean dark:bg-azur/10 dark:text-white',
    },
    {
      label: 'Disponibles',
      value: stats.available,
      icon: CheckCircle,
      color: 'bg-green-500/10 text-green-600',
    },
    {
      label: 'Vendus / Loués',
      value: stats.soldOrRented,
      icon: XCircle,
      color: 'bg-amber-500/10 text-amber-600',
    },
    {
      label: 'Demandes non lues',
      value: stats.unreadRequests,
      icon: MessageSquare,
      color: 'bg-red-500/10 text-red-600',
      href: '/admin/demandes',
    },
  ];

  const cardClassName =
    'flex items-center gap-4 rounded-xl border border-sable/50 bg-white p-5 shadow-sm transition-shadow hover:shadow-md dark:border-marine/50 dark:bg-marine';

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-marine dark:text-blanc-casse">
            Tableau de bord
          </h1>
          <p className="mt-1 text-sm text-marine/60 dark:text-blanc-casse/60">
            Vue d&apos;ensemble de votre agence
          </p>
        </div>
        <Link
          href="/admin/biens/nouveau"
          className="flex h-10 items-center gap-2 rounded-xl bg-ocean px-4 text-sm font-semibold text-white transition-colors hover:bg-ocean/90 dark:bg-azur dark:hover:bg-azur/90"
        >
          <Plus className="h-4 w-4" />
          Nouveau bien
        </Link>
      </div>

      {/* Stats */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const content = (
            <>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                <card.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-sm text-marine/60 dark:text-blanc-casse/60">
                  {card.label}
                </p>
                <p className="font-heading text-2xl font-bold text-marine dark:text-blanc-casse">
                  {card.value}
                </p>
              </div>
            </>
          );

          if (card.href) {
            return (
              <Link key={card.label} href={card.href} className={cardClassName}>
                {content}
              </Link>
            );
          }

          return (
            <div key={card.label} className={cardClassName}>
              {content}
            </div>
          );
        })}
      </div>

      {/* Recent properties */}
      <div className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-semibold text-marine dark:text-blanc-casse">
            Derniers biens ajoutés
          </h2>
          <Link
            href="/admin/biens"
            className="text-sm font-medium text-ocean hover:underline dark:text-white"
          >
            Voir tout →
          </Link>
        </div>
        <div className="mt-4 overflow-hidden rounded-xl border border-sable/50 bg-white dark:border-marine/50 dark:bg-marine">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-sable/30 dark:border-marine/30">
                <th className="px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60">
                  Référence
                </th>
                <th className="px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60">
                  Titre
                </th>
                <th className="hidden px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60 sm:table-cell">
                  Prix
                </th>
                <th className="hidden px-4 py-3 text-left font-medium text-marine/60 dark:text-blanc-casse/60 md:table-cell">
                  Statut
                </th>
              </tr>
            </thead>
            <tbody>
              {latest.map((prop) => (
                <tr
                  key={prop.id}
                  className="border-b border-sable/20 last:border-0 dark:border-marine/20"
                >
                  <td className="px-4 py-3 font-mono text-xs text-marine/60 dark:text-blanc-casse/60">
                    {prop.reference}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/admin/biens/${prop.id}/modifier`}
                      className="font-medium text-marine hover:text-ocean dark:text-blanc-casse dark:hover:text-white"
                    >
                      {prop.title}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 font-medium text-or sm:table-cell">
                    {formatPrice(prop.price, prop.pricePeriod)}
                  </td>
                  <td className="hidden px-4 py-3 md:table-cell">
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                        prop.status === 'disponible'
                          ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                          : prop.status === 'vendu'
                            ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                      }`}
                    >
                      {prop.status === 'disponible'
                        ? 'Disponible'
                        : prop.status === 'vendu'
                          ? 'Vendu'
                          : 'Loué'}
                    </span>
                  </td>
                </tr>
              ))}
              {latest.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-marine/40 dark:text-blanc-casse/40"
                  >
                    Aucun bien pour le moment
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}