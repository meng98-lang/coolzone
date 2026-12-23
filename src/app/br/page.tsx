import { headers } from 'next/headers';
import type { Metadata } from 'next';
import BrLanding from './br-landing';
import { assignWhatsAppNumber } from '@/lib/whatsapp-rotation';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Fábrica de Peptídeos em São Paulo | Qualidade Premium, Preço de Fábrica',
    description:
      'Fábrica de peptídeos com armazém próprio em São Paulo. Qualidade premium, preço de fábrica, amostra de 1 unidade e retirada local. Solicite a tabela de preços pelo WhatsApp.',
    openGraph: {
      title: 'Fábrica de Peptídeos em São Paulo',
      description: 'Qualidade premium, preço de fábrica. Amostra de 1 unidade, retirada em São Paulo.',
    },
  };
}

export default async function BrPage() {
  const h = await headers();
  const host = h.get('host') || '';
  const initialNumber = await assignWhatsAppNumber(host);
  return <BrLanding initialNumber={initialNumber} />;
}