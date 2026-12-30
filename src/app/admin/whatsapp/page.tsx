'use client';

import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, X, MessageCircle, BarChart3, Phone, Eye, EyeOff } from 'lucide-react';

interface WhatsAppNumber {
  id: number;
  phone: string;
  display: string;
  enabled: boolean;
  sort_order: number;
  host: string | null;
  created_at: string;
}

interface NumberStats {
  id: number;
  phone: string;
  display: string;
  totalClicks: number;
  todayClicks: number;
}

interface HostStats {
  host: string;
  totalClicks: number;
  todayClicks: number;
}

// 可绑定的客服域名（空 = 全局通用，所有域名都参与轮播）
const HOST_OPTIONS = [
  { value: '', label: '全局通用（所有域名轮播）' },
  { value: 'br', label: '巴西谷歌链 /brplus（巴西专属）' },
  { value: 'brk', label: '巴西 Kwai 链 /brk（Kwai 专属）' },
  { value: 'tk01', label: '巴西 TikTok 链 /tk01（TK 专属）' },
  { value: 'tk02', label: '巴西 TikTok 链 /tk02（TK 专属）' },
  { value: 'tk03', label: '巴西 TikTok 链 /tk03（TK 专属）' },
  { value: 'tk04', label: '巴西 TikTok 链 /tk04（TK 专属）' },
  { value: 'tk05', label: '巴西 TikTok 链 /tk05（TK 专属）' },
  { value: 'tk06', label: '巴西 TikTok 链 /tk06（TK 专属）' },
  { value: 'tk07', label: '巴西 TikTok 链 /tk07（TK 专属）' },
  { value: 'tk08', label: '巴西 TikTok 链 /tk08（TK 专属）' },
  { value: 'jiangtang.store', label: 'jiangtang.store（主域名）' },
  { value: 'kf1.jiangtang.store', label: 'kf1.jiangtang.store（客服）' },
  { value: 'kf2.jiangtang.store', label: 'kf2.jiangtang.store（客服）' },
  { value: 'kf3.jiangtang.store', label: 'kf3.jiangtang.store（客服）' },
  { value: 'kf4.jiangtang.store', label: 'kf4.jiangtang.store（客服）' },
  { value: 'gg01.jiangtang.store', label: 'gg01.jiangtang.store（谷歌投放）' },
];

