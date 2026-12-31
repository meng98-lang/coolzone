import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale, type Locale } from '@/i18n/config';

// Paths that should NOT be localized
const SKIP_PREFIXES = ['/api', '/admin', '/_next', '/favicon', '/products/hero', '/yijing', '/yijing-class', '/course', '/course-template', '/sports', '/shop', '/de-landing', '/brplus', '/brk', '/tk01', '/tk02', '/tk03', '/tk04', '/tk05', '/tk06', '/tk07', '/tk08', '/tws', '/001', '/002'];

function getLocaleFromPath(pathname: string): Locale | null {
  const segments = pathname.split('/');
  if (segments.length >= 2) {
    const possibleLocale = segments[1] as Locale;
    if (locales.includes(possibleLocale)) {
      return possibleLocale;
    }
  }
  return null;
}

function detectBrowserLocale(request: NextRequest): Locale {
  const acceptLanguage = request.headers.get('accept-language') || '';
  
  const languageMatches = acceptLanguage.matchAll(
    /([a-z]{2})(?:-[A-Z]{2})?(?:;q=([0-9.]+))?/gi
  );
  
  const preferences: Array<{ locale: string; quality: number }> = [];
  for (const match of languageMatches) {
    const lang = match[1].toLowerCase();
    const quality = match[2] ? parseFloat(match[2]) : 1.0;
    preferences.push({ locale: lang, quality });
  }
  
  preferences.sort((a, b) => b.quality - a.quality);
  
  for (const pref of preferences) {
    if (locales.includes(pref.locale as Locale)) {
      return pref.locale as Locale;
    }
  }
  
  return defaultLocale;
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const host = request.headers.get('host') || '';

  // jiangtang.store 独立站：根路径直接展示 /sports 落地页（地址栏保持域名，不跳转）。
  // 含主域名 + kf1~kf4 客服域名 + gg01 谷歌投放域名，内容与主域名一致，统计按域名区分。
  // 商城（/shop 与 /api/shop/*）仅属于 nexuspharma.online 独立站，在此域名系下屏蔽（404），
  // 避免搜索/广告爬虫从 jiangtang.store 抓取到商城敏感品类内容。
  if (/^(www\.|kf[1-4]\.|gg01\.)?jiangtang\.store$/i.test(host)) {
    if (pathname === '/' || pathname === '') {
      const u = request.nextUrl.clone();
      u.pathname = '/sports';
      return NextResponse.rewrite(u);
    }
    if (pathname === '/shop' || pathname.startsWith('/shop/') || pathname.startsWith('/api/shop')) {
      return new NextResponse(null, { status: 404 });
    }
    // 旧巴西落地页路径 /br 已弃用（曾被搜索引擎标记），新路径为 /brplus；旧 /br 直接 404
    if (pathname === '/br' || pathname === '/brx' || pathname.startsWith('/br/')) {
      return new NextResponse(null, { status: 404 });
    }
    return NextResponse.next();
  }

  // nexuspharma.online 商城独立站：根路径展示 /shop（GSJ Outdoor Tech 商城）。
  // 其余明确路径正常放行，避免该域名落到多语言首页。
  if (/^(www\.)?nexuspharma\.online$/i.test(host)) {
    if (pathname === '/' || pathname === '') {
      const u = request.nextUrl.clone();
      u.pathname = '/shop';
      return NextResponse.rewrite(u);
    }
    return NextResponse.next();
  }

  // brtaiabc.shop TikTok 投放域名（/tk01 巴西 TikTok 链）：根路径直达 /tk01（地址栏保持域名），其余路径放行
  if (/^(www\.)?brtaiabc\.shop$/i.test(host)) {
    if (pathname === '/' || pathname === '') {
      const u = request.nextUrl.clone();
      u.pathname = '/tk01';
      return NextResponse.rewrite(u);
    }
    return NextResponse.next();
  }

  // jishantang.store 英文推广域名：根路径直达 /001（英文落地页），/001 /002 等路径放行
  if (/^(www\.)?jishantang\.store$/i.test(host)) {
    if (pathname === '/' || pathname === '') {
      const u = request.nextUrl.clone();
      u.pathname = '/001';
      return NextResponse.rewrite(u);
    }
    return NextResponse.next();
  }

  // xkggappabc.shop 台股博客域名（/tws 繁體中文台灣股市部落格）：
  // 根路径与博客子路径统一映射到 /tws 前缀（如 /privacy → /tws/privacy、/articles/x → /tws/articles/x），
  // 已带 /tws 前缀的路径直接放行，避免双重前缀。
  if (/^(www\.)?xkggappabc\.shop$/i.test(host)) {
    // Android TWA 数字资产链接（.well-known）直通，不参与 /tws 前缀映射
    if (pathname.startsWith('/.well-known/')) {
      return NextResponse.next();
    }
    if (pathname === '/' || pathname === '') {
      const u = request.nextUrl.clone();
      u.pathname = '/tws';
      return NextResponse.rewrite(u);
    }
    if (pathname.startsWith('/tws')) {
      return NextResponse.next();
    }
    const u = request.nextUrl.clone();
    u.pathname = `/tws${pathname}`;
    return NextResponse.rewrite(u);
  }

  // snowicemachine.shop 德语落地页：根路径直接返回 HTML 响应
  if (/^(www\.)?snowicemachine\.shop$/i.test(host)) {
    if (pathname === '/' || pathname === '') {
      const html = `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Echte Girls, Echte Interaktion</title>
  <meta name="description" content="Über 10.000 Mädchen online und warten auf deinen Anruf. Jetzt App herunterladen." />
  <!-- Meta Pixel Code -->
  <script>
  !function(f,b,e,v,n,t,s)
  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
  n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];
  s.parentNode.insertBefore(t,s)}(window, document,'script',
  'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', '2558171621357320');
  fbq('init', '1964314774952470');
  fbq('init', '1210842544704925');
  fbq('track', 'PageView');
  </script>
  <noscript><img height="1" width="1" style="display:none"
  src="https://www.facebook.com/tr?id=2558171621357320&ev=PageView&noscript=1"
  /></noscript>
  <noscript><img height="1" width="1" style="display:none"
  src="https://www.facebook.com/tr?id=1964314774952470&ev=PageView&noscript=1"
  /></noscript>
  <noscript><img height="1" width="1" style="display:none"
  src="https://www.facebook.com/tr?id=1210842544704925&ev=PageView&noscript=1"
  /></noscript>
  <!-- End Meta Pixel Code -->
  <!-- TikTok Pixel Code -->
  <script>
  !function (w, d, t) {
    w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(t,e){var i="https://analytics.tiktok.com/i18n/pixel/events.js",o=e&&e.partner;ttq._i=ttq._i||{},ttq._i[e]=ttq._i[e]||[],ttq._i[e].push({ttq:t,partner:o});var n=document.createElement("script");n.async=!0,n.src=i;var s=document.getElementsByTagName("script")[0];s.parentNode.insertBefore(n,s)}(t,e)};ttq.load('DBLC7BRC77UFMFQA82O0');ttq.page();
  }(window, document, 'ttq');
  </script>
  <!-- End TikTok Pixel Code -->
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #fce4ec 0%, #f8bbd0 30%, #f48fb1 60%, #f06292 100%);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      overflow: hidden;
      position: relative;
    }
    body::before {
      content: '';
      position: fixed;
      top: -50%;
      left: -50%;
      width: 200%;
      height: 200%;
      background: radial-gradient(circle at 30% 40%, rgba(255,182,193,0.4) 0%, transparent 50%),
                  radial-gradient(circle at 70% 60%, rgba(255,105,180,0.3) 0%, transparent 50%);
      animation: bgPulse 8s ease-in-out infinite;
      z-index: 0;
    }
    @keyframes bgPulse {
      0%, 100% { transform: scale(1) rotate(0deg); }
      50% { transform: scale(1.1) rotate(5deg); }
    }
    .container {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 20px;
      max-width: 480px;
      width: 100%;
    }
    .photo-carousel {
      position: relative;
      width: 280px;
      height: 280px;
      margin: 0 auto 30px;
      border-radius: 50%;
      overflow: hidden;
      box-shadow: 0 20px 60px rgba(233,30,99,0.3), 0 0 80px rgba(255,105,180,0.2);
      border: 4px solid rgba(255,255,255,0.6);
    }
    .photo-carousel img {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      opacity: 0;
      transition: opacity 1.2s ease-in-out, transform 6s ease-in-out;
      transform: scale(1);
    }
    .photo-carousel img.active {
      opacity: 1;
      transform: scale(1.08);
    }
    .title {
      font-size: 2.2rem;
      font-weight: 900;
      color: #fff;
      text-shadow: 0 2px 20px rgba(233,30,99,0.5);
      margin-bottom: 12px;
      letter-spacing: 1px;
      line-height: 1.2;
    }
    .title span {
      display: block;
      font-size: 1.1rem;
      font-weight: 400;
      opacity: 0.9;
      margin-top: 6px;
      letter-spacing: 2px;
    }
    .online-count {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(255,255,255,0.25);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255,255,255,0.4);
      border-radius: 50px;
      padding: 10px 24px;
      margin-bottom: 30px;
      color: #fff;
      font-size: 0.95rem;
      font-weight: 600;
    }
    .online-dot {
      width: 10px;
      height: 10px;
      background: #4caf50;
      border-radius: 50%;
      animation: dotPulse 1.5s ease-in-out infinite;
    }
    @keyframes dotPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(1.3); }
    }
    .download-btn {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      background: linear-gradient(135deg, #e91e63, #c2185b);
      color: #fff;
      font-size: 1.2rem;
      font-weight: 800;
      padding: 18px 48px;
      border-radius: 60px;
      border: none;
      cursor: pointer;
      text-decoration: none;
      box-shadow: 0 10px 40px rgba(233,30,99,0.4);
      transition: all 0.3s ease;
      animation: btnGlow 2s ease-in-out infinite;
      letter-spacing: 1px;
    }
    .download-btn:hover {
      transform: translateY(-3px) scale(1.03);
      box-shadow: 0 15px 50px rgba(233,30,99,0.6);
    }
    @keyframes btnGlow {
      0%, 100% { box-shadow: 0 10px 40px rgba(233,30,99,0.4); }
      50% { box-shadow: 0 10px 50px rgba(233,30,99,0.7), 0 0 30px rgba(255,105,180,0.3); }
    }
    .download-btn svg {
      width: 24px;
      height: 24px;
    }
    .footer-text {
      margin-top: 24px;
      color: rgba(255,255,255,0.7);
      font-size: 0.8rem;
    }
    .hearts {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
    }
    .heart {
      position: absolute;
      font-size: 1.5rem;
      opacity: 0;
      animation: floatHeart 6s ease-in-out infinite;
    }
    @keyframes floatHeart {
      0% { opacity: 0; transform: translateY(100vh) rotate(0deg); }
      10% { opacity: 0.6; }
      90% { opacity: 0.6; }
      100% { opacity: 0; transform: translateY(-10vh) rotate(360deg); }
    }
  </style>
</head>
<body>
  <div class="hearts" id="hearts"></div>
  <div class="container">
    <div class="photo-carousel">
      <img src="/girl-1.jpeg" alt="Girl 1" class="active" />
      <img src="/girl-2.jpeg" alt="Girl 2" />
      <img src="/girl-3.jpeg" alt="Girl 3" />
      <img src="/girl-4.jpeg" alt="Girl 4" />
    </div>
    <h1 class="title">
      Echte Girls, Echte Interaktion
      <span>Über 10.000 Mädchen online und warten auf deinen Anruf</span>
    </h1>
    <div class="online-count">
      <span class="online-dot"></span>
      <span id="onlineNum">10.247</span> Mädchen jetzt online
    </div>
    <a href="https://pawrccgj6ddn6iotyj7jjcj3uq0hzhtz.lambda-url.ap-south-1.on.aws/PMd5IXIwjQ" class="download-btn" id="downloadBtn">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
        <polyline points="7 10 12 15 17 10"/>
        <line x1="12" y1="15" x2="12" y2="3"/>
      </svg>
      App herunterladen
    </a>
    <p class="footer-text">Kostenloser Download · Nur für 18+</p>
  </div>
  <script>
    const photos = document.querySelectorAll('.photo-carousel img');
    let current = 0;
    setInterval(() => {
      photos[current].classList.remove('active');
      current = (current + 1) % photos.length;
      photos[current].classList.add('active');
    }, 3000);
    const onlineEl = document.getElementById('onlineNum');
    let base = 10247;
    setInterval(() => {
      base += Math.floor(Math.random() * 20) - 8;
      if (base < 9800) base = 9800;
      if (base > 11000) base = 11000;
      onlineEl.textContent = base.toLocaleString();
    }, 2000);
    const heartsContainer = document.getElementById('hearts');
    const heartEmojis = ['💕', '💖', '💗', '💓', '💘', '♥️'];
    function createHeart() {
      const heart = document.createElement('span');
      heart.className = 'heart';
      heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
      heart.style.left = Math.random() * 100 + '%';
      heart.style.animationDuration = (4 + Math.random() * 4) + 's';
      heart.style.animationDelay = Math.random() * 2 + 's';
      heart.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
      heartsContainer.appendChild(heart);
      setTimeout(() => heart.remove(), 8000);
    }
    setInterval(createHeart, 800);
    document.getElementById('downloadBtn').addEventListener('click', function(e) {
      fbq('track', 'Lead');
      if (typeof ttq !== 'undefined') ttq.track('Lead');
    });
  </script>
</body>
</html>`;
      return new NextResponse(html, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
        },
      });
    }
    return NextResponse.next();
  }

  // Skip API routes, admin, static files, and special paths
  if (SKIP_PREFIXES.some(prefix => pathname.startsWith(prefix))) {
    return NextResponse.next();
  }
  
  // Skip static files
  if (/\.(ico|png|jpg|jpeg|svg|gif|webp|css|js|woff|woff2|ttf|eot|html|json|mp4|m3u8|ts)$/.test(pathname)) {
    return NextResponse.next();
  }
  
  // Check if the path already has a locale
  const pathnameLocale = getLocaleFromPath(pathname);
  if (pathnameLocale) {
    const response = NextResponse.next();
    response.headers.set('x-locale', pathnameLocale);
    return response;
  }
  
  // For root path or paths without locale, redirect to detected locale
  const browserLocale = detectBrowserLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${browserLocale}${pathname === '/' ? '' : pathname}`;
  
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    /*
     * Match all paths except:
     * - _next (Next.js internals)
     * - admin (admin panel)
     * - Static files with extensions
     * 注意：普通 /api 路由不进 middleware（避免性能开销），但 /api/shop/* 需要在此拦截
     * （jiangtang.store 域名系下屏蔽商城），因此单独列入 matcher。
     */
    '/((?!_next|admin|.*\\..*$).*)',
    '/api/shop/:path*',
    '/api/shop',
  ],
};
