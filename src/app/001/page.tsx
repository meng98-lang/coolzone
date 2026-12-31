import type { Metadata } from 'next';
import EnglishGirlsLanding from '@/components/english-girls-landing';

// 下载链接（独立，待用户提供后替换）
const DOWNLOAD_URL = 'https://pawrccgj6ddn6iotyj7jjcj3uq0hzhtz.lambda-url.ap-south-1.on.aws/PMd5IXIwjQ';

export const metadata: Metadata = {
  title: 'Echte Girls, Echte Interaktion',
  description: 'Über 10.000 Mädchen online und warten auf deinen Anruf. Jetzt App herunterladen.',
};

export default function Page001() {
  return <EnglishGirlsLanding downloadUrl={DOWNLOAD_URL} lang="de" />;
}