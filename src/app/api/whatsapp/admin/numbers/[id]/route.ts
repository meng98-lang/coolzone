import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/storage/database/supabase-client';

const ADMIN_PASSWORD = 'coolzone2024';

function verifyPassword(request: NextRequest): boolean {
  const password = request.headers.get('x-admin-password');
  return password === ADMIN_PASSWORD;
}

// PUT /api/whatsapp/admin/numbers/[id] - 更新号码
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyPassword(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { phone, display, enabled, sortOrder, host } = body;

    const supabase = getSupabaseClient();
    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (phone !== undefined) updateData.phone = phone.replace(/\D/g, '');
    if (display !== undefined) updateData.display = display;
    if (enabled !== undefined) updateData.enabled = enabled;
    if (sortOrder !== undefined) updateData.sort_order = sortOrder;
    // host 可显式传 null/空串解除绑定（转为全局号码）
    if (host !== undefined) {
      updateData.host = typeof host === 'string' && host.trim()
        ? host.trim().replace(/^www\./, '').toLowerCase()
        : null;
    }

    const { data, error } = await supabase
      .from('whatsapp_numbers')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({ success: true, number: data });
  } catch (err) {
    console.error('Failed to update number:', err);
    return NextResponse.json(
      { error: 'Failed to update number' },
      { status: 500 }
    );
  }
}

// DELETE /api/whatsapp/admin/numbers/[id] - 删除号码
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyPassword(request)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;

    const supabase = getSupabaseClient();
    const { error } = await supabase
      .from('whatsapp_numbers')
      .delete()
      .eq('id', id);

    if (error) throw error;

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('Failed to delete number:', err);
    return NextResponse.json(
      { error: 'Failed to delete number' },
      { status: 500 }
    );
  }
}
