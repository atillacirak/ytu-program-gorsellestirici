"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Calendar, Calculator, ShieldCheck, GraduationCap, Compass, Sparkles, Radio, Smartphone, Award, Palette, MoreHorizontal } from 'lucide-react';
import WhatsNewModal from './WhatsNewModal';
import DeviceSyncModal from './DeviceSyncModal';
import { useLocalStorageState } from '../hooks/useLocalStorageState';
import {
  DEFAULT_THEME_ID,
  THEMES,
  THEME_STORAGE_KEY,
  ThemeId,
  isValidThemeId
} from '../utils/themes';

const WHATS_NEW_STORAGE_KEY = 'ytudostun_whats_new_v2_5_seen';
const PWA_ACTIVE_TAB_KEY = 'ytu_pwa_active_tab';
const PWA_BOOTED_SESSION_KEY = 'ytu_pwa_booted';

const MODULE_LINKS = [
  { href: '/', label: 'Tekli Program', icon: Calendar },
  { href: '/uygun-musun', label: 'Uygun Musun?', icon: Radio, isNew: true },
  { href: '/agno', label: 'AGNO Hesapla', icon: Calculator },
  { href: '/harf-notu', label: 'Harf Notu', icon: Award, isNew: true },
  { href: '/devamsizlik', label: 'Devamsızlık Takibi', icon: ShieldCheck },
  { href: '/planlama', label: 'Akademik Planlama', icon: Compass },
];

