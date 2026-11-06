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

  return <SportsLanding initialNumber={initialNumber} />;
}
