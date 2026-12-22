import { headers } from 'next/headers';
import type { Metadata } from 'next';
import SportsLanding from './sports-landing';
import { assignWhatsAppNumber } from '@/lib/whatsapp-rotation';

// 每次请求都在服务端执行号码分配（域名绑定 + 轮播递增），HTML 直出正确号码，
// 避免客户端加载空窗期点到兜底号码。
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const h = await headers();
  const host = h.get('host') || '';
  const fitness = host.startsWith('kf3.');

  if (fitness) {
    return {
      title: 'Prime Fitness | Professional Gym Equipment',
      description: 'Premium gym equipment — dumbbells, kettlebells, jump ropes and more. Chat with us on WhatsApp for the full price list.',
      openGraph: {
        title: 'Prime Fitness | Professional Gym Equipment',
        description: 'Premium gym equipment for home and commercial gyms. Get the full price list on WhatsApp.',
      },
    };
  }

  return {
    title: 'Prime Compounds | Testosterone, HGH & Peptides',
    description: 'Sports and performance line — Testosterone, HGH, Peptides and other compounds. Chat with us on WhatsApp for the full price list.',
    openGraph: {
      title: 'Prime Compounds | Testosterone, HGH & Peptides',
      description: 'Sports and performance compounds. Get the full price list on WhatsApp.',
    },
  };
}

export default async function SportsPage() {
  const h = await headers();
  const host = h.get('host') || '';
  const initialNumber = await assignWhatsAppNumber(host);

  // kf2 域名 → 葡萄牙语（巴西市场），其他域名保持英文
  const locale = host.startsWith('kf2.') ? 'pt' : 'en';
  // kf1/kf3/kf4 域名 → 启用 NewsBreak 像素（广告投放跟踪）
  const newsbreak = host.startsWith('kf1.') || host.startsWith('kf3.') || host.startsWith('kf4.');
  // kf1.jiangtang.store 客服站 → 启用 GTM 容器（GTM-PPX4HBCR）
  const gtm = host === 'kf1.jiangtang.store' || host === 'www.kf1.jiangtang.store';
  // kf3.jiangtang.store → 健身器材模式（哑铃/壶铃/跳绳/阻力带，去掉 Testosterone/HGH/Peptides）
  const fitness = host.startsWith('kf3.');

  return <SportsLanding initialNumber={initialNumber} locale={locale} newsbreak={newsbreak} gtm={gtm} fitness={fitness} />;
}
