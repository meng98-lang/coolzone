import { headers } from 'next/headers';
import type { Metadata } from 'next';
import SimpleLanding from './simple-landing';
import { assignWhatsAppNumber } from '@/lib/whatsapp-rotation';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Fábrica de Origem | Direto de São Paulo — Peça seu Desconto no WhatsApp',
    description:
      'Fábrica de origem com envio direto de São Paulo para todo o Brasil. Peça seu desconto pelo WhatsApp agora mesmo.',
    openGraph: {
      title: 'Fábrica de Origem — Direto de São Paulo',
      description: 'Clique no WhatsApp e garanta seu desconto. Entrega para todo o Brasil.',
      images: ['/tk08/hero.jpg'],
    },
  };
}

export default async function Tk08Page() {
  const h = await headers();
  const host = h.get('host') || '';
  // scope='tk08'：独立于 tk01~tk04 的巴西 TikTok 链号码池，无绑定则回退域名/全局/全量池
  const initialNumber = await assignWhatsAppNumber(host, 'tk08');
  return <SimpleLanding initialNumber={initialNumber} />;
}