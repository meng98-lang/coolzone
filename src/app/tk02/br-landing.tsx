'use client';

// v2.0 - 巴西（葡萄牙语）肽类工厂落地页（路径 /brplus（谷歌投放）/ /brk（Kwai 投放）/ /tk01（TikTok 投放）；深墨绿+香槟金实验室质感配色）
import Script from 'next/script';
import Image from 'next/image';
import { useEffect, useRef } from 'react';
import {
  MessageCircle,
  Factory,
  ShieldCheck,
  PackageCheck,
  Truck,
  MapPin,
  Timer,
  Snowflake,
  Thermometer,
  FlaskConical,
  Send,
  Check,
} from 'lucide-react';

// TikTok 广告户像素（与 /sports 一致，事件同时上报多个账户）
const TIKTOK_PIXEL_ID = 'DAQ0T3RC77U17TEHS070';
const TIKTOK_PIXEL_ID_2 = 'DBLC7BRC77UFMFQA82O0';
const TIKTOK_PIXEL_ID_3 = 'DAMDF8RC77U1BM0BTGL0';

// Kwai 广告像素（仅 /brk Kwai 投放链使用）
const KWAI_SDK_ID = '330085861197321';

interface WhatsAppNumber {
  id: number;
  phone: string;
  display: string;
  sort_order: number;
}

interface ProductItem {
  id: string;
  name: string;
  cat: string;
  tag: string;
  img: string;
  badge: string;
}

interface BrLandingProps {
  initialNumber: WhatsAppNumber | null;
  tracker?: 'google' | 'kwai' | 'tk01' | 'tk02';
}

const PRODUCTS: ProductItem[] = [
  { id: 'pep-premium', name: 'Peptídeo Premium', cat: 'Linha Premium', tag: 'Alta pureza liofilizada', img: '/br-landing/products/peptide-1.jpg', badge: 'Premium' },
  { id: 'pep-pesquisa', name: 'Peptídeo de Pesquisa', cat: 'Laboratório', tag: 'Grau de pesquisa, frasco único', img: '/br-landing/products/peptide-2.jpg', badge: 'Qualidade' },
  { id: 'pep-concentrado', name: 'Peptídeo Concentrado', cat: 'Concentrado', tag: 'Formulação concentrada em frasco', img: '/br-landing/products/peptide-3.jpg', badge: 'Cold Chain' },
  { id: 'pep-puro', name: 'Peptídeo Puro', cat: 'Linha Pura', tag: 'Amostra de 1 unidade para teste', img: '/br-landing/products/peptide-4.jpg', badge: 'Teste' },
];

const WA_TEXT = 'Olá! Tenho interesse nos peptídeos. Pode me enviar a tabela de preços?';

const FEATURES = [
  { icon: Factory, t: 'Fábrica Direta', d: 'Produção própria — qualidade premium com preço de fábrica.' },
  { icon: MapPin, t: 'Armazém em São Paulo', d: 'Estoque local em SP com logística rápida e segura.' },
  { icon: PackageCheck, t: 'Amostra de 1 Unidade', d: 'Pedido de teste com apenas 1 frasco para avaliação.' },
  { icon: Truck, t: 'Retirada Local / Entrega', d: 'Retirada em São Paulo ou envio refrigerado para todo o Brasil.' },
];

