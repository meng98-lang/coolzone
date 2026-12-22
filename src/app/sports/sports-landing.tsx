'use client';

// v2.1 - cache bust 2026-01-29
import Script from 'next/script';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import {
  MessageCircle,
  Dumbbell,
  ShieldCheck,
  PackageCheck,
  Truck,
  Timer,
  Target,
  Zap,
  Check,
  MapPin,
} from 'lucide-react';

// 三个 TikTok 广告户像素，事件同时上报到三个账户（老户 + 新户 + 第三户）
const TIKTOK_PIXEL_ID = 'DAQ0T3RC77U17TEHS070';
const TIKTOK_PIXEL_ID_2 = 'DBLC7BRC77UFMFQA82O0';
const TIKTOK_PIXEL_ID_3 = 'DAMDF8RC77U1BM0BTGL0';

// Google Ads 转化跟踪（gg01 域名投放用）
const GOOGLE_ADS_ID = 'AW-18555164796';
const GOOGLE_ADS_CONVERSION_LABEL = 'w-D7CM3xsrIdEPyw5Y9F';
const GOOGLE_ADS_ENABLED = Boolean(GOOGLE_ADS_ID);
const GOOGLE_ADS_CONVERSION_ENABLED = Boolean(GOOGLE_ADS_ID && GOOGLE_ADS_CONVERSION_LABEL);

type Locale = 'en' | 'pt';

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

interface TrustBadge {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  desc: string;
}

interface WhyItem {
  icon: React.ComponentType<{ className?: string }>;
  t: string;
  d: string;
}

interface Translations {
  navProducts: string;
  navWhyUs: string;
  navShipping: string;
  heroBadge: string;
  heroTitle1: string;
  heroTitle2: string;
  heroDesc: string;
  heroCta: string;
  heroBrowse: string;
  heroWaTitle: string;
  heroWaSub: string;
  trustBadges: TrustBadge[];
  productsLabel: string;
  productsTitle: string;
  productsDesc: string;
  productsAskPrice: string;
  productsList: ProductItem[];
  whyLabel: string;
  whyTitle: string;
  whyItems: WhyItem[];
  ctaTitle: string;
  ctaDesc: string;
  ctaBtn: string;
  footerDisclaimer: string;
  footerContact: string;
  waMessage: string;
  noNumberAlert: string;
  brBanner?: string;
}

const EN: Translations = {
  navProducts: 'Products',
  navWhyUs: 'Why Us',
  navShipping: 'Shipping',
  heroBadge: 'Sports & Performance Line',
  heroTitle1: 'Train harder.',
  heroTitle2: 'Get stronger.',
  heroDesc: 'We currently carry <strong>Testosterone, HGH, Peptides</strong> and <strong>other sports compounds</strong>. Tell us what you are interested in and our team will send you the full quote list on WhatsApp.',
  heroCta: 'Chat with us on WhatsApp',
  heroBrowse: 'Browse Products',
  heroWaTitle: 'WhatsApp',
  heroWaSub: 'Instant price list',
  trustBadges: [
    { icon: ShieldCheck, title: 'Discreet Packaging', desc: 'Plain, secure delivery worldwide' },
    { icon: Truck, title: 'Worldwide Shipping', desc: 'Reliable global fulfillment' },
    { icon: Timer, title: 'Consistent Supply', desc: 'Stable stock, dependable service' },
    { icon: Target, title: 'Trusted Quality', desc: 'Lab-checked product line' },
  ],
  productsLabel: 'Our Line-Up',
  productsTitle: 'What we carry',
  productsDesc: 'Choose a category, tap WhatsApp and ask for the full quote list. Fast, clear answers from our team.',
  productsAskPrice: 'Ask Price',
  productsList: [
    { id: 'testosterone', name: 'Testosterone range', cat: 'Testosterone', tag: 'Base & Enanthate blends', img: '/sports/vial-1.jpeg', badge: 'Core' },
    { id: 'hgh', name: 'HGH / Growth range', cat: 'HGH', tag: 'Growth hormone formulations', img: '/sports/vial-2.jpeg', badge: 'Growth' },
    { id: 'peptides', name: 'Peptide range', cat: 'Peptides', tag: 'Research & sports peptides', img: '/sports/vial-3.jpeg', badge: 'Peptides' },
    { id: 'sports', name: 'Other sports compounds', cat: 'Sports', tag: 'Additional performance compounds', img: '/sports/vial-4.jpeg', badge: 'Extras' },
  ],
  whyLabel: 'Why Choose Us',
  whyTitle: 'The advantage',
  whyItems: [
    { icon: Dumbbell, t: 'Performance Focused', d: 'A curated range built around sports and training goals.' },
    { icon: ShieldCheck, t: 'Trusted Quality', d: 'Consistent, lab-checked products with clear lineage.' },
    { icon: PackageCheck, t: 'Secure & Discreet', d: 'Plain packaging so your delivery stays private.' },
    { icon: Timer, t: 'Fast Support', d: 'Get answers and quotes directly on WhatsApp, fast.' },
  ],
  ctaTitle: 'Ready to get the price list?',
  ctaDesc: 'Tap below and tell our team which products you are interested in. We will send the full quote on WhatsApp.',
  ctaBtn: 'Get the Price List',
  footerDisclaimer: 'Disclaimer: This website provides general product category information. Products shown are for informational purposes. Please consult applicable laws in your jurisdiction and a qualified professional before purchasing or using any product. We do not provide medical advice.',
  footerContact: 'Contact via WhatsApp',
  waMessage: "Hi, I'm interested in your products. Could you send me the price list?",
  noNumberAlert: 'Please try again later.',
};

