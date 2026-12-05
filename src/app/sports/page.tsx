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
  const safe = host.startsWith('kf3.');
  const fitness = host.startsWith('kf4.');

  if (fitness) {
    return {
      title: 'Prime Fitness | Professional Gym Equipment',
      description: 'Premium gym equipment — dumbbells, pull-up bars, kettlebells, rowing machines. Chat with us on WhatsApp for the full price list.',
      openGraph: {
        title: 'Prime Fitness | Professional Gym Equipment',
        description: 'Premium gym equipment for home and commercial gyms. Get the full price list on WhatsApp.',
      },
    };
  }

  if (safe) {
    return {
      title: 'Prime Compounds | Sports Supplements',
      description: 'Premium sports nutrition supplements. Chat with us on WhatsApp for the full price list.',
      openGraph: {
        title: 'Prime Compounds | Sports Supplements',
        description: 'Premium sports nutrition supplements. Get the full price list on WhatsApp.',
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
  // kf1/kf4 域名 → 启用 NewsBreak 像素（广告投放跟踪）
  const newsbreak = host.startsWith('kf1.') || host.startsWith('kf4.');
  // kf3 域名 → 安全模式（隐藏敏感关键词，通用产品名，无标签图片）
  const safe = host.startsWith('kf3.');
  // kf4 域名 → 健身器材模式（哑铃/单杠/壶铃/划船机，无敏感词）
  const fitness = host.startsWith('kf4.');

  return <SportsLanding initialNumber={initialNumber} locale={locale} newsbreak={newsbreak} safe={safe} fitness={fitness} />;
}
