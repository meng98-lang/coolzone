import type { Metadata } from 'next';
import Link from 'next/link';
import { TWS_SITE_NAME } from '@/lib/tws-articles';

export const metadata: Metadata = {
  title: {
    default: `${TWS_SITE_NAME}｜台股財經觀點`,
    template: `%s｜${TWS_SITE_NAME}`,
  },
  description:
    '專注台灣股市的繁體中文財經文章部落格：提供台股大盤觀察、半導體產業分析、ETF 投資攻略與新手交易教學。內容僅供資訊參考，不構成投資建議。',
  manifest: '/tws/manifest.webmanifest',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    siteName: TWS_SITE_NAME,
    locale: 'zh_TW',
  },
};

const NAV = [
  { href: '/tws', label: '首頁' },
  { href: '/tws/about', label: '關於我們' },
  { href: '/tws/contact', label: '聯絡我們' },
  { href: '/tws/privacy', label: '隱私政策' },
];

export default function TwsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#faf7f2] font-sans text-[#22262b] antialiased">
      <header className="sticky top-0 z-40 border-b border-[#e8e2d7] bg-[#faf7f2]/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3.5">
          <Link href="/tws" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#1d3557] text-lg font-black text-[#f1c453]">
              股
            </span>
            <span className="text-lg font-black tracking-tight text-[#1d3557]">
              股脈
              <span className="ml-2 hidden text-xs font-medium text-[#8a8f98] sm:inline">台灣股市觀察</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm font-semibold">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="rounded-lg px-3 py-1.5 text-[#49606f] transition hover:bg-[#f0e9da] hover:text-[#1d3557]"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-[#e8e2d7] bg-[#f3eee4]">
        <div className="mx-auto max-w-5xl px-5 py-10">
          <div className="grid gap-8 sm:grid-cols-3">
            <div>
              <div className="mb-2 flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-md bg-[#1d3557] text-sm font-black text-[#f1c453]">
                  股
                </span>
                <span className="font-black text-[#1d3557]">股脈</span>
              </div>
              <p className="text-sm leading-relaxed text-[#6b7280]">
                專注台灣股市的財經觀察部落格，提供產業分析、ETF 攻略與新手教學。
              </p>
            </div>
            <div>
              <p className="mb-3 text-sm font-bold text-[#1d3557]">網站導覽</p>
              <ul className="space-y-2 text-sm text-[#6b7280]">
                <li><Link href="/tws" className="hover:text-[#1d3557]">首頁</Link></li>
                <li><Link href="/tws/about" className="hover:text-[#1d3557]">關於我們</Link></li>
                <li><Link href="/tws/contact" className="hover:text-[#1d3557]">聯絡我們</Link></li>
                <li><Link href="/tws/privacy" className="hover:text-[#1d3557]">隱私政策</Link></li>
              </ul>
            </div>
            <div>
              <p className="mb-3 text-sm font-bold text-[#1d3557]">免責聲明</p>
              <p className="text-xs leading-relaxed text-[#8a8f98]">
                本網站內容僅供資訊參考與教育用途，不構成任何投資建議。投資涉及風險，過往績效不代表未來表現，投資人應獨立判斷並自負盈虧。
              </p>
            </div>
          </div>
          <div className="mt-8 border-t border-[#e0d9cb] pt-5 text-center text-xs text-[#8a8f98]">
            © {new Date().getFullYear()} 股脈 · Taiwan. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}