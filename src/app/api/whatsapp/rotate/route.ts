import { NextRequest, NextResponse } from 'next/server';
import { assignWhatsAppNumber } from '@/lib/whatsapp-rotation';

// GET /api/whatsapp/rotate - 服务端轮播：每次调用分配一个号码，并递增到下一个
// 号码池三级回退（绑定域名 → 全局 → 全部启用兜底），永不因配置空窗返回 500。
export async function GET(request: NextRequest) {
  const host = request.headers.get('host') || '';
  const number = await assignWhatsAppNumber(host);

  if (!number) {
    return NextResponse.json({ error: 'No numbers available' }, { status: 500 });
  }
  return NextResponse.json({ number });
}
