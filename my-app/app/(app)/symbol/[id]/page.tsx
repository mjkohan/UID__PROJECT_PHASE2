import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ASSETS, getAsset } from '@/lib/market';
import { SymbolView } from './SymbolView';

export function generateStaticParams() {
  return ASSETS.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps<'/symbol/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const a = getAsset(id);
  return { title: a ? `${a.sym} · ${a.name} · FNT` : 'Symbol · FNT' };
}

export default async function SymbolPage({ params }: PageProps<'/symbol/[id]'>) {
  const { id } = await params;
  const a = getAsset(id);
  if (!a) notFound();
  return <SymbolView id={a.id} />;
}