export default function BrLanding({ initialNumber, tracker = 'google' }: BrLandingProps) {
  const assignedRef = useRef<WhatsAppNumber | null>(initialNumber || null);
  const loadedRef = useRef<boolean>(Boolean(initialNumber));

  // WhatsApp 号码轮换（服务端分配的优先，客户端兜底再取一次；scope=br 命中巴西专属池）
  useEffect(() => {
    if (loadedRef.current) return;
    let cancelled = false;
    (async () => {
      for (let i = 0; i < 3 && !cancelled; i++) {
        try {
          const res = await fetch('/api/whatsapp/rotate?scope=tk02', { cache: 'no-store' });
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
    return () => { cancelled = true; };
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

  const handleWhatsAppClick = (location: string, product?: string) => {
    const current = assignedRef.current;
    if (!current) {
      alert('Por favor, tente novamente mais tarde.');
      return;
    }
    const msg = product ? `Olá! Tenho interesse em ${product}. Pode me enviar a tabela de preços?` : WA_TEXT;
    const link = `https://wa.me/${current.phone}?text=${encodeURIComponent(msg)}`;
    window.open(link, '_blank');

    if (loadedRef.current) recordClick(current.id, current.phone, location);
    trackClick(product);
  };

  const trackClick = (product?: string) => {
    if (tracker === 'kwai') {
      // Kwai 转化：点击 WhatsApp = 表单提交（官方格式 kwaiq.instance(id).track(event)，标准事件名 formSubmit）
      try {
        const w = window as unknown as {
          kwaiq?: { instance: (id: string) => { track: (...args: unknown[]) => void } };
        };
        w.kwaiq
          ?.instance(KWAI_SDK_ID)
          .track('formSubmit', { content_name: product || 'WhatsApp Click', value: 1, currency: 'USD' });
      } catch { /* ignore */ }
      return;
    }

    // TikTok 转化（google / tk01 共用）：点击 WhatsApp = Lead
    try {
      const w = window as unknown as { ttq?: { track: (...args: unknown[]) => void } };
      w.ttq?.track('Lead', { content_name: product || 'WhatsApp Click', value: 1, currency: 'USD' });
    } catch { /* ignore */ }

    // 仅谷歌投放链（/brplus）附加：Google Ads 转化 + GTM dataLayer 自定义事件
    if (tracker === 'google') {
      // Google Ads 转化（提交潜在客户表单）
      try {
        const w = window as unknown as { gtag_report_conversion?: (url?: string) => boolean };
        if (typeof w.gtag_report_conversion === 'function') {
          w.gtag_report_conversion();
        }
      } catch { /* ignore */ }

      // GTM dataLayer 自定义事件
      try {
        const w = window as unknown as { dataLayer?: Record<string, unknown>[] };
        w.dataLayer?.push({ event: 'wa_click', location: product || 'generic' });
      } catch { /* ignore */ }
    }
  };

  return (
    <main className="min-h-screen bg-[#0b0f0a] text-[#f0ead8] antialiased">
      {/* Kwai 像素（仅 /brk 投放链）：追踪流量与转化 */}
      {tracker === 'kwai' && (
        <Script id="kwai" strategy="afterInteractive">
          {`
            !function(e,t){"object"==typeof exports&&"object"==typeof module?module.exports=t():"function"==typeof define&&define.amd?define([],t):"object"==typeof exports?exports.install=t():e.install=t()}("undefined"!=typeof window?window:self,(function(){return function(e){var t={};function n(o){if(t[o])return t[o].exports;var r=t[o]={i:o,l:!1,exports:{}};return e[o].call(r.exports,r,r.exports,n),r.l=!0,r.exports}return n.m=e,n.c=t,n.d=function(e,t,o){n.o(e,t)||Object.defineProperty(e,t,{enumerable:!0,get:o})},n.r=function(e){"undefined"!=typeof Symbol&&Symbol.toStringTag&&Object.defineProperty(e,Symbol.toStringTag,{value:"Module"}),Object.defineProperty(e,"__esModule",{value:!0})},n.t=function(e,t){if(1&t&&(e=n(e)),8&t)return e;if(4&t&&"object"==typeof e&&e&&e.__esModule)return e;var o=Object.create(null);if(n.r(o),Object.defineProperty(o,"default",{enumerable:!0,value:e}),2&t&&"string"!=typeof e)for(var r in e)n.d(o,r,function(t){return e[t]}.bind(null,r));return o},n.n=function(e){var t=e&&e.__esModule?function(){return e.default}:function(){return e};return n.d(t,"a",t),t},n.o=function(e,t){return Object.prototype.hasOwnProperty.call(e,t)},n.p="",n(n.s=72)}({72:function(e,t,n){"use strict";var o=this&&this.__spreadArray||function(e,t,n){if(n||2===arguments.length)for(var o,r=0,i=t.length;r<i;r++)!o&&r in t||(o||(o=Array.prototype.slice.call(t,0,r)),o[r]=t[r]);return e.concat(o||Array.prototype.slice.call(t))};Object.defineProperty(t,"__esModule",{value:!0});var r=function(e,t,n){var o,i=e.createElement("script");i.type="text/javascript",i.async=!0,i.src=t,n&&(i.onerror=function(){r(e,n)});var a=e.getElementsByTagName("script")[0];null===(o=a.parentNode)||void 0===o||o.insertBefore(i,a)};!function(e,t,n){e.KwaiAnalyticsObject=n;var i=e[n]=e[n]||[];i.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];var a=function(e,t){e[t]=function(){for(var n=[],r=0;r<arguments.length;r++)n[r]=arguments[r];var o=o([t],n,!0);e.push(o)}};i.methods.forEach((function(e){a(i,e)})),i.instance=function(e){var t,n=(null===(t=i._i)||void 0===t?void 0:t[e])||[];return i.methods.forEach((function(e){a(n,e)})),n},i.load=function(e,o){var a="https://s21-def.ap4r.com/kos/s101/nlav112572/pixel/events.js";i._i=i._i||{},i._i[e]=[],i._i[e]._u=a,i._t=i._t||{},i._t[e]=+new Date,i._o=i._o||{},i._o[e]=o||{};var c="?sdkid=".concat(e,"&lib=").concat(n);r(t,a+c,"https://s21-def.ks-la.net/kos/s101/nlav112572/pixel/events.js"+c)}}(window,document,"kwaiq")}})}));
            kwaiq.load('${KWAI_SDK_ID}');
            kwaiq.page();
          `}
        </Script>
      )}

      {/* TikTok 投放链（/tk01、/tk02）：单独 TikTok Pixel（DBLC7BRC77UFMFQA82O0） */}
      {(tracker === 'tk01' || tracker === 'tk02') && (
        <Script id="ttq-tk02" strategy="afterInteractive">
          {`
            !function (w, d, t) {
              w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
            ttq.load('${TIKTOK_PIXEL_ID_2}');
            ttq.page();
          }(window, document, 'ttq');
        `}
      </Script>
      )}

      {/* 谷歌投放链（/brplus）：TikTok + GTM + Google Ads 转化 */}
      {tracker === 'google' && (
      <> 
      {/* TikTok Pixel */}
      <Script id="ttq" strategy="afterInteractive">
        {`
          !function (w, d, t) {
            w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var i="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=i,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};var o=document.createElement("script");o.type="text/javascript",o.async=!0;o.src=i+"?sdkid="+e+"&lib="+t;var a=document.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)};
            ttq.load('${TIKTOK_PIXEL_ID}');
            ttq.load('${TIKTOK_PIXEL_ID_2}');
            ttq.load('${TIKTOK_PIXEL_ID_3}');
            ttq.page();
          }(window, document, 'ttq');
        `}
      </Script>

      {/* GTM（容器已在后台配置转化标签） */}
      <Script src="https://www.googletagmanager.com/gtm.js?id=GTM-PPX4HBCR" strategy="afterInteractive" />
      <Script id="gtm-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
        `}
      </Script>

      {/* Google Ads 转化：点击 WhatsApp = 提交潜在客户表单 */}
      <Script src="https://www.googletagmanager.com/gtag/js?id=AW-18642379292" strategy="afterInteractive" />
      <Script id="gtag-conv-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'AW-18642379292');
          window.gtag_report_conversion = function(url) {
            var callback = function () {
              if (typeof(url) != 'undefined') {
                window.location = url;
              }
            };
            gtag('event', 'conversion', {
              'send_to': 'AW-18642379292/vP4SCK2I0dEdEJzEsLlF',
              'value': 1.0,
              'currency': 'USD',
              'event_callback': callback
            });
            return false;
          };
        `}
      </Script>
      </>
      )}

      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0e1712]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-[#d4af37] text-[#0b0f0a]">
              <FlaskConical className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="block text-sm font-black uppercase tracking-wide text-white">Peptídica Brasil</span>
              <span className="block text-[11px] text-white/60">Fábrica · São Paulo</span>
            </div>
          </div>
          <button
            onClick={() => handleWhatsAppClick('header_cta')}
            className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-black transition hover:bg-[#1ebe5d]"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp
          </button>
        </div>
      </header>

      {/* 顶部通栏：核心口号 */}
      <div className="bg-[#0e1712] py-2.5 text-center text-xs font-semibold uppercase tracking-[0.2em] text-[#d4af37]">
        Qualidade Premium · Preço de Fábrica · Parceria de Longo Prazo
      </div>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(900px_400px_at_80%_-20%,rgba(212,175,55,0.12),transparent_60%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#d4af37]/12 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-[#d4af37]">
              <MapPin className="h-3.5 w-3.5 text-[#d4af37]" />
              Fábrica em São Paulo · BR
            </span>
            <h1 className="mt-5 text-4xl font-black uppercase leading-[1.05] tracking-tight md:text-6xl">
              Peptídeos de{' '}
              <span className="bg-gradient-to-r from-[#f0d78c] to-[#b8962e] bg-clip-text text-transparent">Qualidade</span>{' '}
              Premium, direto da fábrica
            </h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/65">
              Somos uma <strong>fábrica de peptídeos</strong> com armazém próprio em São Paulo. Alta qualidade, preço de
              fábrica, <strong>amostra de 1 unidade</strong> para teste e <strong>retirada local em SP</strong>.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button onClick={() => handleWhatsAppClick('hero_cta')} className="wa-cta pulse">
                <MessageCircle className="h-5 w-5" />
                Pedir Tabela de Preços
              </button>
              <a href="#produtos" className="text-sm font-bold text-[#d4af37] underline-offset-4 hover:underline">
                Ver produtos ↓
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-white/50">
              {['Cold Chain Delivery', 'Pedido de Teste', 'Retirada em SP'].map((s) => (
                <span key={s} className="flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#25D366]" /> {s}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.5)]">
              <Image
                src="/br-landing/products/peptide-lineup.jpg"
                alt="Linha de peptídeos da fábrica em São Paulo"
                width={1080}
                height={720}
                className="h-full w-full object-cover"
                priority
                fetchPriority="high"
              />
            </div>
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-[#0e1712] px-4 py-3 text-white shadow-xl">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[#d4af37] text-[#0b0f0a]">
                <Snowflake className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="text-[10px] uppercase tracking-wide text-white/60">Armazenamento</p>
                <p className="text-sm font-bold">Cold Chain · 2–8°C</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 信任条 */}
      <section className="border-y border-white/10 bg-[#0e1712]">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-8 md:grid-cols-4">
          {FEATURES.map((f) => (
            <div key={f.t} className="flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#d4af37]/15 text-[#d4af37]">
                <f.icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-extrabold text-white">{f.t}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/55">{f.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 产品区 */}
      <section id="produtos" className="mx-auto max-w-6xl px-5 py-16">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#d4af37]">Nosso Catálogo</span>
          <h2 className="mt-3 text-3xl font-black uppercase tracking-tight md:text-4xl">Peptídeos em destaque</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/60">
            Frasco de teste (1 unidade) disponível. Toque no produto e peça o preço no WhatsApp — resposta rápida da nossa
            equipe.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((p) => (
            <div
              key={p.id}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121a12] shadow-sm transition hover:-translate-y-1 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
            >
              <div className="relative aspect-[3/2] overflow-hidden bg-[#0d140d]">
                <Image
                  src={p.img}
                  alt={`${p.name} — peptídeo em frasco`}
                  width={1080}
                  height={720}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  loading="lazy"
                />
                <span className="absolute left-3 top-3 rounded-full bg-[#d4af37] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-[#0b0f0a]">
                  {p.badge}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/40">{p.cat}</span>
                <h3 className="mt-1 text-xl font-black text-white">{p.name}</h3>
                <p className="mt-1 text-sm text-white/55">{p.tag}</p>
                <button
                  onClick={() => handleWhatsAppClick('product_cta', p.name)}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-2.5 text-sm font-extrabold text-black transition hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Pedir Preço
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 为什么选我们 + 冷链 */}
      <section className="bg-[#0e1712] py-16 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 md:grid-cols-2">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.25em] text-[#d4af37]">Por Que Nós</span>
            <h2 className="mt-3 text-3xl font-black uppercase tracking-tight md:text-4xl">
              Fábrica direta, qualidade que você pode verificar
            </h2>
            <p className="mt-4 leading-relaxed text-white/70">
              Produção própria com padrões rigorosos. Estoque refrigerado em São Paulo e envio com cadeia fria para todo o
              Brasil.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              {[
                { icon: Snowflake, t: 'Cadeia Fria', d: 'Manutenção térmica 2–8°C durante todo o transporte.' },
                { icon: Thermometer, t: 'Controle de Temperatura', d: 'Monitoramento constante para segurança na entrega.' },
                { icon: ShieldCheck, t: 'Qualidade Premium', d: 'Seleção rigorosa e verificação de cada lote.' },
                { icon: Truck, t: 'Fornecimento Confiável', d: 'Parceria de longo prazo com estoque estável.' },
              ].map((it) => (
                <li key={it.t} className="flex items-start gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-[#d4af37]">
                    <it.icon className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="font-bold">{it.t}</p>
                    <p className="text-white/60">{it.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-4">
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <Image
                src="/br-landing/products/peptide-4.jpg"
                alt="Amostra de peptídeo — 1 frasco para teste"
                width={1080}
                height={720}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-[#d4af37] px-5 py-4 text-[#0b0f0a]">
              <div>
                <p className="text-sm font-black uppercase">Amostra de 1 unidade</p>
                <p className="text-xs font-semibold">Teste antes de pedir em quantidade</p>
              </div>
              <button
                onClick={() => handleWhatsAppClick('sampler_cta')}
                className="flex items-center gap-2 rounded-full bg-[#0e1712] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-black"
              >
                <Send className="h-4 w-4" /> Pedir Amostra
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* CTA 区 */}
      <section className="mx-auto max-w-6xl px-5 py-16 text-center">
        <h2 className="text-3xl font-black uppercase tracking-tight md:text-4xl">Pronto para receber a tabela de preços?</h2>
        <p className="mx-auto mt-3 max-w-lg text-white/60">
          Toque abaixo e fale com nosso time no WhatsApp. Enviamos o catálogo completo com preços de fábrica em minutos.
        </p>
        <button onClick={() => handleWhatsAppClick('bottom_cta')} className="wa-cta mx-auto mt-8 pulse">
          <MessageCircle className="h-5 w-5" />
          Falar no WhatsApp Agora
        </button>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#0e1712]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-6 md:flex-row">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[#d4af37] text-[#0b0f0a]">
              <FlaskConical className="h-4 w-4" />
            </span>
            <span className="text-sm font-black uppercase">Peptídica Brasil</span>
          </div>
          <p className="max-w-md text-center text-xs leading-relaxed text-white/40 md:text-left">
            Aviso: este site apresenta informações gerais sobre categorias de produtos. Os produtos mostrados são apenas
            para fins informativos. Consulte as leis aplicáveis no seu país e um profissional qualificado antes de comprar ou
            usar qualquer produto.
          </p>
          <button
            onClick={() => handleWhatsAppClick('footer')}
            className="flex items-center gap-2 text-xs font-bold text-[#25D366] hover:underline"
          >
            <MessageCircle className="h-4 w-4" /> Contato via WhatsApp
          </button>
        </div>
      </footer>

      {/* Floating WhatsApp */}
      <button
        onClick={() => handleWhatsAppClick('floating')}
        className="fixed bottom-6 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-black shadow-[0_10px_30px_rgba(37,211,102,0.4)] transition hover:scale-105 hover:bg-[#1ebe5d]"
        aria-label="Falar no WhatsApp"
      >
        <MessageCircle className="h-7 w-7 fill-white" />
        <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75" />
          <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-green-400" />
        </span>
      </button>

      <style jsx global>{`
        .wa-cta {
          display: inline-flex;
          align-items: center;
          gap: 0.6rem;
          border-radius: 999px;
          background: #25d366;
          padding: 1rem 1.75rem;
          font-weight: 800;
          color: #000;
          box-shadow: 0 12px 30px rgba(37, 211, 102, 0.35);
          transition: all 0.2s ease;
          border: none;
          cursor: pointer;
        }
        .wa-cta:hover {
          background: #1ebe5d;
          transform: translateY(-2px);
        }
        .wa-cta.pulse { animation: wa-pulse 2s infinite; }
        @keyframes wa-pulse {
          0%,100% { box-shadow: 0 12px 30px rgba(37,211,102,0.35); }
          50% { box-shadow: 0 12px 45px rgba(37,211,102,0.6); }
        }
      `}</style>
    </main>
  );
}