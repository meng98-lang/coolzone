import type { Metadata } from 'next';
import Link from 'next/link';
import { PenLine, BarChart3, GraduationCap, ShieldCheck } from 'lucide-react';

export const metadata: Metadata = {
  title: '關於我們',
  description: '了解股海蘋報：我們是專注台灣股市的財經觀察部落格，提供深度、客觀且易於理解的市場資訊。',
};

const VALUES = [
  {
    icon: BarChart3,
    title: '客觀分析',
    desc: '以數據與產業趨勢為基礎，呈現多空並陳的市場觀察，不為特定標的背書。',
  },
  {
    icon: GraduationCap,
    title: '知識普及',
    desc: '把複雜的財經術語翻譯成每個人都能理解的語言，降低投資知識門檻。',
  },
  {
    icon: PenLine,
    title: '原創內容',
    desc: '所有文章皆由編輯團隊原創撰寫，確保內容的獨立性與品質。',
  },
  {
    icon: ShieldCheck,
    title: '風險提示',
    desc: '每一篇文章都清楚標示免責聲明，提醒讀者投資有風險、決策需謹慎。',
  },
];

export default function TwsAboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-black text-[#1d3557]">關於我們</h1>

      <div className="mt-8 space-y-6 rounded-2xl border border-[#ece6da] bg-white p-6 shadow-sm">
        <p className="text-[15px] leading-[1.9] text-[#3a4148]">
          <strong className="text-[#22262b]">股海蘋報</strong> 是一個專注於台灣股市的繁體中文財經觀察部落格。我們相信，好的投資資訊應該既專業、又平易近人——因此我們致力於將產業動態、大盤走勢與投資知識，整理成清楚易懂的文章，讓每一位讀者都能從中獲得有價值的觀點。
        </p>
        <p className="text-[15px] leading-[1.9] text-[#3a4148]">
          從半導體產業的第一手法說觀察，到高股息 ETF 的配置攻略，再到新手的第一堂開戶教學，我們的內容涵蓋市場中最重要的主題，希望成為您投資旅途中值得信賴的閱讀夥伴。
        </p>
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-black text-[#1d3557]">我們的理念</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-xl border border-[#ece6da] bg-white p-5">
              <v.icon className="h-6 w-6 text-[#f1c453]" strokeWidth={2.2} />
              <h3 className="mt-3 font-black text-[#22262b]">{v.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#6b7280]">{v.desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-10 rounded-xl border border-[#ead9a8] bg-[#fbf4dd] p-5">
        <h2 className="text-sm font-black text-[#7a6a30]">重要聲明</h2>
        <p className="mt-2 text-xs leading-[1.9] text-[#7a6a30]">
          本網站所有文章內容僅供資訊參考與教育用途，不構成任何投資建議或要約。投資涉及風險，過往績效不代表未來表現，讀者應自行獨立判斷，並就投資決策自負盈虧。
        </p>
      </div>

      <div className="mt-10 text-center">
        <Link
          href="/tws/contact"
          className="inline-flex rounded-full bg-[#1d3557] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#162a44]"
        >
          與我們聯絡
        </Link>
      </div>
    </div>
  );
}