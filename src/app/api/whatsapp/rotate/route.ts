import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET /api/whatsapp/rotate - 服务端轮播：每次页面加载分配一个号码，并递增到下一个
export async function GET() {
  try {
    const supabase = getSupabaseClient();

    // 获取所有启用的号码
    const { data: numbers, error: numbersError } = await supabase
      .from('whatsapp_numbers')
      .select('id, phone, display, sort_order')
      .eq('enabled', true)
      .order('sort_order', { ascending: true });

    if (numbersError) throw numbersError;
    if (!numbers || numbers.length === 0) {
      return NextResponse.json({ error: 'No numbers available' }, { status: 500 });
    }

    // 获取当前轮播位置
    const { data: rotation } = await supabase
      .from('whatsapp_rotation')
      .select('current_number_id')
      .eq('id', 1)
      .single();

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

    // 更新轮播位置
    await supabase
      .from('whatsapp_rotation')
      .upsert({
        id: 1,
        current_number_id: nextNumberId,
        updated_at: new Date().toISOString(),
      });

    return NextResponse.json({ number: currentNumber });
  } catch (err) {
    console.error('Failed to rotate WhatsApp number:', err);
    return NextResponse.json({ error: 'Failed to get number' }, { status: 500 });
  }
}
