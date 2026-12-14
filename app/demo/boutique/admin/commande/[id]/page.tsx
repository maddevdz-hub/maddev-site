import type { Metadata } from 'next';

import { FicheCommande } from '@/components/demo/boutique/admin/FicheCommande';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: `Commande ${decodeURIComponent(id)}` };
}

/** La fiche d'une commande. Lue dans le navigateur : rien n'est rendu côté serveur. */
export default async function PageCommande({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <FicheCommande id={decodeURIComponent(id)} />;
}