export default function WhatsAppAdminPage() {
  const [password, setPassword] = useState('');
  const [isAuth, setIsAuth] = useState(false);
  const [numbers, setNumbers] = useState<WhatsAppNumber[]>([]);
  const [stats, setStats] = useState<NumberStats[]>([]);
  const [totalClicks, setTotalClicks] = useState(0);
  const [todayTotal, setTodayTotal] = useState(0);
  const [byHost, setByHost] = useState<HostStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // 新增号码表单
  const [newPhone, setNewPhone] = useState('');
  const [newDisplay, setNewDisplay] = useState('');
  const [newHost, setNewHost] = useState('');
  const [adding, setAdding] = useState(false);

  // 编辑状态
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editPhone, setEditPhone] = useState('');
  const [editDisplay, setEditDisplay] = useState('');
  const [editHost, setEditHost] = useState('');

  const fetchData = async (pwd: string) => {
    try {
      const [numbersRes, statsRes] = await Promise.all([
        fetch('/api/whatsapp/admin/numbers', {
          headers: { 'x-admin-password': pwd },
        }),
        fetch('/api/whatsapp/admin/stats', {
          headers: { 'x-admin-password': pwd },
        }),
      ]);

      if (!numbersRes.ok) throw new Error('Failed to fetch numbers');
      if (!statsRes.ok) throw new Error('Failed to fetch stats');

      const numbersData = await numbersRes.json();
      const statsData = await statsRes.json();

      setNumbers(numbersData.numbers || []);
      setStats(statsData.stats || []);
      setTotalClicks(statsData.totalClicks || 0);
      setTodayTotal(statsData.todayTotal || 0);
      setByHost(statsData.byHost || []);
      setIsAuth(true);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
      setIsAuth(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    fetchData(password);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhone || !newDisplay) {
      setError('请填写号码和显示文本');
      return;
    }

    setAdding(true);
    setError('');
    try {
      const res = await fetch('/api/whatsapp/admin/numbers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({
          phone: newPhone,
          display: newDisplay,
          sortOrder: numbers.length + 1,
          host: newHost || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to add');
      }

      setSuccess('号码添加成功');
      setNewPhone('');
      setNewDisplay('');
      setNewHost('');
      fetchData(password);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add');
    } finally {
      setAdding(false);
    }
  };

  const handleUpdate = async (id: number) => {
    try {
      const res = await fetch(`/api/whatsapp/admin/numbers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({
          phone: editPhone,
          display: editDisplay,
          host: editHost || null,
        }),
      });

      if (!res.ok) throw new Error('Failed to update');

      setSuccess('更新成功');
      setEditingId(null);
      fetchData(password);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update');
    }
  };

  const handleToggle = async (id: number, enabled: boolean) => {
    try {
      const res = await fetch(`/api/whatsapp/admin/numbers/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': password,
        },
        body: JSON.stringify({ enabled: !enabled }),
      });

      if (!res.ok) throw new Error('Failed to toggle');

      fetchData(password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to toggle');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个号码吗？')) return;

    try {
      const res = await fetch(`/api/whatsapp/admin/numbers/${id}`, {
        method: 'DELETE',
        headers: { 'x-admin-password': password },
      });

      if (!res.ok) throw new Error('Failed to delete');

      setSuccess('删除成功');
      fetchData(password);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete');
    }
  };

  const getStatsForNumber = (id: number) => {
    return stats.find((s) => s.id === id);
  };

  if (!isAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md">
          <div className="flex items-center gap-3 mb-6">
            <MessageCircle className="w-8 h-8 text-green-600" />
            <h1 className="text-2xl font-bold text-gray-900">WhatsApp 管理</h1>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                管理员密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="输入密码"
              />
            </div>
            {error && (
              <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
            >
              {loading ? '登录中...' : '登录'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MessageCircle className="w-8 h-8 text-green-600" />
          <h1 className="text-2xl font-bold text-gray-900">WhatsApp 号码管理</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-lg">
            <BarChart3 className="w-5 h-5 text-blue-600" />
            <span className="text-sm text-blue-600">
              今日点击: <strong>{todayTotal}</strong> | 总计: <strong>{totalClicks}</strong>
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-600 rounded-xl flex items-center gap-2">
          <X className="w-5 h-5" />
          {error}
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 text-green-600 rounded-xl flex items-center gap-2">
          <Save className="w-5 h-5" />
          {success}
        </div>
      )}

      {/* 按域名分组的客服客资统计 */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          各客服/广告组客资（按域名统计）
        </h2>
        <p className="text-xs text-gray-400 mb-4">
          每个客服用独立域名投放：主站 jiangtang.store、kf1~kf4.jiangtang.store。此处统计各域名的 WhatsApp 点击客资数。
        </p>
        {byHost.length === 0 ? (
          <p className="text-sm text-gray-400">暂无域名统计数据</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {byHost.map((h) => (
              <div key={h.host} className="rounded-xl border border-gray-200 p-4">
                <p className="text-sm font-semibold text-gray-900 truncate">{h.host}</p>
                <p className="mt-1 text-xs text-gray-500">
                  今日 <strong className="text-green-600">{h.todayClicks}</strong> · 总计 <strong className="text-blue-600">{h.totalClicks}</strong>
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 巴西谷歌链专属号码 */}
      <div className="bg-[#14213d] rounded-2xl shadow p-6 text-white">
        <div className="flex items-center gap-2 mb-2">
          <MessageCircle className="w-5 h-5 text-[#fca311]" />
          <h2 className="text-lg font-bold">巴西谷歌链 /brplus · 更换 WhatsApp</h2>
        </div>
        <p className="text-sm text-white/70 leading-relaxed">
          谷歌投放页 <strong className="text-[#fca311]">jiangtang.store/brplus</strong> 的按钮号码按以下顺序取号：
          ① 下方列表中选择绑定「巴西谷歌链 /brplus」的号码（可多个，自动轮播）→ ② 绑定主域名的号码 →
          ③ 全局通用号码 → ④ 全部启用号码兜底。与 Kwai 链 /brk 号码池完全独立。
        </p>
        <p className="mt-3 text-sm text-white/70 leading-relaxed">
          <strong className="text-white">换号方法：</strong>在下方「添加新号码」填入新客服号码，归属选
          <span className="mx-1 px-2 py-0.5 rounded bg-[#fca311]/20 text-[#fca311] font-semibold">巴西谷歌链 /brplus（巴西专属）</span>
          ，保存后立即生效；旧号码可点「眼睛」禁用或删除。
        </p>
      </div>

      {/* 巴西 Kwai 链专属号码 */}
      <div className="bg-[#0e1712] rounded-2xl shadow p-6 text-white mt-4">
        <div className="flex items-center gap-2 mb-2">
          <MessageCircle className="w-5 h-5 text-[#d4af37]" />
          <h2 className="text-lg font-bold">巴西 Kwai 链 /brk · 更换 WhatsApp</h2>
        </div>
        <p className="text-sm text-white/70 leading-relaxed">
          Kwai 投放页 <strong className="text-[#d4af37]">jiangtang.store/brk</strong> 的按钮号码按以下顺序取号：
          ① 下方列表中选择绑定「巴西 Kwai 链 /brk」的号码（可多个，自动轮播）→ ② 绑定主域名的号码 →
          ③ 全局通用号码 → ④ 全部启用号码兜底。
          <strong className="text-white">与谷歌链 /brplus 的号码池完全独立</strong>，各自更换互不影响。
        </p>
        <p className="mt-3 text-sm text-white/70 leading-relaxed">
          <strong className="text-white">换号方法：</strong>在下方「添加新号码」填入新客服号码，归属选
          <span className="mx-1 px-2 py-0.5 rounded bg-[#d4af37]/20 text-[#d4af37] font-semibold">巴西 Kwai 链 /brk（Kwai 专属）</span>
          ，保存后立即生效；旧号码可点「眼睛」禁用或删除。
        </p>
      </div>

      {/* 巴西 TikTok 链专属号码 (tk01~tk08) */}
      <div className="bg-[#16181d] rounded-2xl shadow p-6 text-white mt-4">
        <div className="flex items-center gap-2 mb-2">
          <MessageCircle className="w-5 h-5 text-[#69C9D0]" />
          <h2 className="text-lg font-bold">巴西 TikTok 链 /tk01~tk08 · 更换 WhatsApp</h2>
        </div>
        <p className="text-sm text-white/70 leading-relaxed">
          TikTok 投放页 <strong className="text-[#69C9D0]">brtaiabc.shop/tk01</strong>~<strong className="text-[#69C9D0]">/tk08</strong>（jiangtang.store 同路径同页面）的按钮号码按以下顺序取号：
          ① 下方列表中选择绑定对应「巴西 TikTok 链 /tkXX」的号码（可多个，自动轮播）→ ② 绑定域名的号码 →
          ③ 全局通用号码 → ④ 全部启用号码兜底。
          <strong className="text-white">各条链 /tk01~tk08 的号码池互相独立</strong>，且与谷歌链 /brplus、Kwai 链 /brk 完全独立，各自更换互不影响。
        </p>
        <p className="mt-3 text-sm text-white/70 leading-relaxed">
          <strong className="text-white">换号方法：</strong>在下方「添加新号码」填入新客服号码，归属选对应的
         <span className="mx-1 px-2 py-0.5 rounded bg-[#69C9D0]/20 text-[#69C9D0] font-semibold">巴西 TikTok 链 /tk05（TK 专属）</span>
         等标签，保存后立即生效；旧号码可点「眼睛」禁用或删除。
        </p>
      </div>

      {/* 添加新号码 */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Plus className="w-5 h-5" />
          添加新号码
        </h2>
        <form onSubmit={handleAdd} className="flex gap-4 flex-wrap">
          <input
            type="text"
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder="号码（如：85260514855）"
            className="flex-1 min-w-[180px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <input
            type="text"
            value={newDisplay}
            onChange={(e) => setNewDisplay(e.target.value)}
            placeholder="显示文本（如：+852 6051 4855）"
            className="flex-1 min-w-[180px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
          />
          <select
            value={newHost}
            onChange={(e) => setNewHost(e.target.value)}
            className="min-w-[220px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 bg-white"
          >
            {HOST_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button
            type="submit"
            disabled={adding}
            className="px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {adding ? '添加中...' : '添加'}
          </button>
        </form>
      </div>

      {/* 号码列表 */}
      <div className="bg-white rounded-2xl shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-bold text-gray-900">号码列表</h2>
          <p className="text-sm text-gray-500 mt-1">
            绑定专属域名的号码只在该域名轮播；「全局轮播」号码在没有绑定号码的域名下使用
          </p>
        </div>
        <div className="divide-y divide-gray-200">
          {numbers.map((num) => {
            const numStats = getStatsForNumber(num.id);
            return (
              <div
                key={num.id}
                className={`px-6 py-4 flex items-center gap-4 ${!num.enabled ? 'bg-gray-50 opacity-60' : ''}`}
              >
                <div className="flex-1">
                  {editingId === num.id ? (
                    <div className="flex gap-2 flex-wrap">
                      <input
                        type="text"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded text-sm"
                      />
                      <input
                        type="text"
                        value={editDisplay}
                        onChange={(e) => setEditDisplay(e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded text-sm"
                      />
                      <select
                        value={editHost}
                        onChange={(e) => setEditHost(e.target.value)}
                        className="px-3 py-1 border border-gray-300 rounded text-sm bg-white"
                      >
                        {HOST_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleUpdate(num.id)}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm"
                      >
                        保存
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1 bg-gray-300 text-gray-700 rounded text-sm"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Phone className="w-5 h-5 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{num.display}</p>
                        <p className="text-sm text-gray-500">{num.phone}</p>
                        <p className="text-xs mt-0.5">
                          {num.host ? (
                            num.host === 'br' ? (
                              <span className="inline-block px-2 py-0.5 bg-orange-50 text-orange-600 rounded">巴西谷歌链 /brplus 专属</span>
                            ) : num.host === 'brk' ? (
                              <span className="inline-block px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded">巴西 Kwai 链 /brk 专属</span>
                            ) : num.host === 'tk01' ? (
                              <span className="inline-block px-2 py-0.5 bg-cyan-50 text-cyan-600 rounded">巴西 TikTok 链 /tk01 专属</span>
                            ) : (
                              <span className="inline-block px-2 py-0.5 bg-purple-50 text-purple-600 rounded">专属：{num.host}</span>
                            )
                          ) : (
                            <span className="inline-block px-2 py-0.5 bg-gray-100 text-gray-500 rounded">全局轮播</span>
                          )}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-4">
                  {numStats && (
                    <div className="text-sm text-gray-500">
                      点击: {numStats.totalClicks} (今日 {numStats.todayClicks})
                    </div>
                  )}

                  <button
                    onClick={() => handleToggle(num.id, num.enabled)}
                    className={`p-2 rounded-lg ${num.enabled ? 'text-green-600 bg-green-50' : 'text-gray-400 bg-gray-100'}`}
                    title={num.enabled ? '禁用' : '启用'}
                  >
                    {num.enabled ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
                  </button>

                  {editingId !== num.id && (
                    <>
                      <button
                        onClick={() => {
                          setEditingId(num.id);
                          setEditPhone(num.phone);
                          setEditDisplay(num.display);
                          setEditHost(num.host || '');
                        }}
                        className="p-2 text-blue-600 bg-blue-50 rounded-lg"
                      >
                        编辑
                      </button>
                      <button
                        onClick={() => handleDelete(num.id)}
                        className="p-2 text-red-600 bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {numbers.length === 0 && (
            <div className="px-6 py-12 text-center text-gray-500">
              暂无号码，请添加
            </div>
          )}
        </div>
      </div>

      {/* 使用说明 */}
      <div className="bg-blue-50 rounded-2xl p-6">
        <h3 className="font-bold text-blue-900 mb-2">使用说明</h3>
        <ul className="text-sm text-blue-800 space-y-1 list-disc list-inside">
          <li>前台页面会自动轮播显示所有启用的号码</li>
          <li>每次点击 WhatsApp 按钮都会记录统计</li>
          <li>点击「眼睛」图标可临时禁用/启用某个号码</li>
          <li>删除号码会同时删除该号码的点击统计</li>
        </ul>
      </div>
    </div>
  );
}
