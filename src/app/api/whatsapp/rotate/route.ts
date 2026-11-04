import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET /api/whatsapp/rotate - 服务端轮播：每次页面加载分配一个号码，并递增到下一个
// 支持按域名绑定号码：优先取该域名绑定的号码，无绑定时回退到全局号码（host IS NULL）
export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseClient();

    // 当前访问域名（rewrite 后 host 头仍是原始域名）
    const rawHost = request.headers.get('host') || '';
    const host = rawHost.replace(/^www\./, '').toLowerCase();

    // 获取所有启用的号码
    const { data: allNumbers, error: numbersError } = await supabase
      .from('whatsapp_numbers')
      .select('id, phone, display, sort_order, host')
      .eq('enabled', true)
      .order('sort_order', { ascending: true });

    if (numbersError) throw numbersError;
    if (!allNumbers || allNumbers.length === 0) {
      return NextResponse.json({ error: 'No numbers available' }, { status: 500 });
    }

    // 优先：绑定到当前域名的号码；兜底：全局号码（未绑定任何域名）
    const boundNumbers = allNumbers.filter((n) => n.host && n.host.toLowerCase() === host);
    const globalNumbers = allNumbers.filter((n) => !n.host);
    const numbers = boundNumbers.length > 0 ? boundNumbers : globalNumbers;

    if (numbers.length === 0) {
      return NextResponse.json({ error: 'No numbers available' }, { status: 500 });
    }

    // 轮播位置按「域名组」独立记录：绑定域名用域名本身做 key，全局用空串
    const rotationKey = boundNumbers.length > 0 ? host : '';

    const { data: rotationRows } = await supabase
      .from('whatsapp_rotation')
      .select('id, host, current_number_id');

    const rotation = (rotationRows || []).find(
      (r) => (r.host || '') === rotationKey
    );

    let currentNumberId = rotation?.current_number_id;

    // 找到当前号码（如果 id 失效则取第一个）
    let currentNumber = numbers.find((n) => n.id === currentNumberId);
    if (!currentNumber) {
      currentNumber = numbers[0];
      currentNumberId = currentNumber.id;
    }

    // 计算下一个号码（供下一个访客）
    const currentIdx = numbers.findIndex((n) => n.id === currentNumberId);
    const nextIdx = (currentIdx + 1) % numbers.length;
    const nextNumberId = numbers[nextIdx].id;

    // 更新轮播位置（upsert 按 host 维度）
    if (rotation) {
      await supabase
        .from('whatsapp_rotation')
        .update({
          current_number_id: nextNumberId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', rotation.id);
    } else {
      await supabase.from('whatsapp_rotation').insert({
        host: rotationKey || null,
        current_number_id: nextNumberId,
        updated_at: new Date().toISOString(),
      });
    }

    const { host: _omit, ...number } = currentNumber;
    return NextResponse.json({ number });
  } catch (err) {
    console.error('Failed to rotate WhatsApp number:', err);
    return NextResponse.json({ error: 'Failed to get number' }, { status: 500 });
  }
}
