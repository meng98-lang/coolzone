import type { Metadata } from 'next';
import EnglishGirlsLanding from '@/components/english-girls-landing';

// 下载链接（独立，用户提供）
const DOWNLOAD_URL = 'https://oss.down0298.top/apk/20261231/full_a_1798665168302_7f95ff0b6d0d.apk';

export const metadata: Metadata = {
  title: 'Echte Girls, Echte Interaktion',
  description: 'Über 10.000 Mädchen online und warten auf deinen Anruf. Jetzt App herunterladen.',
};

export default function Page001() {
  return <EnglishGirlsLanding downloadUrl={DOWNLOAD_URL} lang="de" />;
}