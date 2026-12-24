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

export default async function BrKwaiPage() {
  const h = await headers();
  const host = h.get('host') || '';
  // scope='brk'：优先使用后台绑定的 Kwai 投放链专属号码池（host='brk'），无则回退到域名/全局/全量池
  // ⚠️ 与谷歌链（scope='br'）完全独立：Kwai 与谷歌投放使用各自独立的 WhatsApp 号码池
  const initialNumber = await assignWhatsAppNumber(host, 'brk');
  // tracker='kwai'：Kwai 投放链，加载 Kwai 像素并上报转化（不加载 TikTok/GTM/Google Ads）
  return <BrLanding initialNumber={initialNumber} tracker="kwai" />;
}