import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const ADMIN_PASSWORD = 'coolzone2024';

function verifyPassword(request: NextRequest): boolean {
  const password = request.headers.get('x-admin-password');
  return password === ADMIN_PASSWORD;
}

// GET /api/whatsapp/admin/stats - 获取点击统计
export async function GET(request: NextRequest) {
  if (!verifyPassword(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = getSupabaseClient();

    // 获取每个号码的点击次数
    const { data: clicks, error: clicksError } = await supabase
      .from('whatsapp_clicks')
      .select('number_id, phone, location, host, created_at');

    if (clicksError) throw clicksError;

    // 获取所有号码
    const { data: numbers, error: numbersError } = await supabase
      .from('whatsapp_numbers')
      .select('id, phone, display')
      .order('sort_order', { ascending: true });

    if (numbersError) throw numbersError;

    // 统计每个号码的点击数
    const stats = (numbers || []).map((num) => {
      const phoneClicks = (clicks || []).filter((c) => c.number_id === num.id);
      const today = new Date().toISOString().split('T')[0];
      const todayClicks = phoneClicks.filter((c) =>
        c.created_at.startsWith(today)
      ).length;

      return {
        id: num.id,
        phone: num.phone,
        display: num.display,
        totalClicks: phoneClicks.length,
        todayClicks,
      };
    });

    // 总点击数
    const totalClicks = clicks?.length || 0;
    const today = new Date().toISOString().split('T')[0];
    const todayTotal = (clicks || []).filter((c) =>
      c.created_at.startsWith(today)
    ).length;

    // 按域名分组统计（每个客服/广告组对应一个域名）
    const byHostMap = new Map<string, { host: string; totalClicks: number; todayClicks: number }>();
    for (const c of clicks || []) {
      const h = c.host || 'jiangtang.store（老数据/未知）';
      const entry = byHostMap.get(h) || { host: h, totalClicks: 0, todayClicks: 0 };
      entry.totalClicks++;
      if (c.created_at.startsWith(today)) entry.todayClicks++;
      byHostMap.set(h, entry);
    }
    const byHost = Array.from(byHostMap.values()).sort((a, b) => b.totalClicks - a.totalClicks);

    return NextResponse.json({
      stats,
      byHost,
      totalClicks,
      todayTotal,
    });
  } catch (err) {
    console.error('Failed to fetch stats:', err);
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    );
  }
}