const PT: Translations = {
  navProducts: 'Produtos',
  navWhyUs: 'Vantagens',
  navShipping: 'Envio',
  heroBadge: 'Linha Esportiva & Performance',
  heroTitle1: 'Treine mais forte.',
  heroTitle2: 'Fique mais forte.',
  heroDesc: 'Temos <strong>Testosterona, HGH, Peptídeos</strong> e <strong>outros compostos esportivos</strong>. Diga-nos o que lhe interessa e nossa equipe enviará a lista completa de preços no WhatsApp.',
  heroCta: 'Fale conosco no WhatsApp',
  heroBrowse: 'Ver Produtos',
  heroWaTitle: 'WhatsApp',
  heroWaSub: 'Lista de preços instantânea',
  trustBadges: [
    { icon: ShieldCheck, title: 'Embalagem Discreta', desc: 'Entrega segura e sem identificação' },
    { icon: Truck, title: 'Envio do Estoque Local', desc: 'São Paulo — entrega em 4–7 dias para todo o Brasil' },
    { icon: Timer, title: 'Fornecimento Contínuo', desc: 'Estoque estável, serviço confiável' },
    { icon: Target, title: 'Qualidade Garantida', desc: 'Produtos testados e verificados' },
  ],
  productsLabel: 'Nosso Catálogo',
  productsTitle: 'O que oferecemos',
  productsDesc: 'Escolha uma categoria, toque no WhatsApp e peça a lista completa de preços. Respostas rápidas e claras da nossa equipe.',
  productsAskPrice: 'Pedir Preço',
  productsList: [
    { id: 'testosterone', name: 'Linha Testosterona', cat: 'Testosterona', tag: 'Blend base e enantato', img: '/sports/vial-1.jpeg', badge: 'Base' },
    { id: 'hgh', name: 'Linha HGH / Crescimento', cat: 'HGH', tag: 'Formulações de hormônio do crescimento', img: '/sports/vial-2.jpeg', badge: 'HGH' },
    { id: 'peptides', name: 'Linha Peptídeos', cat: 'Peptídeos', tag: 'Peptídeos esportivos e de pesquisa', img: '/sports/vial-3.jpeg', badge: 'Peptídeos' },
    { id: 'sports', name: 'Outros compostos esportivos', cat: 'Esportivos', tag: 'Compostos adicionais de performance', img: '/sports/vial-4.jpeg', badge: 'Extras' },
  ],
  whyLabel: 'Por Que Nos Escolher',
  whyTitle: 'A vantagem',
  whyItems: [
    { icon: Dumbbell, t: 'Foco em Performance', d: 'Linha selecionada para objetivos esportivos e de treino.' },
    { icon: ShieldCheck, t: 'Qualidade Confiável', d: 'Produtos consistentes e verificados com procedência clara.' },
    { icon: PackageCheck, t: 'Seguro & Discreto', d: 'Embalagem simples para sua entrega ser totalmente privada.' },
    { icon: Timer, t: 'Suporte Rápido', d: 'Respostas e orçamentos direto no WhatsApp, rapidamente.' },
  ],
  ctaTitle: 'Pronto para receber a lista de preços?',
  ctaDesc: 'Toque abaixo e diga à nossa equipe quais produtos lhe interessam. Enviaremos a cotação completa no WhatsApp.',
  ctaBtn: 'Receber Lista de Preços',
  footerDisclaimer: 'Aviso: Este site fornece informações gerais sobre categorias de produtos. Os produtos mostrados são apenas para fins informativos. Consulte as leis aplicáveis em sua jurisdição e um profissional qualificado antes de comprar ou usar qualquer produto. Não fornecemos aconselhamento médico.',
  footerContact: 'Contato via WhatsApp',
  waMessage: 'Olá, tenho interesse nos seus produtos. Pode me enviar a lista de preços?',
  noNumberAlert: 'Por favor, tente novamente mais tarde.',
  brBanner: 'Linha completa de Peptídeos · Estoque local em São Paulo · Entrega em 4–7 dias para todo o Brasil',
};

