import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const ADMIN_PASSWORD = 'coolzone2024';

function verifyPassword(request: NextRequest): boolean {
  const password = request.headers.get('x-admin-password');
  return password === ADMIN_PASSWORD;
}

// GET /api/whatsapp/admin/numbers - 获取所有号码（含禁用）
export async function GET(request: NextRequest) {
  if (!verifyPassword(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('whatsapp_numbers')
      .select('*')
      .order('sort_order', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ numbers: data || [] });
  } catch (err) {
    console.error('Failed to fetch numbers:', err);
    return NextResponse.json(
      { error: 'Failed to fetch numbers' },
      { status: 500 }
    );
  }
}

// POST /api/whatsapp/admin/numbers - 添加新号码（无数量限制）
export async function POST(request: NextRequest) {
  if (!verifyPassword(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { phone, display, sortOrder, host } = body;

    if (!phone || !display) {
      return NextResponse.json(
        { error: '请填写号码和显示文本' },
        { status: 400 }
      );
    }

    const cleanPhone = phone.replace(/\D/g, '');
    const cleanHost = typeof host === 'string' && host.trim()
      ? host.trim().replace(/^www\./, '').toLowerCase()
      : null;
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('whatsapp_numbers')
      .insert({
        phone: cleanPhone,
        display,
        sort_order: sortOrder || 99,
        enabled: true,
        host: cleanHost,
      })
      .select()
      .single();

    if (error) {
      // 唯一约束冲突：号码已存在
      if (error.code === '23505' || error.message.includes('duplicate') || error.message.includes('unique')) {
        return NextResponse.json(
          { error: `号码 ${cleanPhone} 已存在，不能重复添加` },
          { status: 409 }
        );
      }
      throw error;
    }

    return NextResponse.json({ success: true, number: data });
  } catch (err) {
    console.error('Failed to add number:', err);
    const msg = err instanceof Error ? err.message : '添加失败';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
