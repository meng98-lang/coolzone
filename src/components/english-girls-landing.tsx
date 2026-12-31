'use client';

// English landing (clone of snowicemachine.shop, EN version) — reused by /001 & /002
import { useEffect, useRef } from 'react';

// TikTok pixel (same account as other TK chains)
const TIKTOK_PIXEL_ID = 'DBLC7BRC77UFMFQA82O0';

const HEART_EMOJIS = ['💕', '💖', '💗', '💓', '💘', '♥️'];

const COPY = {
  en: {
    title: 'Real Girls, Real Interaction',
    subtitle: 'Over 10,000 girls online waiting for your call',
    online: 'girls online now',
    download: 'Download App',
    footer: 'Free Download · 18+ Only',
  },
  de: {
    title: 'Echte Girls, Echte Interaktion',
    subtitle: 'Über 10.000 Mädchen online und warten auf deinen Anruf',
    online: 'Mädchen jetzt online',
    download: 'App herunterladen',
    footer: 'Kostenloser Download · Nur für 18+',
  },
} as const;

type CopyKey = keyof typeof COPY;

export default function EnglishGirlsLanding({
  downloadUrl,
  lang = 'en',
}: {
  downloadUrl: string;
  lang?: CopyKey;
}) {
  const copy = COPY[lang];
  const heartsRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const downloadedRef = useRef(false);

  useEffect(() => {
    // Photo carousel
    const photos = document.querySelectorAll<HTMLImageElement>('.photo-carousel img');
    let current = 0;
    const carousel = setInterval(() => {
      if (photos.length === 0) return;
      photos[current].classList.remove('active');
      current = (current + 1) % photos.length;
      photos[current].classList.add('active');
    }, 3000);

    // Online count fluctuation
    let base = 10247;
    const counter = setInterval(() => {
      base += Math.floor(Math.random() * 20) - 8;
      if (base < 9800) base = 9800;
      if (base > 11000) base = 11000;
      if (numRef.current) numRef.current.textContent = base.toLocaleString();
    }, 2000);

    // Floating hearts
    const container = heartsRef.current;
    let heartsInterval: ReturnType<typeof setInterval> | null = null;
    if (container) {
      heartsInterval = setInterval(() => {
        const heart = document.createElement('span');
        heart.className = 'heart';
        heart.textContent = HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.animationDuration = (4 + Math.random() * 4) + 's';
        heart.style.animationDelay = Math.random() * 2 + 's';
        heart.style.fontSize = (1 + Math.random() * 1.5) + 'rem';
        container.appendChild(heart);
        setTimeout(() => heart.remove(), 8000);
      }, 800);
    }

    return () => {
      clearInterval(carousel);
      clearInterval(counter);
      if (heartsInterval) clearInterval(heartsInterval);
    };
  }, []);

  const trackLead = () => {
    try {
      const w = window as unknown as {
        fbq?: (...args: unknown[]) => void;
        ttq?: { track: (...args: unknown[]) => void };
      };
      w.fbq?.('track', 'Lead');
      w.ttq?.track('Lead');
    } catch {
      /* ignore */
    }
  };

  return (
    <>
      {/* Meta Pixel Code */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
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
  fbq('init', '1225422417018633');
  fbq('track', 'PageView');`,
        }}
      />
      {/* TikTok Pixel Code */}
      <script
        dangerouslySetInnerHTML={{
          __html: `
  !function (w, d, t) {
    w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(t,e){var i="https://analytics.tiktok.com/i18n/pixel/events.js",o=e&&e.partner;ttq._i=ttq._i||{},ttq._i[e]=ttq._i[e]||[],ttq._i[e].push({ttq:t,partner:o});var n=document.createElement("script");n.async=!0,n.src=i;var s=document.getElementsByTagName("script")[0];s.parentNode.insertBefore(n,s)}(t,e)};ttq.load('${TIKTOK_PIXEL_ID}');ttq.page();
  }(window, document, 'ttq');`,
        }}
      />
      <style>{`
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
  `}</style>

      <div className="hearts" ref={heartsRef} />
      <div className="container">
        <div className="photo-carousel">
          <img src="/girl-1.jpeg" alt="Girl 1" className="active" />
          <img src="/girl-2.jpeg" alt="Girl 2" />
          <img src="/girl-3.jpeg" alt="Girl 3" />
          <img src="/girl-4.jpeg" alt="Girl 4" />
        </div>
        <h1 className="title">
          {copy.title}
          <span>{copy.subtitle}</span>
        </h1>
        <div className="online-count">
          <span className="online-dot" />
          <span ref={numRef}>10,247</span> {copy.online}
        </div>
        <a href={downloadUrl} className="download-btn" onClick={trackLead}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
          </svg>
          {copy.download}
        </a>
        <p className="footer-text">{copy.footer}</p>
      </div>
    </>
  );
}