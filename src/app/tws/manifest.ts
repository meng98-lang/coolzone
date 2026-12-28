import type { MetadataRoute } from 'next';

// /tws 台股博客 PWA 清单（Bubblewrap TWA 打包上架 Google Play 依赖）
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: '股脈｜台灣股市觀察',
    short_name: '股脈',
    description:
      '專注台灣股市的繁體中文財經觀察部落格：大盤動向、半導體產業、ETF 攻略與新手教學。內容僅供資訊參考，不構成投資建議。',
    id: '/tws',
    start_url: '/tws',
    scope: '/tws',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#faf7f2',
    theme_color: '#1d3557',
    lang: 'zh-TW',
    categories: ['finance', 'news', 'business'],
    icons: [
      { src: '/tws/logo-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/tws/logo-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/tws/logo-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}