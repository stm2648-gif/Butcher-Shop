import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Beef,
  Box,
  Globe,
  Pause,
  Play,
  Search,
  ShoppingCart,
  Store,
  X,
} from 'lucide-react';
import { i18n, LANGUAGE_OPTIONS } from './data/i18n';
import { getHeroSlides, RAW_MEAT_DATABASE } from './data/meatCatalog';
import type {
  CartItem,
  CheckoutMode,
  CutType3D,
  LanguageCode,
  MainView,
  MeatProduct,
  ThemeMode,
} from './types/butcher';
import { ThemeParticlesCanvas } from './components/ThemeParticlesCanvas';
import { MeatCardImage } from './components/MeatCardImage';
import { MeatViewer3D } from './components/MeatViewer3D';
import { MeatGuideSection } from './components/MeatGuideSection';
import { LocationSection } from './components/LocationSection';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';

type PurposeFilter = 'all' | 'grill' | 'soup' | 'bbq';

export default function App() {
  const [lang, setLang] = useState<LanguageCode>('ko');
  const [theme, setTheme] = useState<ThemeMode>('default');
  const [mainView, setMainView] = useState<MainView>('home');
  const [purposeFilter, setPurposeFilter] = useState<PurposeFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [checkoutMode, setCheckoutMode] = useState<CheckoutMode>('pickup');
  const [presetCutNote, setPresetCutNote] = useState('');

  const [slideIdx, setSlideIdx] = useState(0);
  const [isSliderPlaying, setIsSliderPlaying] = useState(true);
  const [requested3DCut, setRequested3DCut] = useState<{ cut: CutType3D; nonce: number } | null>(
    null
  );

  const showcaseRef = useRef<HTMLElement | null>(null);

  const dict = i18n[lang] || i18n.ko;
  const heroSlides = useMemo(() => getHeroSlides(theme), [theme]);
  const currentSlide = heroSlides[slideIdx] ?? heroSlides[0];

  useEffect(() => {
    document.body.setAttribute('data-theme', theme);
    document.documentElement.lang = lang;
  }, [theme, lang]);

  useEffect(() => {
    if (!isSliderPlaying) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 5500);
    return () => clearInterval(timer);
  }, [isSliderPlaying, heroSlides.length]);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return RAW_MEAT_DATABASE.filter((item) => {
      const matchesView = mainView === 'home' || item.cat === mainView;
      const localizedName = (item.name[lang] || item.name.ko).toLowerCase();
      const localizedOrigin = (item.origin[lang] || item.origin.ko).toLowerCase();
      const searchTarget = `${localizedName} ${localizedOrigin} ${item.tag.toLowerCase()}`;
      const matchesSearch = !query || searchTarget.includes(query);

      const koMeta = `${item.name.ko} ${item.origin.ko} ${item.tag}`;
      let matchesPurpose = true;
      if (purposeFilter === 'grill') {
        matchesPurpose = /구이|스테이크|마블링|부드러움|등심|채끝|안심|갈비살|부채살/.test(koMeta);
      } else if (purposeFilter === 'soup') {
        matchesPurpose = /국물|수육|국거리|양지|우둔|육회|등갈비/.test(koMeta);
      } else if (purposeFilter === 'bbq') {
        matchesPurpose = /통블록|바베큐|덩어리|통삼겹|통등갈비/.test(koMeta);
      }

      return matchesView && matchesSearch && matchesPurpose;
    });
  }, [mainView, purposeFilter, searchTerm, lang]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpen3DCut = (cut: CutType3D) => {
    setRequested3DCut({ cut, nonce: Date.now() });
    scrollToSection('viewer3d');
  };

  const handleSwitchMainView = (view: MainView, scrollToGrid = true) => {
    setMainView(view);
    setPurposeFilter('all');
    setSearchTerm('');
    if (scrollToGrid) {
      showcaseRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAddToCart = (product: MeatProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) => (i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...product, qty: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleDirectReserve = (product: MeatProduct) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) return prev;
      return [...prev, { ...product, qty: 1 }];
    });
    setPresetCutNote('');
    setCheckoutMode('pickup');
    setIsCheckoutOpen(true);
  };

  const handleChangeQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.id === id ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleOpenCheckout = (mode: CheckoutMode, cutNote = '') => {
    setCart((prev) => {
      if (prev.length === 0) {
        return [{ ...RAW_MEAT_DATABASE[0], qty: 1 }];
      }
      return prev;
    });
    setPresetCutNote(cutNote);
    setCheckoutMode(mode);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleReserveFrom3D = (cut: CutType3D, thicknessCm: number) => {
    const targetProduct =
      cut === 'belly'
        ? RAW_MEAT_DATABASE[8]
        : cut === 'tbone'
          ? RAW_MEAT_DATABASE[1]
          : RAW_MEAT_DATABASE[0];

    setCart((prev) => {
      const existing = prev.find((i) => i.id === targetProduct.id);
      if (existing) return prev;
      return [...prev, { ...targetProduct, qty: 1 }];
    });

    const cutLabel =
      cut === 'ribeye'
        ? '꽃등심'
        : cut === 'tbone'
          ? '티본(채끝·안심)'
          : cut === 'cow'
            ? '한우 암소 부위 모둠'
            : '통삼겹살';
    setPresetCutNote(`${cutLabel} ${thicknessCm.toFixed(1)}cm 맞춤 세절 요청`);
    setCheckoutMode('pickup');
    setIsCheckoutOpen(true);
  };

  const heroImage =
    currentSlide.visualCode === 'pork'
      ? RAW_MEAT_DATABASE[8].image
      : currentSlide.visualCode === 'marbling'
        ? RAW_MEAT_DATABASE[3].image
        : RAW_MEAT_DATABASE[0].image;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--page-bg)] text-[var(--page-fg)] transition-colors duration-200">
      {/* Seasonal Theme Particles */}
      <ThemeParticlesCanvas theme={theme} />

      {/* Slim Non-Sticky Store Utility Strip */}
      <aside className="bg-[#141210] text-stone-300 text-xs py-2 px-4 sm:px-6 lg:px-8 border-b border-stone-800 relative z-30">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-amber-300 font-semibold">{dict.badge_cow_only}</span>
            <span className="text-stone-600" aria-hidden="true">
              ·
            </span>
            <span className="text-stone-200">{dict.store_address}</span>
            <span className="hidden md:inline text-stone-600" aria-hidden="true">
              ·
            </span>
            <span className="hidden sm:inline text-stone-300 tabular-nums">
              031-357-0659 / 031-357-0561
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* 7-Language Selector */}
            <label className="flex items-center bg-stone-900 border border-stone-700/80 rounded-lg px-2 py-1 gap-1.5 cursor-pointer">
              <Globe className="w-3.5 h-3.5 text-stone-400 shrink-0" />
              <select
                aria-label="Language"
                value={lang}
                onChange={(e) => setLang(e.target.value as LanguageCode)}
                className="bg-transparent text-stone-100 font-medium text-xs outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code} className="bg-stone-900 text-white">
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {/* 3-Theme Segmented Switch */}
            <div
              role="group"
              aria-label="테마 선택"
              className="flex items-center gap-0.5 bg-stone-900 p-0.5 rounded-lg border border-stone-700/80"
            >
              <button
                type="button"
                onClick={() => setTheme('default')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  theme === 'default'
                    ? 'bg-[#8c1d24] text-white'
                    : 'text-stone-400 hover:text-stone-100'
                }`}
              >
                {dict.theme_butcher}
              </button>
              <button
                type="button"
                onClick={() => setTheme('halloween')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  theme === 'halloween'
                    ? 'bg-orange-600 text-white'
                    : 'text-stone-400 hover:text-stone-100'
                }`}
              >
                {dict.theme_halloween}
              </button>
              <button
                type="button"
                onClick={() => setTheme('christmas')}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  theme === 'christmas'
                    ? 'bg-green-800 text-white'
                    : 'text-stone-400 hover:text-stone-100'
                }`}
              >
                {dict.theme_christmas}
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Halloween Drip Accent */}
      <div className="blood-drip-bar" aria-hidden="true" />

      {/* Strict 3-Zone Sticky Navigation Header (1 Row, <=15% Mobile Cap) */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md transition-colors"
        style={{
          backgroundColor:
            theme === 'halloween' ? 'rgba(12, 10, 9, 0.94)' : 'rgba(250, 249, 246, 0.94)',
          borderColor: 'var(--card-border)',
          color: 'var(--page-fg)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single Text Wordmark */}
          <button
            type="button"
            onClick={() => handleSwitchMainView('home', false)}
            className="font-serif-kr text-xl sm:text-2xl font-black tracking-tight whitespace-nowrap shrink-0 cursor-pointer spooky-font"
          >
            동문정육점
          </button>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-7 text-sm font-semibold text-[var(--muted-fg)]"
          >
            <button
              type="button"
              onClick={() => handleSwitchMainView('home')}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[var(--page-fg)] hover:underline underline-offset-8 decoration-2 decoration-[var(--primary)] ${
                mainView === 'home' ? 'text-[var(--page-fg)]' : ''
              }`}
            >
              {dict.nav_all}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMainView('beef')}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[var(--page-fg)] hover:underline underline-offset-8 decoration-2 decoration-[var(--primary)] ${
                mainView === 'beef' ? 'text-[var(--page-fg)]' : ''
              }`}
            >
              {dict.nav_beef}
            </button>
            <button
              type="button"
              onClick={() => handleSwitchMainView('pork')}
              className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[var(--page-fg)] hover:underline underline-offset-8 decoration-2 decoration-[var(--primary)] ${
                mainView === 'pork' ? 'text-[var(--page-fg)]' : ''
              }`}
            >
              {dict.nav_pork}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('viewer3d')}
              className="py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[var(--page-fg)] hover:underline underline-offset-8 decoration-2 decoration-[var(--primary)]"
            >
              {dict.nav_3d}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('location')}
              className="py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[var(--page-fg)] hover:underline underline-offset-8 decoration-2 decoration-[var(--primary)]"
            >
              {dict.nav_location}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl font-semibold text-xs sm:text-sm text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>{dict.btn_cart}</span>
              <span className="tabular-nums opacity-90">({totalCartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Editorial Asymmetric Hero Split */}
      <section className="border-b border-[var(--card-border)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            {/* Hero Editorial Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <p className="text-xs sm:text-sm font-semibold text-[var(--primary)]">
                  {currentSlide.badge}
                </p>

                <h1
                  className="font-serif-kr font-black tracking-tight leading-[1.18] spooky-font text-balance"
                  style={{ fontSize: 'clamp(2.125rem, 4vw, 3.35rem)' }}
                >
                  {currentSlide.headlineLine1}
                  <br />
                  <span className="text-[var(--primary)]">{currentSlide.headlineAccent}</span>
                </h1>

                <p className="text-sm sm:text-base text-[var(--muted-fg)] max-w-xl leading-relaxed">
                  {currentSlide.desc}
                </p>

                {/* Primary Focal CTA + Quiet Secondary Routes */}
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout('pickup')}
                    className="px-6 py-3 rounded-xl font-semibold text-sm text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <span>{dict.btn_pickup}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSwitchMainView('beef')}
                    className="px-5 py-3 rounded-xl font-semibold text-sm border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--primary)] transition-colors inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Beef className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>{dict.tab_beef}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection('viewer3d')}
                    className="px-4 py-3 rounded-xl font-semibold text-sm text-[var(--muted-fg)] hover:text-[var(--page-fg)] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Box className="w-4 h-4 text-[var(--primary)] shrink-0" />
                    <span>{dict.icon_3d}</span>
                  </button>
                </div>
              </div>

              {/* Minimal Slide Progress & Controls */}
              <div className="flex items-center gap-4 pt-6 border-t border-[var(--card-border)]">
                <button
                  type="button"
                  onClick={() => setIsSliderPlaying((prev) => !prev)}
                  aria-label={isSliderPlaying ? '슬라이드 일시정지' : '슬라이드 재생'}
                  className="w-8 h-8 rounded-lg border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--primary)] flex items-center justify-center cursor-pointer transition-colors shrink-0"
                >
                  {isSliderPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Play className="w-3.5 h-3.5" />
                  )}
                </button>
                <div className="flex items-center gap-2 flex-1 max-w-xs">
                  {heroSlides.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      aria-label={`슬라이드 ${idx + 1}`}
                      onClick={() => setSlideIdx(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === slideIdx
                          ? 'flex-[2] bg-[var(--primary)]'
                          : 'flex-1 bg-[var(--card-border)] hover:bg-[var(--muted-fg)]'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-medium text-[var(--muted-fg)] tabular-nums shrink-0">
                  0{slideIdx + 1} / 0{heroSlides.length}
                </span>
              </div>
            </div>

            {/* Hero Full-Bleed Studio Raw Meat Frame */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] aspect-[4/3] lg:aspect-auto rounded-2xl overflow-hidden border border-[var(--card-border)] bg-[#141210]">
                <MeatCardImage src={heroImage} alt={currentSlide.visualTitle} />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent"
                />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-amber-300">
                      {dict.store_rep} · 031-357-0659
                    </p>
                    <h2 className="font-serif-kr text-xl sm:text-2xl font-bold mt-1">
                      {currentSlide.visualTitle}
                    </h2>
                    <p className="text-xs text-stone-200 mt-1 max-w-md leading-relaxed">
                      {dict.banner_delivery_hint}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenCheckout('delivery')}
                    className="self-start sm:self-end px-4 py-2 rounded-lg text-xs font-semibold bg-white/15 hover:bg-white/25 border border-white/25 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {dict.btn_delivery}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Butcher Standards Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pt-10 mt-10 border-t border-[var(--card-border)]">
            <div>
              <p className="text-xs font-semibold text-[var(--primary)]">01 · 암소 선별 기준</p>
              <p className="text-sm sm:text-base font-bold mt-1">100% 한우 암소만 취급</p>
              <p className="text-xs text-[var(--muted-fg)] mt-1">
                거세우·수입육 없이 1++ No.8~9 암소만 엄선
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--primary)]">02 · 당일 발골 원칙</p>
              <p className="text-sm sm:text-base font-bold mt-1">냉동육 · 조리육 0%</p>
              <p className="text-xs text-[var(--muted-fg)] mt-1">
                매일 아침 당일 도축한 신선 생원육만 진열
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--primary)]">03 · 1:1 두께 세절</p>
              <p className="text-sm sm:text-base font-bold mt-1">3D 뷰어 기반 맞춤 손질</p>
              <p className="text-xs text-[var(--muted-fg)] mt-1">
                1.0cm 로스부터 5.0cm 통바베큐까지 현장 세절
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-[var(--primary)]">04 · 당일 출고 보장</p>
              <p className="text-sm sm:text-base font-bold mt-1">방문 픽업 · 우체국 보냉</p>
              <p className="text-xs text-[var(--muted-fg)] mt-1">
                사강시장 본점 즉시 수령 및 오후 2시 이전 당일 발송
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Curated Raw Meat Collection */}
      <main
        id="catalog"
        ref={showcaseRef}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 w-full flex-1"
      >
        {/* Collection Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--card-border)]">
          <div>
            <p className="text-xs font-semibold text-[var(--primary)]">
              {dict.banner_header_badge}
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-black mt-1.5 spooky-font text-balance">
              {dict.banner_header_title}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--muted-fg)] mt-1.5">
              {dict.banner_header_desc}
            </p>
          </div>
          <p className="text-sm font-semibold text-[var(--muted-fg)] tabular-nums shrink-0">
            <span className="text-xl font-bold text-[var(--primary)] mr-1">
              {filteredProducts.length}
            </span>
            {dict.label_total_products}
          </p>
        </div>

        {/* Single Clean Filter & Search Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 py-6">
          <div className="flex flex-wrap items-center gap-3">
            {/* Category Segmented Tabs */}
            <div
              role="tablist"
              aria-label="축종 카테고리"
              className="inline-flex items-center p-1 rounded-xl bg-[var(--sub-bg)] border border-[var(--card-border)]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mainView === 'home'}
                onClick={() => handleSwitchMainView('home', false)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mainView === 'home'
                    ? 'bg-[var(--card-bg)] text-[var(--page-fg)] shadow-sm'
                    : 'text-[var(--muted-fg)] hover:text-[var(--page-fg)]'
                }`}
              >
                {dict.tab_home}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mainView === 'beef'}
                onClick={() => handleSwitchMainView('beef', false)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mainView === 'beef'
                    ? 'bg-[var(--card-bg)] text-[var(--primary)] shadow-sm'
                    : 'text-[var(--muted-fg)] hover:text-[var(--page-fg)]'
                }`}
              >
                {dict.tab_beef}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mainView === 'pork'}
                onClick={() => handleSwitchMainView('pork', false)}
                className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  mainView === 'pork'
                    ? 'bg-[var(--card-bg)] text-[var(--primary)] shadow-sm'
                    : 'text-[var(--muted-fg)] hover:text-[var(--page-fg)]'
                }`}
              >
                {dict.tab_pork}
              </button>
            </div>

            {/* Functional Cooking-Purpose Filter Tabs */}
            <div
              role="group"
              aria-label="조리 용도 필터"
              className="inline-flex items-center p-1 rounded-xl bg-[var(--sub-bg)] border border-[var(--card-border)]"
            >
              {(
                [
                  { id: 'all', label: '전체 용도' },
                  { id: 'grill', label: dict.icon_steak },
                  { id: 'soup', label: dict.icon_stew },
                  { id: 'bbq', label: dict.icon_bbq },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPurposeFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    purposeFilter === tab.id
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--muted-fg)] hover:text-[var(--page-fg)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-80 shrink-0">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-fg)]" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={dict.search_placeholder}
              aria-label={dict.search_placeholder}
              className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] focus:border-[var(--primary)] pl-10 pr-9 py-2.5 rounded-xl text-xs sm:text-sm font-medium outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                aria-label="검색어 지우기"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--muted-fg)] hover:text-[var(--page-fg)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Product Grid (3-Column Desktop Showcase with 4:3 Imagery) */}
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center rounded-2xl border border-dashed border-[var(--card-border)] bg-[var(--sub-bg)]">
            <Beef className="w-9 h-9 mx-auto text-[var(--muted-fg)] mb-3" />
            <p className="text-sm sm:text-base font-semibold text-[var(--muted-fg)]">
              {dict.search_empty}
            </p>
            <button
              type="button"
              onClick={() => {
                setMainView('home');
                setPurposeFilter('all');
                setSearchTerm('');
              }}
              className="mt-4 px-4 py-2 rounded-lg text-xs font-semibold border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-[var(--primary)] cursor-pointer"
            >
              전체 품목 다시 보기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 pt-2">
            {filteredProducts.map((item) => {
              const title = item.name[lang] || item.name.ko;
              const origin = item.origin[lang] || item.origin.ko;
              const cut3dTarget: CutType3D =
                item.id === 1
                  ? 'ribeye'
                  : item.id === 2
                    ? 'tbone'
                    : item.cat === 'beef'
                      ? 'cow'
                      : 'belly';
              const show3DAction = item.cat === 'beef' || item.id === 9 || item.id === 10;

              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-[var(--card-border)] bg-[var(--card-bg)] overflow-hidden hover:-translate-y-0.5 hover:shadow-md transition-all duration-200 flex flex-col group"
                >
                  {/* 4:3 Studio Raw Meat Photography */}
                  <div className="aspect-[4/3] overflow-hidden bg-[#141210] border-b border-[var(--card-border)]">
                    <MeatCardImage
                      src={item.image}
                      alt={title}
                      className="group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </div>

                  {/* Unboxed Metadata + Clean Title + Price Baseline */}
                  <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between">
                    <div>
                      <p className="text-xs text-[var(--muted-fg)] font-medium truncate">
                        <span className="text-[var(--primary)] font-semibold">{origin}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{item.tag}</span>
                      </p>

                      <h3 className="text-base font-bold leading-snug mt-1.5 min-h-[2.75rem]">
                        {title}
                      </h3>

                      <p className="text-xs text-[var(--muted-fg)] mt-1 tabular-nums">
                        {item.rate}
                      </p>
                    </div>

                    <div className="pt-4 mt-4 border-t border-[var(--card-border)]">
                      <div className="flex items-baseline justify-between mb-4">
                        <span className="text-xl font-bold tabular-nums">
                          {item.price.toLocaleString()}원
                        </span>
                        <span className="text-xs font-medium text-[var(--muted-fg)]">
                          {item.weight}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleAddToCart(item)}
                          className="py-2.5 px-3 rounded-xl font-semibold text-xs border border-[var(--card-border)] bg-[var(--sub-bg)] hover:border-[var(--primary)] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {dict.btn_card_cart}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDirectReserve(item)}
                          className="py-2.5 px-3 rounded-xl font-semibold text-xs text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] transition-colors cursor-pointer whitespace-nowrap"
                        >
                          {dict.btn_card_reserve}
                        </button>
                      </div>

                      {show3DAction && (
                        <button
                          type="button"
                          onClick={() => handleOpen3DCut(cut3dTarget)}
                          className="mt-2.5 w-full py-2 px-3 rounded-xl text-xs font-medium text-[var(--muted-fg)] hover:text-[var(--page-fg)] border border-transparent hover:border-[var(--card-border)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                        >
                          <Box className="w-3.5 h-3.5 text-[var(--primary)] shrink-0" />
                          <span>
                            {item.id === 1 || item.id === 2 || item.cat === 'pork'
                              ? '3D 입체 단면 보기'
                              : '3D 한우 부위 모형 보기'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* High-Precision 3D Raw Meat Studio */}
      <MeatViewer3D
        dict={dict}
        requestedCut={requested3DCut}
        onReserveThickness={handleReserveFrom3D}
      />

      {/* Editorial Cut & Cooking Guide */}
      <MeatGuideSection dict={dict} />

      {/* Store Location & Embedded Map */}
      <LocationSection
        dict={dict}
        theme={theme}
        onOpenPickup={() => handleOpenCheckout('pickup')}
      />

      {/* Quiet Editorial Footer */}
      <footer className="bg-[#141210] text-stone-400 py-12 border-t border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1.5">
            <h3 className="font-serif-kr text-white font-black text-lg">{dict.footer_title}</h3>
            <p className="text-xs text-stone-300">
              {dict.store_address} · {dict.label_rep_title}: {dict.rep_name}
            </p>
            <p className="text-xs text-stone-500 tabular-nums">
              전화: 031-357-0659 / 031-357-0561 · 사업자등록번호: 124-91-88492
            </p>
          </div>

          <div className="flex flex-col md:items-end gap-2">
            <div className="flex items-center gap-5 text-xs text-stone-300">
              <button
                type="button"
                onClick={() => handleSwitchMainView('home')}
                className="hover:text-white cursor-pointer whitespace-nowrap"
              >
                {dict.nav_all}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('viewer3d')}
                className="hover:text-white cursor-pointer whitespace-nowrap"
              >
                {dict.nav_3d}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('explorer')}
                className="hover:text-white cursor-pointer whitespace-nowrap"
              >
                {dict.nav_guide}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('location')}
                className="hover:text-white cursor-pointer whitespace-nowrap"
              >
                {dict.nav_location}
              </button>
            </div>
            <p className="text-xs text-stone-500">{dict.footer_copy}</p>
          </div>
        </div>
      </footer>

      {/* Cart Slide-Over Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        lang={lang}
        dict={dict}
        onChangeQty={handleChangeQty}
        onProceedToOrder={() => handleOpenCheckout(checkoutMode)}
      />

      {/* Pickup & Delivery Reservation Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        mode={checkoutMode}
        onChangeMode={setCheckoutMode}
        cart={cart}
        lang={lang}
        dict={dict}
        presetCutNote={presetCutNote}
        onOrderComplete={() => setCart([])}
      />
    </div>
  );
}
