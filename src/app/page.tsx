import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { defaultLocale } from '@/i18n/config';

export default async function RootPage() {
  const headersList = await headers();
  const host = headersList.get('host') || '';

  // snowicemachine.shop 德语落地页
  if (/^(www\.)?snowicemachine\.shop$/i.test(host)) {
    const fs = await import('fs');
    const path = await import('path');
    const htmlPath = path.join(process.cwd(), 'public', 'de-landing.html');
    const html = fs.readFileSync(htmlPath, 'utf-8');
    
    return (
      <div dangerouslySetInnerHTML={{ __html: html }} />
    );
  }

  // jiangtang.store 独立站：根路径展示 /sports 落地页
  if (/^(www\.|kf[1-4]\.|gg01\.)?jiangtang\.store$/i.test(host)) {
    redirect('/sports');
  }

  // nexuspharma.online 商城独立站：根路径展示 /shop
  if (/^(www\.)?nexuspharma\.online$/i.test(host)) {
    redirect('/shop');
  }

  redirect(`/${defaultLocale}`);
}