const TRANSLATIONS: Record<Locale, Translations> = { en: EN, pt: PT };

function track(event: string, params?: Record<string, unknown>) {
  try {
    const w = window as unknown as { ttq?: { track: (e: string, p?: unknown) => void } };
    if (typeof w.ttq?.track === 'function') {
      w.ttq.track(event, params ?? {});
    }
  } catch {
    /* ttq not ready — ignore */
  }
}

function trackGoogleConversion() {
  if (!GOOGLE_ADS_CONVERSION_ENABLED) return;
  try {
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (typeof w.gtag === 'function') {
      w.gtag('event', 'conversion', {
        send_to: `${GOOGLE_ADS_ID}/${GOOGLE_ADS_CONVERSION_LABEL}`,
      });
    }
  } catch {
    /* gtag not ready — ignore */
  }
}

function trackWhatsAppClick(location: string) {
  const p = { content_name: location };
  track('ClickButton', p);
  track('WhatsAppClick', p);
  trackGoogleConversion();
}

export default function SportsLanding({ initialNumber, locale = 'en', newsbreak = false, gtm = false, fitness = false }: { initialNumber: WhatsAppNumber | null; locale?: Locale; newsbreak?: boolean; gtm?: boolean; fitness?: boolean }) {
  const t = TRANSLATIONS[locale];
  const [active, setActive] = useState('');
  const assignedRef = useRef<WhatsAppNumber | null>(initialNumber);
  const loadedRef = useRef(Boolean(initialNumber));

  // 健身器材模式数据（kf3 域名）：哑铃/壶铃/跳绳/阻力带，无敏感词
  const fitnessProducts: ProductItem[] = [
    { id: 'dumbbells', name: 'Professional Dumbbells', cat: 'Free Weights', tag: 'Heavy-duty steel, adjustable weight', img: '/sports/fitness-1.jpeg', badge: 'Weights' },
    { id: 'kettlebell', name: 'Cast Iron Kettlebell', cat: 'Free Weights', tag: 'Solid cast iron, all weight sizes', img: '/sports/fitness-2.jpeg', badge: 'Kettlebell' },
    { id: 'jump-rope', name: 'Speed Jump Rope', cat: 'Cardio', tag: 'Adjustable length, ball bearing handles', img: '/sports/fitness-3.jpeg', badge: 'Cardio' },
    { id: 'resistance-bands', name: 'Resistance Bands Set', cat: 'Accessories', tag: 'Multiple resistance levels, portable', img: '/sports/fitness-4.jpeg', badge: 'Accessories' },
  ];

  const fitnessHeroDesc = 'We carry a curated range of <strong>professional gym equipment</strong>. Tell us what you are interested in and our team will send you the full quote list on WhatsApp.';
  const fitnessHeroBadge = 'Professional Gym Equipment';
  const fitnessHeroTitle1 = 'Train harder.';
  const fitnessHeroTitle2 = 'Get stronger.';
  const fitnessProductsLabel = 'Our Gear';
  const fitnessProductsTitle = 'Professional equipment';
  const fitnessProductsDesc = 'Choose a category, tap WhatsApp and ask for the full quote list. Fast, clear answers from our team.';
  const fitnessWhyLabel = 'Why Choose Us';
  const fitnessWhyTitle = 'Gym-grade quality';
  const fitnessCtaTitle = 'Ready to get the price list?';
  const fitnessCtaDesc = 'Tap below and tell our team which equipment you are interested in. We will send the full quote on WhatsApp.';
  const fitnessDisclaimer = 'Disclaimer: This website provides general product category information. Products shown are for informational purposes. Please consult applicable laws in your jurisdiction and a qualified professional before purchasing or using any product.';

  const displayProducts = fitness ? fitnessProducts : t.productsList;
  const displayHeroDesc = fitness ? fitnessHeroDesc : t.heroDesc;
  const displayHeroBadge = fitness ? fitnessHeroBadge : t.heroBadge;
  const displayHeroTitle1 = fitness ? fitnessHeroTitle1 : t.heroTitle1;
  const displayHeroTitle2 = fitness ? fitnessHeroTitle2 : t.heroTitle2;
  const displayProductsLabel = fitness ? fitnessProductsLabel : t.productsLabel;
  const displayProductsTitle = fitness ? fitnessProductsTitle : t.productsTitle;
  const displayProductsDesc = fitness ? fitnessProductsDesc : t.productsDesc;
  const displayWhyLabel = fitness ? fitnessWhyLabel : t.whyLabel;
  const displayWhyTitle = fitness ? fitnessWhyTitle : t.whyTitle;
  const displayCtaTitle = fitness ? fitnessCtaTitle : t.ctaTitle;
  const displayCtaDesc = fitness ? fitnessCtaDesc : t.ctaDesc;
  const displayDisclaimer = fitness ? fitnessDisclaimer : t.footerDisclaimer;

  useEffect(() => {
    if (assignedRef.current) return;
    let cancelled = false;
    (async () => {
      for (let i = 0; i < 3 && !cancelled; i++) {
        try {
          const res = await fetch('/api/whatsapp/rotate', { cache: 'no-store' });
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

  const handleWhatsAppClick = (location: string) => {
    const current = assignedRef.current;
    if (!current) {
      alert(t.noNumberAlert);
      return;
    }
    const link = `https://wa.me/${current.phone}?text=${encodeURIComponent(t.waMessage)}`;
    if (loadedRef.current) {
      recordClick(current.id, current.phone, location);
    }
    trackWhatsAppClick(location);
    // NewsBreak 转化事件：点击 WhatsApp = click_button
    if (newsbreak) {
      try {
        const w = window as unknown as { nbpix?: (...args: unknown[]) => void };
        if (typeof w.nbpix === 'function') {
          w.nbpix('event', 'click_button');
        }
      } catch { /* nbpix not ready — ignore */ }
    }
    // Google Ads 转化（kf1.jiangtang.store）：点击 WhatsApp = 提交潜在客户表单
    if (gtm) {
      try {
        const w = window as unknown as { gtag_report_conversion?: (url?: string) => boolean };
        if (typeof w.gtag_report_conversion === 'function') {
          w.gtag_report_conversion();
        }
      } catch { /* gtag not ready — ignore */ }
    }
    window.open(link, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    const handler = () => {
      const mid = document.getElementById('midpoint');
      if (mid && window.scrollY > mid.getBoundingClientRect().top) setActive('products');
      else setActive('');
    };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Nav items — use locale-aware labels
  const navItems = [
    { key: 'products', label: t.navProducts, href: '#products' },
    { key: 'why', label: t.navWhyUs, href: '#why' },
    { key: 'shipping', label: t.navShipping, href: '#trust' },
  ];

  return (
    <main className="min-h-screen bg-[#0a0a0c] text-white antialiased">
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

      {/* Google Ads gtag.js */}
      {GOOGLE_ADS_ENABLED && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`}
            strategy="afterInteractive"
          />
          <Script id="gtag-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GOOGLE_ADS_ID}');
            `}
          </Script>
        </>
      )}

      {/* NewsBreak Pixel（仅 kf1 域名加载） */}
      {newsbreak && (
        <Script id="nb-pixel" strategy="afterInteractive">
          {`
            !(function (e, n, t, i, p, a, s) {
              e[i] || (((p = e[i] = function () { p.process ? p.process.apply(p, arguments) : p.queue.push(arguments); }).queue = []),
              (p.t = +new Date()),
              ((a = n.createElement(t)).async = 1),
              (a.src = 'https://static.newsbreak.com/business/tracking/nbpixel.js?t=' + 864e5 * Math.ceil(new Date() / 864e5)),
              (s = n.getElementsByTagName(t)[0]).parentNode.insertBefore(a, s));
            })(window, document, 'script', 'nbpix'),
            nbpix('init', 'ID-2128333256900255746'),
            nbpix('event', 'pageload');
          `}
        </Script>
      )}

      {/* GTM（仅 kf1.jiangtang.store 加载） */}
      {gtm && (
        <>
          <Script
            src="https://www.googletagmanager.com/gtm.js?id=GTM-PPX4HBCR"
            strategy="afterInteractive"
          />
          <Script id="gtm-init" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
            `}
          </Script>
        </>
      )}

      {/* Google Ads 转化（仅 kf1.jiangtang.store）：提交潜在客户表单（点击 WhatsApp = 转化） */}
      {gtm && (
        <>
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=AW-18642379292"
            strategy="afterInteractive"
          />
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

      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute inset-0 bg-[radial-gradient(1200px_500px_at_50%_-10%,rgba(212,175,55,0.12),transparent_60%)]" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />
      </div>

      <div className="relative z-10">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0a0a0c]/85 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#f0d78c] to-[#b8962e] text-black">
                <Dumbbell className="h-5 w-5" />
              </span>
              <span className="text-lg font-black uppercase tracking-wide">
                <span className="gold-grad">Prime</span> {fitness ? 'Fitness' : 'Compounds'}
              </span>
            </div>
            <nav className="hidden items-center gap-7 text-sm text-white/70 md:flex">
              {navItems.map((n) => (
                <a key={n.key} href={n.href} className="transition hover:text-white">
                  {n.label}
                </a>
              ))}
            </nav>
            <button
              onClick={() => handleWhatsAppClick('header_cta')}
              className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-sm font-bold text-black transition hover:bg-[#1ebe5d]"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </button>
          </div>
        </header>

        {/* Brazil shipping banner (pt only) */}
        {locale === 'pt' && t.brBanner && (
          <div className="bg-gradient-to-r from-[#0d5c2e] via-[#11803f] to-[#0d5c2e] border-b border-[#f0d78c]/30">
            <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-5 py-3 text-center">
              <MapPin className="h-5 w-5 shrink-0 text-[#f0d78c]" />
              <p className="text-sm font-bold uppercase tracking-wide text-white md:text-base">
                {t.brBanner}
              </p>
              <MapPin className="h-5 w-5 shrink-0 text-[#f0d78c]" />
            </div>
          </div>
        )}

        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:py-24">
            <div>
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#d4af37]/40 bg-[#d4af37]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[#e8cd6a]">
                <Zap className="h-3.5 w-3.5" /> {displayHeroBadge}
              </p>
              <h1 className="text-5xl font-black uppercase leading-[0.95] md:text-6xl">
                {displayHeroTitle1}
                <br />
                <span className="gold-grad">{displayHeroTitle2}</span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-white/70" dangerouslySetInnerHTML={{ __html: displayHeroDesc }} />
              <div className="mt-8 flex flex-wrap gap-4">
                <button
                  onClick={() => handleWhatsAppClick('hero_cta')}
                  className="wa-cta"
                >
                  <MessageCircle className="h-5 w-5" />
                  {t.heroCta}
                </button>
                <a
                  href="#products"
                  className="flex items-center gap-2 rounded-full border border-white/20 px-7 py-4 font-semibold text-white/80 transition hover:border-white/50 hover:text-white"
                >
                  {t.heroBrowse}
                </a>
              </div>
            </div>
            <div className="relative">
              <div className="overflow-hidden rounded-3xl border border-white/10 shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
                <Image src="/sports/hero-bg.jpeg" alt={fitness ? 'Professional gym equipment' : 'Performance products'} width={1400} height={800} className="h-full w-full object-cover" priority fetchPriority="high" />
              </div>
              <div className="absolute -bottom-5 -left-5 rounded-2xl border border-[#d4af37]/40 bg-[#14161c]/95 px-5 py-3 shadow-xl backdrop-blur">
                <p className="text-2xl font-black text-[#e8cd6a]">{t.heroWaTitle}</p>
                <p className="text-xs text-white/60">{t.heroWaSub}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Trust badges */}
        <section id="trust" className="border-y border-white/10 bg-[#0e1015]">
          <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-5 py-10 md:grid-cols-4">
            {t.trustBadges.map((b) => (
              <div key={b.title} className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#d4af37]/15 text-[#e8cd6a]">
                  <b.icon className="h-5 w-5" />
                </span>
                <div>
                  <p className="font-bold text-white">{b.title}</p>
                  <p className="text-sm text-white/55">{b.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Products */}
        <section id="products" className="mx-auto max-w-6xl px-5 py-20" style={{ scrollMarginTop: 70 }}>
          <div id="midpoint" className="sr-only" />
          <div className="mb-12 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#e8cd6a]">{displayProductsLabel}</p>
            <h2 className="mt-3 text-4xl font-black uppercase md:text-5xl">
              {displayProductsTitle.split(' ').length > 2 ? (
                <>{displayProductsTitle.split(' ')[0]} <span className="gold-grad">{displayProductsTitle.split(' ').slice(1).join(' ')}</span></>
              ) : (
                <span className="gold-grad">{displayProductsTitle}</span>
              )}
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-white/60">
              {displayProductsDesc}
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayProducts.map((p) => (
              <div key={p.id} className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#14161c] transition duration-300 hover:-translate-y-1 hover:border-[#d4af37]/50 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <div className="relative aspect-square overflow-hidden">
                  <Image src={p.img} alt={p.name} width={900} height={900} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                  <span className="absolute left-3 top-3 rounded-full bg-gradient-to-r from-[#f0d78c] to-[#b8962e] px-3 py-1 text-[11px] font-black uppercase text-black">
                    {p.badge}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <p className="text-xs uppercase tracking-widest text-[#e8cd6a]">{p.cat}</p>
                  <h3 className="mt-1 font-black uppercase leading-tight">{p.name}</h3>
                  <p className="mt-1 text-sm text-white/55">{p.tag}</p>
                  <button
                    onClick={() => handleWhatsAppClick('product_' + p.id)}
                    className="mt-4 flex items-center justify-center gap-2 rounded-full border border-[#25D366]/50 bg-[#25D366]/10 px-4 py-2.5 text-sm font-bold text-[#4be388] transition hover:bg-[#25D366] hover:text-black"
                  >
                    <MessageCircle className="h-4 w-4" />
                    {t.productsAskPrice}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Why us */}
        <section id="why" className="border-t border-white/10 bg-[#0e1015]">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="mb-12 text-center">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#e8cd6a]">{displayWhyLabel}</p>
              <h2 className="mt-3 text-4xl font-black uppercase md:text-5xl">
                {displayWhyTitle.split(' ')[0]} <span className="gold-grad">{displayWhyTitle.split(' ').slice(1).join(' ')}</span>
              </h2>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              {t.whyItems.map((f) => (
                <div key={f.t} className="rounded-2xl border border-white/10 bg-[#14161c] p-6">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-[#f0d78c] to-[#b8962e] text-black">
                    <f.icon className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-black uppercase">{f.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(800px_300px_at_50%_100%,rgba(212,175,55,0.15),transparent_60%)]" />
          <div className="relative mx-auto max-w-3xl px-5 py-20 text-center">
            <h2 className="text-4xl font-black uppercase md:text-5xl">
              {displayCtaTitle.split(' ').slice(0, -2).join(' ')} <span className="gold-grad">{displayCtaTitle.split(' ').slice(-2).join(' ')}</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-white/60">
              {displayCtaDesc}
            </p>
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => handleWhatsAppClick('final_cta')}
                className="wa-cta pulse"
              >
                <MessageCircle className="h-5 w-5" />
                {t.ctaBtn}
              </button>
            </div>
          </div>
        </section>

        {/* Compliance footer */}
        <footer id="foot" className="border-t border-white/10 bg-[#0a0a0c]">
          <div className="mx-auto max-w-6xl px-5 py-10">
            <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
              <div className="flex items-center gap-2">
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#f0d78c] to-[#b8962e] text-black">
                  <Dumbbell className="h-4 w-4" />
                </span>
                <span className="text-sm font-black uppercase"><span className="gold-grad">Prime</span> {fitness ? 'Fitness' : 'Compounds'}</span>
              </div>
              <p className="max-w-md text-center text-xs leading-relaxed text-white/40 md:text-left">
                {displayDisclaimer}
              </p>
              <div className="flex items-center gap-2 text-xs text-white/50">
                <Check className="h-4 w-4 text-[#4be388]" /> {t.footerContact}
              </div>
            </div>
          </div>
        </footer>

        {/* Floating WhatsApp */}
        <button
          onClick={() => handleWhatsAppClick('floating')}
          className="fixed bottom-6 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-black shadow-[0_10px_30px_rgba(37,211,102,0.4)] transition hover:scale-105 hover:bg-[#1ebe5d]"
          aria-label="Chat on WhatsApp"
        >
          <MessageCircle className="h-7 w-7 fill-white" />
          <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-300 opacity-75" />
            <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-green-400" />
          </span>
        </button>
      </div>

      <style jsx global>{`
        .gold-grad {
          background: linear-gradient(135deg, #f0d78c, #d4af37 45%, #b8962e);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }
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
