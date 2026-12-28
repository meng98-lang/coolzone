import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: '聯絡我們',
  description: '與股海蘋報聯繫：歡迎透過表單或電子郵件與我們交流意見、合作洽詢或回饋建議。',
};

export default function TwsContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-black text-[#1d3557]">聯絡我們</h1>
      <p className="mt-3 text-[15px] leading-[1.9] text-[#3a4148]">
        歡迎透過以下表單與我們聯繫。無論是文章意見回饋、合作洽詢，還是對內容的寶貴建議，我們都很樂意傾聽。我們會在收到訊息後盡快回覆。
      </p>

      <form className="mt-8 space-y-5 rounded-2xl border border-[#ece6da] bg-white p-6 shadow-sm" action="mailto:contact@guhaipingbao.example" method="post" encType="text/plain">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#22262b]">您的姓名</span>
            <input
              type="text"
              name="name"
              required
              placeholder="請輸入姓名"
              className="w-full rounded-lg border border-[#ddd6c8] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d3557] focus:ring-2 focus:ring-[#1d3557]/15"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-bold text-[#22262b]">電子郵件</span>
            <input
              type="email"
              name="email"
              required
              placeholder="you@example.com"
              className="w-full rounded-lg border border-[#ddd6c8] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d3557] focus:ring-2 focus:ring-[#1d3557]/15"
            />
          </label>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-[#22262b]">主旨</span>
          <input
            type="text"
            name="subject"
            placeholder="請輸入主旨"
            className="w-full rounded-lg border border-[#ddd6c8] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d3557] focus:ring-2 focus:ring-[#1d3557]/15"
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-[#22262b]">訊息內容</span>
          <textarea
            name="message"
            rows={5}
            required
            placeholder="請輸入您的問題或建議…"
            className="w-full resize-y rounded-lg border border-[#ddd6c8] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#1d3557] focus:ring-2 focus:ring-[#1d3557]/15"
          />
        </label>
        <button
          type="submit"
          className="w-full rounded-full bg-[#1d3557] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#162a44] sm:w-auto"
        >
          送出訊息
        </button>
        <p className="text-xs leading-relaxed text-[#8a8f98]">
          送出表單將開啟您的電子郵件應用程式寄出信件。我們不會將您的個人資料提供給任何第三方。
        </p>
      </form>

      <div className="mt-8 rounded-xl border border-[#e8e2d7] bg-white p-5">
        <h2 className="text-sm font-black text-[#22262b]">其他聯絡方式</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#6b7280]">
          電子郵件：<span className="font-semibold text-[#1d3557]">contact@guhaipingbao.example</span>
          <br />
          回覆時間：週一至週五 09:00 – 18:00（UTC+8）
        </p>
      </div>
    </div>
  );
}