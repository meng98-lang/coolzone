import { NextRequest, NextResponse } from 'next/server';
import { assignWhatsAppNumber } from '@/lib/whatsapp-rotation';

// GET /api/whatsapp/rotate?scope=<scope> - 服务端轮播：每次调用分配一个号码，并递增到下一个
// 号码池多级回退（scope 专属 → 绑定域名 → 全局 → 全部启用兜底），永不因配置空窗返回 500。
// scope 可选：如 'br'（巴西落地页专属池），不传则按访问域名分配。
export async function GET(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const scope = request.nextUrl.searchParams.get('scope');
  const number = await assignWhatsAppNumber(host, scope);

  if (!number) {
    return NextResponse.json({ error: 'No numbers available' }, { status: 500 });
  }
  return NextResponse.json({ number });
}