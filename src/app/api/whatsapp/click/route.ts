import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

// POST /api/whatsapp/click - 记录 WhatsApp 点击
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { numberId, phone, location, host } = body;

    if (!phone || !location) {
      return NextResponse.json(
        { error: 'Missing phone or location' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseClient();
    const userAgent = request.headers.get('user-agent') || '';
    const referrer = request.headers.get('referer') || '';

    const { error } = await supabase.from('whatsapp_clicks').insert({
      number_id: numberId || null,
      phone,
      location,
      host: typeof host === 'string' ? host.slice(0, 100) : null,
      user_agent: userAgent,
      referrer,
    });

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Failed to record click:', err);
    return NextResponse.json(
      { error: 'Failed to record click' },
      { status: 500 }
    );
  }
}
