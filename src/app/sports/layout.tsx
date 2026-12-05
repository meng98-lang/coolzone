import type { Metadata } from 'next';

export const metadata: Metadata = {
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    siteName: 'Prime Compounds',
  },
};

export default function SportsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
