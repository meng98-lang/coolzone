import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { TWS_ARTICLES } from '@/lib/tws-articles';

export const metadata: Metadata = {
  title: '台股財經觀點與市場觀察｜股脈｜台灣股市觀察',
  description:
    '股脈：專注台灣股市的繁體中文財經部落格，涵蓋大盤觀察、半導體產業分析、ETF 攻略與新手教學。內容僅供資訊參考，不構成投資建議。',
};

export default function TwsHomePage() {
  const [featured, ...rest] = TWS_ARTICLES;
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <Image
          src={featured.image}
          alt="台北101金融中心與台股市場"
          width={1080}
          height={720}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141a21]/90 via-[#141a21]/55 to-[#141a21]/25" />
        <div className="relative mx-auto flex max-w-5xl flex-col justify-end px-5 pb-14 pt-36 md:pt-48">
          <Link
            href={`/tws/articles/${featured.slug}`}
            className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-[#f1c453] px-3 py-1 text-xs font-bold text-[#3a2d00]"
          >
            {featured.category} ・ 精選
          </Link>
          <h1 className="max-w-2xl text-3xl font-black leading-tight text-white md:text-5xl md:leading-tight">
            <Link href={`/tws/articles/${featured.slug}`} className="transition hover:text-[#f1c453]">
              {featured.title}
            </Link>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
            {featured.summary}
          </p>
          <div className="mt-5 flex items-center gap-4 text-xs text-white/70">
            <span>{featured.date}</span>
            <span>閱讀時間 {featured.readTime}</span>
          </div>
        </div>
      </section>

      {/* 文章列表 */}
      <section className="mx-auto max-w-5xl px-5 py-12">
        <div className="mb-6 flex items-center gap-3">
          <h2 className="text-xl font-black text-[#1d3557]">最新文章</h2>
          <span className="h-px flex-1 bg-[#e8e2d7]" />
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          {[featured, ...rest].map((a) => (
            <article key={a.slug} className="group overflow-hidden rounded-2xl border border-[#ece6da] bg-white shadow-sm transition hover:shadow-md">
              <Link href={`/tws/articles/${a.slug}`} className="block">
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={a.image}
                    alt={a.title}
                    width={1080}
                    height={607}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 rounded-full bg-[#1d3557]/85 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
                    {a.category}
                  </span>
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-black leading-snug text-[#22262b] transition group-hover:text-[#1d3557]">
                    {a.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#6b7280]">{a.summary}</p>
                  <div className="mt-4 flex items-center gap-3 text-xs text-[#8a8f98]">
                    <span>{a.date}</span>
                    <span>・</span>
                    <span>閱讀 {a.readTime}</span>
                  </div>
                </div>
              </Link>
            </article>
          ))}
        </div>

        {/* 免責聲明 */}
        <div className="mt-12 rounded-xl border border-[#ead9a8] bg-[#fbf4dd] p-4 text-xs leading-relaxed text-[#7a6a30]">
          免責聲明：本網站文章內容僅供資訊參考與教育用途，不構成任何投資建議。投資涉及風險，過往績效不代表未來表現，請讀者獨立判斷並自負盈虧。
        </div>
      </section>
    </>
  );
}