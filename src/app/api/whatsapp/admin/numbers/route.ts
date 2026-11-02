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

// POST /api/whatsapp/admin/numbers - 添加新号码
export async function POST(request: NextRequest) {
  if (!verifyPassword(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { phone, display, sortOrder } = body;

    if (!phone || !display) {
      return NextResponse.json(
        { error: 'Missing phone or display' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('whatsapp_numbers')
      .insert({
        phone: phone.replace(/\D/g, ''),
        display,
        sort_order: sortOrder || 99,
        enabled: true,
      })
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, number: data });
  } catch (err) {
    console.error('Failed to add number:', err);
    return NextResponse.json(
      { error: 'Failed to add number' },
      { status: 500 }
    );
  }
}
