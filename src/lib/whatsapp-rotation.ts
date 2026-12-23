import { getSupabaseClient } from '@/storage/database/supabase-client';

export interface AssignedNumber {
  id: number;
  phone: string;
  display: string;
  sort_order: number;
}

/**
 * 服务端 WhatsApp 号码分配（域名绑定 + 轮播递增）。
 * 号码池多级回退（保证有号可用）：
 *   1. scope 专属池（如 /br 巴西落地页 host='br' 的号码）
 *   2. 绑定到当前域名的号码（该域名专属轮播）
 *   3. 全局号码（host IS NULL，未绑定任何域名）
 *   4. 所有启用号码（兜底共享，防止配置空窗期无号可用）
 *
 * 同时被 /api/whatsapp/rotate（API）与 /sports、/br 页面（服务端直出）调用。
 * 跨境网络偶发超时，内置重试（最多 3 次）。
 */
export async function assignWhatsAppNumber(
  host: string,
  scope?: string | null
): Promise<AssignedNumber | null> {
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const result = await assignOnce(host, scope);
    if (result) return result;
    if (attempt < maxAttempts) {
      console.warn(`assignWhatsAppNumber attempt ${attempt} failed, retrying...`);
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  console.error('assignWhatsAppNumber: all attempts failed for host', host);
  return null;
}

async function assignOnce(host: string, scope?: string | null): Promise<AssignedNumber | null> {
  try {
    const supabase = getSupabaseClient();
    const normalizedHost = (host || '').replace(/^www\./, '').toLowerCase();
    const normalizedScope = scope ? scope.replace(/^www\./, '').toLowerCase() : null;

    const { data: allNumbers, error: numbersError } = await supabase
      .from('whatsapp_numbers')
      .select('id, phone, display, sort_order, host')
      .eq('enabled', true)
      .order('sort_order', { ascending: true });

    if (numbersError) throw numbersError;
    if (!allNumbers || allNumbers.length === 0) return null;

    // 多级回退选择号码池：scope 专属 → 域名专属 → 全局 → 全量兜底
    const scopeNumbers = normalizedScope
      ? allNumbers.filter((n) => n.host && n.host.toLowerCase() === normalizedScope)
      : [];
    const boundNumbers = allNumbers.filter((n) => n.host && n.host.toLowerCase() === normalizedHost);
    const globalNumbers = allNumbers.filter((n) => !n.host);
    let numbers: typeof allNumbers;
    let rotationKey: string;
    if (scopeNumbers.length > 0) {
      numbers = scopeNumbers;      // scope 专属池（如 /br）：按 scope 独立轮播
      rotationKey = normalizedScope || '';
    } else if (boundNumbers.length > 0) {
      numbers = boundNumbers;      // 域名专属池：按域名独立轮播
      rotationKey = normalizedHost;
    } else if (globalNumbers.length > 0) {
      numbers = globalNumbers;     // 全局池：共享轮播
      rotationKey = '';
    } else {
      numbers = allNumbers;        // 兜底共享池：按域名独立轮播
      rotationKey = normalizedHost;
    }

    // 读取该池的轮播位置
    const { data: rotationRows } = await supabase
      .from('whatsapp_rotation')
      .select('id, host, current_number_id');

    const rotation = (rotationRows || []).find((r) => (r.host || '') === rotationKey);
    const currentNumberId = rotation?.current_number_id;

    let currentNumber = numbers.find((n) => n.id === currentNumberId);
    if (!currentNumber) currentNumber = numbers[0];

    // 计算下一个号码并推进轮播位置（下一个访客使用）
    const currentIdx = numbers.findIndex((n) => n.id === currentNumber.id);
    const nextNumberId = numbers[(currentIdx + 1) % numbers.length].id;

    if (rotation) {
      const { error } = await supabase
        .from('whatsapp_rotation')
        .update({ current_number_id: nextNumberId, updated_at: new Date().toISOString() })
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

    return {
      id: currentNumber.id,
      phone: currentNumber.phone,
      display: currentNumber.display,
      sort_order: currentNumber.sort_order,
    };
  } catch (err) {
    console.error('Failed to assign WhatsApp number (attempt):', err);
    return null;
  }
}
