import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { TWS_ARTICLES, getArticleBySlug } from '@/lib/tws-articles';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) return { title: '文章不存在' };
  return {
    title: article.title,
    description: article.summary,
    openGraph: {
      title: article.title,
      description: article.summary,
      images: [{ url: article.image }],
      type: 'article',
      locale: 'zh_TW',
    },
  };
}

export function generateStaticParams() {
  return TWS_ARTICLES.map((a) => ({ slug: a.slug }));
}

export default async function TwsArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  const related = TWS_ARTICLES.filter((a) => a.slug !== slug).slice(0, 2);

  return (
    <article className="mx-auto max-w-3xl px-5 py-12">
      <Link href="/tws" className="text-sm font-semibold text-[#49606f] transition hover:text-[#1d3557]">
        ← 返回首頁
      </Link>

      <header className="mt-6">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="rounded-full bg-[#1d3557] px-2.5 py-1 font-bold text-white">{article.category}</span>
          <span className="text-[#8a8f98]">{article.date}</span>
          <span className="text-[#8a8f98]">閱讀時間 {article.readTime}</span>
        </div>
        <h1 className="mt-4 text-3xl font-black leading-tight text-[#22262b] md:text-4xl md:leading-tight">
          {article.title}
        </h1>
        <div className="mt-4 flex flex-wrap gap-2">
          {article.tags.map((t) => (
            <span key={t} className="rounded-md bg-[#f0e9da] px-2 py-0.5 text-xs font-medium text-[#49606f]">
              #{t}
            </span>
          ))}
        </div>
      </header>

      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-2xl">
        <Image src={article.image} alt={article.title} width={1080} height={607} className="h-full w-full object-cover" />
      </div>

      <div className="mt-8 space-y-5">
        {article.content.map((para, i) => (
          <div key={i} className="space-y-5">
            <p className="text-[17px] leading-[1.9] text-[#3a4148]">{para}</p>
            {article.showBrand && i === 1 && <TwsBrandCard />}
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-[#ead9a8] bg-[#fbf4dd] p-4 text-xs leading-relaxed text-[#7a6a30]">
        免責聲明：本文章內容僅供資訊參考與教育用途，不構成任何投資建議。投資涉及風險，過往績效不代表未來表現，請讀者獨立判斷並自負盈虧。
      </div>

      {related.length > 0 && (
        <section className="mt-12 border-t border-[#e8e2d7] pt-8">
          <h2 className="mb-4 text-lg font-black text-[#1d3557]">延伸閱讀</h2>
          <div className="space-y-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/tws/articles/${r.slug}`}
                className="group flex items-center justify-between gap-4 rounded-xl border border-[#ece6da] bg-white p-4 transition hover:border-[#d8cfa9] hover:shadow-sm"
              >
                <div>
                  <div className="text-[11px] font-bold text-[#8a8f98]">{r.category}</div>
                  <div className="mt-0.5 font-bold text-[#22262b] transition group-hover:text-[#1d3557]">{r.title}</div>
                </div>
                <span className="shrink-0 text-sm text-[#1d3557]">→</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

/** 「股脈」品牌 logo 卡片（展示在指定文章正文中） */
function TwsBrandCard() {
  return (
    <div className="flex flex-col items-center gap-5 rounded-2xl border border-[#d8cfa9] bg-gradient-to-br from-[#1d3557] via-[#17305a] to-[#0f2344] p-6 sm:flex-row sm:items-center">
      <Image
        src="/tws/logo.png"
        alt="股脈 logo"
        width={128}
        height={128}
        className="h-24 w-24 shrink-0 rounded-xl shadow-lg sm:h-28 sm:w-28"
      />
      <div className="text-center sm:text-left">
        <div className="text-lg font-black tracking-tight text-[#f1c453] sm:text-xl">股脈｜台灣股市觀察</div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-[#c9d6e6]">
          專注台灣股市的財經觀察部落格，從大盤動向、半導體產業到 ETF 攻略，陪您看懂每一次市場脈動。內容僅供資訊參考，不構成投資建議。
        </p>
      </div>
    </div>
  );
}