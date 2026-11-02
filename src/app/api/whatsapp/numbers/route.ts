import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// GET /api/whatsapp/numbers - 获取启用的 WhatsApp 号码（前台轮播用）
export async function GET() {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('whatsapp_numbers')
      .select('id, phone, display, sort_order')
      .eq('enabled', true)
      .order('sort_order', { ascending: true });

    if (error) throw error;

    return NextResponse.json({ numbers: data || [] });
  } catch (err) {
    console.error('Failed to fetch WhatsApp numbers:', err);
    return NextResponse.json(
      { error: 'Failed to fetch numbers' },
      { status: 500 }
    );
  }
}
