import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: '隱私政策',
  description: '股海蘋報隱私政策：說明我們如何收集、使用與保護您的個人資料。',
};

const SECTIONS = [
  {
    title: '一、我們收集哪些資料',
    body: [
      '當您瀏覽本網站時，我們可能透過瀏覽器自動收集部分技術性資料，例如 IP 位址、瀏覽器類型、裝置類型、造訪頁面與停留時間等，目的在於改善網站體驗與分析流量。',
      '當您透過「聯絡我們」表單與我們聯繫時，我們會收集您主動提供的姓名、電子郵件與訊息內容，僅用於回覆您的詢問。',
    ],
  },
  {
    title: '二、我們如何使用您的資料',
    body: [
      '我們使用收集到的資料來：維持與改善網站功能、分析流量趨勢、回覆您的詢問，以及在您同意的情況下，向您提供可能感興趣的內容資訊。',
      '我們不會出售、出租或交易您的個人資料給任何第三方。',
    ],
  },
  {
    title: '三、Cookie 與分析工具',
    body: [
      '本網站可能使用 Cookie 及第三方分析服務（如流量統計工具）以了解訪客使用情況。這些工具可能在使用者裝置上設置 Cookie 或類似技術，其蒐集與使用方式受該等服務提供者之隱私政策規範。',
      '您可以透過瀏覽器設定管理或刪除 Cookie；若您停用 Cookie，網站部分功能仍可正常使用。',
    ],
  },
  {
    title: '四、資料保存與安全',
    body: [
      '我們會採取合理的安全措施保護您的個人資料，僅在必要期間內保存。請注意，透過網際網路傳輸資料並非絕對安全，我們無法保證傳輸過程的完全保密。',
    ],
  },
  {
    title: '五、您的權利',
    body: [
      '您可以隨時要求查詢、更正或刪除我們所持有與您相關的個人資料。如欲行使上述權利，請透過「聯絡我們」頁面的方式與我們聯繫。',
    ],
  },
  {
    title: '六、政策更新',
    body: [
      '本隱私政策可能因應法規或網站營運需求不定期更新。如政策內容有重大變更，我們將於網站上公告。最後更新日期：2025 年 1 月。',
    ],
  },
];

export default function TwsPrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="text-3xl font-black text-[#1d3557]">隱私政策</h1>
      <p className="mt-2 text-sm text-[#8a8f98]">最後更新日期：2025 年 1 月</p>

      <p className="mt-6 text-[15px] leading-[1.9] text-[#3a4148]">
        股海蘋報（以下稱「本網站」）重視您的隱私。本政策說明我們如何收集、使用、保存與保護您的個人資料。請您在使用本網站前仔細閱讀本政策內容。
      </p>

      <div className="mt-8 space-y-8">
        {SECTIONS.map((s) => (
          <section key={s.title}>
            <h2 className="text-lg font-black text-[#22262b]">{s.title}</h2>
            {s.body.map((p, i) => (
              <p key={i} className="mt-3 text-[15px] leading-[1.9] text-[#3a4148]">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-xl border border-[#e8e2d7] bg-white p-5">
        <p className="text-sm leading-relaxed text-[#6b7280]">
          如您對本隱私政策有任何疑問，歡迎透過{' '}
          <Link href="/tws/contact" className="font-semibold text-[#1d3557] underline underline-offset-2">
            聯絡我們
          </Link>{' '}
          頁面與我們聯繫。
        </p>
      </div>
    </div>
  );
}