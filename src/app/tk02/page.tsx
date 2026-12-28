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

export default async function TkPage() {
  const h = await headers();
  const host = h.get('host') || '';
  // scope='tk02'：优先使用后台绑定的巴西 TikTok 投放链专属号码池（host='tk02'），与 tk01 相互独立，无则回退到域名/全局/全量池
  const initialNumber = await assignWhatsAppNumber(host, 'tk02');
  return <BrLanding initialNumber={initialNumber} tracker="tk02" />;
}