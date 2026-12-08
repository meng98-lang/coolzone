import { NextRequest, NextResponse } from 'next/server';
import { locales, defaultLocale, type Locale } from '@/i18n/config';

// Paths that should NOT be localized
const SKIP_PREFIXES = ['/api', '/admin', '/_next', '/favicon', '/products/hero', '/yijing', '/yijing-class', '/course', '/course-template', '/sports', '/shop', '/de-landing'];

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
  // 其余明确路径（/sports、静态资源、_next）正常放行，避免该域名落到多语言首页。
  if (/^(www\.|kf[1-4]\.|gg01\.)?jiangtang\.store$/i.test(host)) {
    if (pathname === '/' || pathname === '') {
      const u = request.nextUrl.clone();
      u.pathname = '/sports';
      return NextResponse.rewrite(u);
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

  // snowicemachine.shop 德语落地页：所有路径都展示 /de-landing 页面
  if (/^(www\.)?snowicemachine\.shop$/i.test(host)) {
    // 如果已经在 /de-landing 路径，直接放行
    if (pathname === '/de-landing') {
      return NextResponse.next();
    }
    // 其他路径都重写至 /de-landing
    const u = request.nextUrl.clone();
    u.pathname = '/de-landing';
    return NextResponse.rewrite(u);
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
     * - api (API routes)
     * - admin (admin panel)
     * - Static files with extensions
     */
    '/((?!_next|api|admin|.*\\..*$).*)',
  ],
};