const TAB_TITLES: Record<string, string> = {
  '/': 'YTÜ Dostun',
  '/ortak': 'Ortak Saatler',
  '/uygun-musun': 'Uygun Musun?',
  '/uygun-musun-atilla': 'Uygun Musun',
  '/uygun-musun-neva': 'Uygun Musun',
  '/agno': 'YTÜ AGNO',
  '/harf-notu': 'Harf Notu',
  '/devamsizlik': 'Devamsızlık',
  '/planlama': 'Planlama',
};

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [isWhatsNewOpen, setIsWhatsNewOpen] = useState(false);
  const [hasUnseenNews, setHasUnseenNews] = useState(false);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const dialogTriggerRef = useRef<HTMLButtonElement | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const moduleRailRef = useRef<HTMLDivElement>(null);
  const [isDeviceSyncOpen, setIsDeviceSyncOpen] = useState(false);
  const [storedTheme, setStoredTheme, isThemeMounted] = useLocalStorageState<ThemeId>(
    THEME_STORAGE_KEY,
    DEFAULT_THEME_ID
  );
  const activeTheme: ThemeId = isValidThemeId(storedTheme) ? storedTheme : DEFAULT_THEME_ID;
  const modulePath = pathname === '/ortak' ? '/uygun-musun' : pathname;
  const hideHeader = pathname === '/stats' || pathname.startsWith('/uygun-musun-');

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const root = document.documentElement;
    const updateHeaderHeight = () => {
      root.style.setProperty('--site-header-height', `${header.offsetHeight}px`);
    };
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--site-header-height');
    };
  }, [hideHeader]);

  useEffect(() => {
    const rail = moduleRailRef.current;
    if (!rail) return;

    const updateEdges = () => {
      rail.toggleAttribute('data-scroll-start', rail.scrollLeft > 1);
      rail.toggleAttribute('data-scroll-end', rail.scrollWidth - rail.clientWidth - rail.scrollLeft > 1);
    };

    const revealActiveModule = () => {
      const active = rail.querySelector('[aria-current="page"]');
      if (active && rail.scrollWidth > rail.clientWidth) {
        const strip = rail.getBoundingClientRect();
        const tab = active.getBoundingClientRect();
        const inset = 12;
        if (tab.left < strip.left + inset) {
          rail.scrollLeft += tab.left - strip.left - inset;
        } else if (tab.right > strip.right - inset) {
          rail.scrollLeft += tab.right - strip.right + inset;
        }
      }
      updateEdges();
    };

    revealActiveModule();
    rail.addEventListener('scroll', updateEdges, { passive: true });
    const resizeObserver = new ResizeObserver(revealActiveModule);
    resizeObserver.observe(rail);
    return () => {
      resizeObserver.disconnect();
      rail.removeEventListener('scroll', updateEdges);
    };
  }, [modulePath, activeTheme]);

  useEffect(() => {
    if (!isThemeMounted) return;
    document.documentElement.setAttribute('data-theme', activeTheme);
  }, [isThemeMounted, activeTheme]);

  const handleThemeSwitch = (id: ThemeId) => {
    setStoredTheme(id);
    document.documentElement.setAttribute('data-theme', id);
  };

  // Mobil PWA (Ana Ekrana Ekle) için aktif sekmeyi ve manifest start_url'ini senkronize et
  useEffect(() => {
    if (typeof window === 'undefined' || !pathname) return;

    try {
      // 1. <link rel="manifest"> ve iOS başlığını bulunduğun sekmeye göre güncelle
      const manifestHref = `/manifest.webmanifest?path=${encodeURIComponent(pathname)}`;
      let manifestLink = document.querySelector('link[rel="manifest"]') as HTMLLinkElement | null;
      if (manifestLink) {
        if (manifestLink.getAttribute('href') !== manifestHref) {
          manifestLink.setAttribute('href', manifestHref);
        }
      } else {
        manifestLink = document.createElement('link');
        manifestLink.rel = 'manifest';
        manifestLink.href = manifestHref;
        document.head.appendChild(manifestLink);
      }

      const appTitle = TAB_TITLES[pathname] || 'YTÜ Dostun';
      let appleTitleMeta = document.querySelector(
        'meta[name="apple-mobile-web-app-title"]'
      ) as HTMLMetaElement | null;
      if (!appleTitleMeta) {
        appleTitleMeta = document.createElement('meta');
        appleTitleMeta.name = 'apple-mobile-web-app-title';
        document.head.appendChild(appleTitleMeta);
      }
      appleTitleMeta.content = appTitle;

      // 2. Standalone (Mobil Uygulama) ilk açılışında kaydedilen sekmeyi geri yükle
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((window.navigator as any).standalone);
      const alreadyBooted = sessionStorage.getItem(PWA_BOOTED_SESSION_KEY) === '1';

      if (!alreadyBooted) {
        sessionStorage.setItem(PWA_BOOTED_SESSION_KEY, '1');
        if (isStandalone && pathname === '/') {
          const savedTab = localStorage.getItem(PWA_ACTIVE_TAB_KEY);
          if (savedTab && savedTab !== '/' && savedTab.startsWith('/')) {
            router.replace(savedTab);
            return;
          }
        }
      }

      // Kullanıcının aktif bulunduğu sekmeyi kaydet
      if (pathname !== '/stats') {
        localStorage.setItem(PWA_ACTIVE_TAB_KEY, pathname);
      }
    } catch {}
  }, [pathname, router]);

  const handleTabNavClick = (targetPath: string) => {
    try {
      sessionStorage.setItem(PWA_BOOTED_SESSION_KEY, '1');
      localStorage.setItem(PWA_ACTIVE_TAB_KEY, targetPath);
    } catch {}
    if (typeof window !== 'undefined' && pathname !== targetPath) {
      setTimeout(() => {
        if (window.location.pathname !== targetPath) {
          window.location.assign(targetPath);
        }
      }, 450);
    }
  };

  useEffect(() => {
    try {
      setHasUnseenNews(!localStorage.getItem(WHATS_NEW_STORAGE_KEY));
    } catch {}
  }, []);

  useEffect(() => {
    if (!isMoreOpen) return;
    const closeMore = () => {
      setIsMoreOpen(false);
      moreButtonRef.current?.focus();
    };
    const onOutsideClick = (event: MouseEvent) => {
      if (event.target instanceof Node && !moreRef.current?.contains(event.target)) closeMore();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMore();
      }
    };
    const desktop = window.matchMedia('(min-width: 768px)');
    const onResize = () => {
      if (desktop.matches) setIsMoreOpen(false);
    };
    document.addEventListener('click', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onResize);
    return () => {
      document.removeEventListener('click', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onResize);
    };
  }, [isMoreOpen]);

  const openHeaderDialog = (trigger: HTMLButtonElement) => {
    dialogTriggerRef.current = isMoreOpen ? moreButtonRef.current : trigger;
    setIsMoreOpen(false);
  };

  const restoreDialogFocus = () => {
    const trigger = dialogTriggerRef.current;
    if (trigger?.getClientRects().length) trigger.focus();
    else if (moreButtonRef.current?.getClientRects().length) moreButtonRef.current.focus();
    else document.getElementById('header-news-button')?.focus();
    dialogTriggerRef.current = null;
  };

  const handleOpenWhatsNew = (event: React.MouseEvent<HTMLButtonElement>) => {
    openHeaderDialog(event.currentTarget);
    setIsWhatsNewOpen(true);
    setHasUnseenNews(false);
    try {
      localStorage.setItem(WHATS_NEW_STORAGE_KEY, 'true');
    } catch {}
  };

  if (hideHeader) return null;

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-50 no-print transition-colors"
        style={{
          backgroundColor: 'var(--bg-header)',
          color: 'var(--header-text)'
        }}
      >
        {/* Satır 1: Marka Üst Çubuğu + Yardımcı Araçlar (Cihaz Eşle & Yenilikler) */}
        <div className="border-b" style={{ borderColor: 'var(--header-border)' }}>
          <div className="max-w-[1400px] mx-auto px-3 md:px-5 h-14 md:h-[60px] flex items-center justify-between gap-2 md:gap-3">
            {/* Logo */}
            <Link
              href="/"
              aria-label="YTÜ Dostun ana sayfası"
              onClick={() => handleTabNavClick('/')}
              className="flex min-h-11 min-w-0 items-center gap-2.5 text-left group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 md:gap-3"
            >
              <div
                className="size-9 shrink-0 rounded flex items-center justify-center shadow-2xs transition-colors border border-white/20"
                style={{
                  backgroundColor: 'var(--header-logo-bg)',
                  color: 'var(--header-logo-fg)'
                }}
              >
                <GraduationCap aria-hidden="true" className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1
                    className="text-base font-bold tracking-tight transition-colors flex items-center gap-1.5 whitespace-nowrap"
                    style={{ color: 'var(--header-text)' }}
                  >
                    <span>YTÜ Dostun</span>
                    <span
                      className="hidden text-[11px] font-mono font-semibold px-1.5 py-0.5 rounded border md:inline"
                      style={{
                        backgroundColor: 'var(--header-pill-bg)',
                        borderColor: 'var(--header-border)',
                        color: 'var(--header-muted)'
                      }}
                    >
                      v2.5
                    </span>
                  </h1>
                </div>
                <p className="hidden text-[11px] font-medium whitespace-nowrap min-[360px]:block" style={{ color: 'var(--header-muted)' }}>
                  Ders &amp; Not Yönetimi
                </p>
              </div>
            </Link>

            {/* Üst Sağ Aksiyonlar: Minimal Tema Seçici + Cihaz Eşle & Yenilikler */}
            <div ref={moreRef} className="relative shrink-0">
              <button
                ref={moreButtonRef}
                type="button"
                aria-expanded={isMoreOpen}
                aria-controls="header-tools"
                onClick={() => setIsMoreOpen(!isMoreOpen)}
                className="header-util-btn flex md:hidden min-h-11 items-center gap-1.5 px-3 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <MoreHorizontal aria-hidden="true" className="size-4" />
                Diğer
                {hasUnseenNews && <span className="size-2 rounded-full bg-emerald-500" aria-label="Okunmamış yenilikler" />}
              </button>
              <div
                id="header-tools"
                className={`${isMoreOpen ? 'flex' : 'hidden'} absolute right-0 top-full z-10 mt-1 w-64 max-w-[calc(100vw-2rem)] flex-col gap-2 rounded-lg border p-2 shadow-lg md:static md:mt-0 md:flex md:w-auto md:max-w-none md:flex-row md:items-center md:border-0 md:p-0 md:shadow-none`}
                style={{ backgroundColor: 'var(--bg-header)', borderColor: 'var(--header-border)' }}
              >
                <div
                  role="group"
                  aria-label="Tema seçimi"
                  title="Site temasını değiştir"
                  className="flex items-center gap-1 px-1.5 py-1 rounded border"
                  style={{
                    backgroundColor: 'var(--header-pill-bg)',
                    borderColor: 'var(--header-border)'
                  }}
                >
                  <span
                    className="flex items-center gap-1 text-[10px] font-bold pr-1 border-r"
                    style={{
                      color: 'var(--header-muted)',
                      borderColor: 'var(--header-border)'
                    }}
                  >
                    <Palette className="w-3 h-3" />
                    <span>Tema</span>
                  </span>
                  {THEMES.map((t) => {
                    const selected = t.id === activeTheme;
                    const shortLabel =
                      t.id === 'nordic-yellow'
                        ? 'Nordic'
                        : t.id === 'campuskit'
                          ? 'Campus'
                          : 'Klasik';
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleThemeSwitch(t.id)}
                        title={`${t.name} temasına geç`}
                        aria-label={`${t.name} teması`}
                        aria-pressed={selected}
                        className={`h-9 md:h-5 px-1.5 rounded flex items-center gap-1 text-[10px] font-bold transition-all cursor-pointer ${
                          selected
                            ? 'ring-2 ring-amber-400 shadow-2xs'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{
                          backgroundColor: t.swatches[0],
                          color: '#FFFFFF'
                        }}
                      >
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: t.swatches[1] }}
                        />
                        <span className="md:hidden lg:inline">{shortLabel}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={(event) => {
                    openHeaderDialog(event.currentTarget);
                    setIsDeviceSyncOpen(true);
                  }}
                  className="header-util-btn px-2.5 sm:px-3 py-1.5 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  title="Bilgisayar ve telefon arasında programı eşle"
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Cihaz Eşle</span>
                </button>

                <button
                  type="button"
                  id="header-news-button"
                  onClick={handleOpenWhatsNew}
                  className="header-cta-btn relative px-2.5 sm:px-3 py-1.5 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                  title="Siteye eklenen yeni özellikleri gör"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Yenilikler</span>
                  {hasUnseenNews && (
                    <span className="w-2 h-2 rounded-full bg-emerald-500 motion-safe:animate-pulse" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Satır 2: Modül sekmeleri */}
        <nav
          aria-label="Ana Modüller"
          className="border-b transition-colors"
          style={{
            backgroundColor: 'var(--bg-subnav)',
            borderColor: 'var(--header-border)'
          }}
        >
          <div
            ref={moduleRailRef}
            className="module-nav-rail mx-auto flex min-h-11 max-w-[1400px] items-center gap-1 px-3 md:flex-wrap md:gap-2 md:px-5"
          >
            {MODULE_LINKS.map(({ href, label, icon: Icon, isNew }) => {
              const isActive = href === modulePath;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => handleTabNavClick(href)}
                  aria-current={isActive ? 'page' : undefined}
                  className={'subnav-tab flex h-11 min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap px-3 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 md:min-h-0 ' + (isActive ? 'subnav-tab-active' : '')}
                >
                  <Icon aria-hidden="true" className="size-3.5" />
                  <span>{label}</span>
                  {isNew && (
                    <span className="nav-new-badge hidden text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded leading-none md:inline">Yeni</span>
                  )}
                </Link>
              );
            })}
          </div>
        </nav>
      </header>

      <WhatsNewModal isOpen={isWhatsNewOpen} onClose={() => { setIsWhatsNewOpen(false); restoreDialogFocus(); }} />
      <DeviceSyncModal isOpen={isDeviceSyncOpen} onClose={() => { setIsDeviceSyncOpen(false); restoreDialogFocus(); }} />
    </>
  );
}

