import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET /api/whatsapp/rotate - 服务端轮播：每次页面加载分配一个号码，并递增到下一个
// 号码池三级回退（保证永不返回 500，避免前端降级到硬编码兜底号码）：
//   1. 绑定到当前域名的号码（该域名专属轮播）
//   2. 全局号码（host IS NULL，未绑定任何域名）
//   3. 所有启用号码（兜底共享，防止配置空窗期无号可用）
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

    // 三级回退选择号码池
    const boundNumbers = allNumbers.filter((n) => n.host && n.host.toLowerCase() === host);
    const globalNumbers = allNumbers.filter((n) => !n.host);
    let numbers: typeof allNumbers;
    let rotationKey: string;
    if (boundNumbers.length > 0) {
      numbers = boundNumbers;      // 域名专属池：按域名独立轮播
      rotationKey = host;
    } else if (globalNumbers.length > 0) {
      numbers = globalNumbers;     // 全局池：共享轮播
      rotationKey = '';
    } else {
      numbers = allNumbers;        // 兜底共享池：按域名独立轮播，防止 500
      rotationKey = host;
    }

    // 读取该池的轮播位置
    const { data: rotationRows } = await supabase
      .from('whatsapp_rotation')
      .select('id, host, current_number_id');

    const rotation = (rotationRows || []).find(
      (r) => (r.host || '') === rotationKey
    );

    const currentNumberId = rotation?.current_number_id;

    // 找到当前号码（如果 id 失效则取第一个）
    let currentNumber = numbers.find((n) => n.id === currentNumberId);
    if (!currentNumber) {
      currentNumber = numbers[0];
    }

    // 计算下一个号码（供下一个访客）
    const currentIdx = numbers.findIndex((n) => n.id === currentNumber.id);
    const nextIdx = (currentIdx + 1) % numbers.length;
    const nextNumberId = numbers[nextIdx].id;

    // 更新轮播位置（必须检查 error，避免静默失败导致轮播卡死）
    if (rotation) {
      const { error } = await supabase
        .from('whatsapp_rotation')
        .update({
          current_number_id: nextNumberId,
          updated_at: new Date().toISOString(),
        })
        .eq('id', rotation.id);
      if (error) console.error('Failed to update rotation:', error);
    } else {
      const { error } = await supabase.from('whatsapp_rotation').insert({
        host: rotationKey || null,
        current_number_id: nextNumberId,
        updated_at: new Date().toISOString(),
      });
      if (error) console.error('Failed to insert rotation:', error);
    }

    const { host: _omit, ...number } = currentNumber;
    return NextResponse.json({ number });
  } catch (err) {
    console.error('Failed to rotate WhatsApp number:', err);
    return NextResponse.json({ error: 'Failed to get number' }, { status: 500 });
  }
}
