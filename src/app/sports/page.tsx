import { headers } from 'next/headers';
import SportsLanding from './sports-landing';
import { assignWhatsAppNumber } from '@/lib/whatsapp-rotation';

// 每次请求都在服务端执行号码分配（域名绑定 + 轮播递增），HTML 直出正确号码，
// 避免客户端加载空窗期点到兜底号码。
export const dynamic = 'force-dynamic';

export default async function SportsPage() {
  const h = await headers();
  const host = h.get('host') || '';
  const initialNumber = await assignWhatsAppNumber(host);

  // kf2 域名 → 葡萄牙语（巴西市场），其他域名保持英文
  const locale = host.startsWith('kf2.') ? 'pt' : 'en';
  // kf1 域名 → 启用 NewsBreak 像素（广告投放跟踪）
  const newsbreak = host.startsWith('kf1.');
  // kf3 域名 → 安全模式（隐藏敏感关键词，通用产品名，无标签图片）
  const safe = host.startsWith('kf3.');

  return <SportsLanding initialNumber={initialNumber} locale={locale} newsbreak={newsbreak} safe={safe} />;
}
