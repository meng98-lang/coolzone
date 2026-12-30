'use client';

// tk06 - 极简巴西葡语落地页：一张图 + 一个视频 + 源头工厂/圣保罗直发/点击 Whats 获取优惠
import Script from 'next/script';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';

// TikTok 投放像素（巴西 TikTok 链 /tk06，与 tk01~tk04 同账号）
const TIKTOK_PIXEL_ID = 'DBLC7BRC77UFMFQA82O0';

interface WhatsAppNumber {
  id: number;
  phone: string;
  display: string;
  sort_order: number;
}

const WA_PRELUDE = 'Olá! Quero o desconto do WhatsApp. Pode me enviar a tabela?';

export default function SimpleLanding({ initialNumber }: { initialNumber: WhatsAppNumber | null }) {
  const assignedRef = useRef<WhatsAppNumber | null>(initialNumber || null);
  const loadedRef = useRef<boolean>(Boolean(initialNumber));

  // WhatsApp 号码轮换（服务端分配优先，客户端兜底再取一次；scope=tk06 独立号码池）
  useEffect(() => {
    if (loadedRef.current) return;
    let cancelled = false;
    (async () => {
      for (let i = 0; i < 3 && !cancelled; i++) {
        try {
          const res = await fetch('/api/whatsapp/rotate?scope=tk06', { cache: 'no-store' });
          if (res.ok) {
            const data = await res.json();
            if (data.number && !cancelled) {
              assignedRef.current = data.number;
              loadedRef.current = true;
              return;
            }
          }
        } catch {
          /* retry */
        }
        await new Promise((r) => setTimeout(r, 600 * (i + 1)));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const recordClick = (numberId: number, phone: string, location: string) => {
    const payload = JSON.stringify({ numberId, phone, location, host: window.location.hostname });
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/whatsapp/click', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/whatsapp/click', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  };

  const handleWhatsAppClick = () => {
    const current = assignedRef.current;
    if (!current) {
      alert('Por favor, tente novamente mais tarde.');
      return;
    }
    const link = `https://wa.me/${current.phone}?text=${encodeURIComponent(WA_PRELUDE)}`;
    window.open(link, '_blank');
    if (loadedRef.current) recordClick(current.id, current.phone, 'tk06');
    // TikTok 转化：点击 WhatsApp = Lead
    try {
      const w = window as unknown as { ttq?: { track: (...args: unknown[]) => void } };
      w.ttq?.track('Lead', { content_name: 'WhatsApp Click tk06', value: 1, currency: 'USD' });
    } catch {
      /* ignore */
    }
  };

  return (
    <main className="min-h-screen bg-[#0a0a0c] text-[#f5f0e6] antialiased">
      {/* TikTok Pixel (tk06) */}
      <Script id="ttq-tk06" strategy="afterInteractive">
        {`
          !function (w, d, t) {
            w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
            ttq.load('${TIKTOK_PIXEL_ID}');
            ttq.page();
          }(window, document, 'ttq');
        `}
      </Script>

      {/* 主图（自带巴西葡语活动横幅文案） */}
      <section className="relative w-full">
        <Image
          src="/tk06/hero.jpg"
          alt="Promoção de Natal — Direto de São Paulo, entrega para todo o Brasil"
          width={1080}
          height={1080}
          priority
          fetchPriority="high"
          className="w-full h-auto object-cover"
        />
      </section>

      {/* 图与视频之间的文案 + CTA */}
      <section className="mx-auto w-full max-w-md px-5 py-8 text-center">
        <h1 className="text-3xl font-black uppercase tracking-tight leading-tight">
          <span className="block text-white">Fábrica de Origem</span>
          <span className="block mt-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 bg-clip-text text-transparent">
            Direto de São Paulo
          </span>
        </h1>
        <p className="mt-4 text-lg text-white/85">Clique no WhatsApp e ganhe o desconto!</p>
        <button
          onClick={handleWhatsAppClick}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 py-4 text-lg font-bold text-black shadow-[0_20px_60px_rgba(37,211,102,.35)] transition hover:bg-[#1ebe5d] hover:scale-[1.02] active:scale-[.98]"
        >
          <MessageCircle className="h-6 w-6" />
          WhatsApp · Desconto
        </button>
      </section>

      {/* 视频 */}
      <section className="w-full bg-black">
        <video
          className="w-full h-auto"
          src="/tk06/video.mp4"
          poster="/tk06/hero.jpg"
          controls
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </section>

      {/* 三行核心文案 */}
      <section className="mx-auto max-w-md px-5 py-10 text-center">
        <h1 className="text-3xl font-black uppercase tracking-tight leading-tight">
          <span className="block text-white">Fábrica de Origem</span>
          <span className="block mt-1 bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-600 bg-clip-text text-transparent">
            Direto de São Paulo
          </span>
        </h1>
        <p className="mt-4 text-lg text-white/85">Clique no WhatsApp e ganhe o desconto!</p>

        <button
          onClick={handleWhatsAppClick}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-8 py-5 text-xl font-bold text-black shadow-[0_20px_60px_rgba(37,211,102,.35)] transition hover:bg-[#1ebe5d] hover:scale-[1.02] active:scale-[.98]"
        >
          <MessageCircle className="h-6 w-6" />
          WhatsApp · Desconto
        </button>
        <p className="mt-4 text-xs text-white/40">
          Entrega para todo o Brasil. Consulte condições pelo WhatsApp.
        </p>
      </section>
    </main>
  );
}