import type { Metadata } from 'next';
import EnglishGirlsLanding from '@/components/english-girls-landing';

// 下载链接（独立，待用户提供后替换）
const DOWNLOAD_URL = 'https://pawrccgj6ddn6iotyj7jjcj3uq0hzhtz.lambda-url.ap-south-1.on.aws/PMd5IXIwjQ';

export const metadata: Metadata = {
  title: 'Real Girls, Real Interaction',
  description: 'Over 10,000 girls online waiting for your call. Download the app.',
};

export default function Page002() {
  return <EnglishGirlsLanding downloadUrl={DOWNLOAD_URL} />;
}