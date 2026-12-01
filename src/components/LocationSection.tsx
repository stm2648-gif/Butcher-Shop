import { CalendarCheck, ExternalLink, MapPin } from 'lucide-react';
import type { TranslationDict } from '../data/i18n';
import type { ThemeMode } from '../types/butcher';

interface LocationSectionProps {
  dict: TranslationDict;
  theme: ThemeMode;
  onOpenPickup: () => void;
}

export function LocationSection({ dict, theme, onOpenPickup }: LocationSectionProps) {
  const isDarkTheme = theme === 'halloween';

  return (
    <section
      id="location"
      className="py-16 sm:py-24 border-t transition-colors"
      style={{
        backgroundColor: 'var(--sub-bg)',
        borderColor: 'var(--card-border)',
        color: 'var(--page-fg)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[var(--card-border)]">
          <div>
            <p className="text-xs font-semibold text-[var(--primary)]">{dict.badge_location}</p>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-black mt-2 spooky-font text-balance">
              {dict.title_store_location}
            </h2>
          </div>
          <p className="text-sm font-medium text-[var(--muted-fg)]">{dict.store_address}</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-10 items-stretch">
          {/* Store Metadata & Direct Actions */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <dl className="divide-y divide-[var(--card-border)] border-y border-[var(--card-border)]">
              <div className="py-4">
                <dt className="text-xs font-medium text-[var(--muted-fg)]">
                  {dict.label_store_address}
                </dt>
                <dd className="text-base font-bold mt-1">{dict.store_address}</dd>
                <dd className="text-xs text-[var(--muted-fg)] mt-1">
                  사강시장 공영주차장 도보 1분 · 본점 정위치
                </dd>
              </div>

              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-[var(--muted-fg)] shrink-0">
                  {dict.label_business_hours}
                </dt>
                <dd className="text-sm font-semibold tabular-nums text-right">{dict.hours_val}</dd>
              </div>

              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-[var(--muted-fg)] shrink-0">
                  {dict.label_phone}
                </dt>
                <dd className="text-sm sm:text-base font-bold tabular-nums text-[var(--primary)] text-right">
                  031-357-0659 / 031-357-0561
                </dd>
              </div>

              <div className="py-4 flex items-baseline justify-between gap-4">
                <dt className="text-xs font-medium text-[var(--muted-fg)] shrink-0">
                  {dict.label_rep_title}
                </dt>
                <dd className="text-sm font-semibold text-right">{dict.rep_name}</dd>
              </div>
            </dl>

            <div className="space-y-3">
              <button
                type="button"
                onClick={onOpenPickup}
                className="w-full py-3.5 px-5 rounded-xl font-semibold text-sm text-white bg-[var(--primary)] hover:bg-[var(--primary-hover)] transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <CalendarCheck className="w-4 h-4 shrink-0" />
                <span>{dict.btn_pickup_reserve_bottom}</span>
              </button>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href="https://map.naver.com/v5/search/%EA%B2%BD%EA%B8%B0%EB%8F%84%20%ED%99%94%EC%84%B1%EC%8B%9C%20%EC%86%A1%EC%82%B0%EB%A9%B4%20%EC%82%AC%EA%B0%95%EB%A6%AC%20631-13"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl text-xs font-semibold border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-emerald-700/60 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>네이버 지도</span>
                </a>
                <a
                  href="https://map.kakao.com/link/search/%EA%B2%BD%EA%B8%B0%EB%8F%84%20%ED%99%94%EC%84%B1%EC%8B%9C%20%EC%86%A1%EC%82%B0%EB%A9%B4%20%EC%82%AC%EA%B0%95%EB%A6%AC%20631-13"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-2.5 px-4 rounded-xl text-xs font-semibold border border-[var(--card-border)] bg-[var(--card-bg)] hover:border-amber-600/60 transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>카카오맵</span>
                </a>
              </div>
            </div>
          </div>

          {/* Embedded Storefront Map */}
          <div
            className={`lg:col-span-7 rounded-2xl overflow-hidden min-h-[380px] h-full border relative ${
              isDarkTheme ? 'border-stone-800 bg-stone-900' : 'border-[var(--card-border)] bg-stone-200'
            }`}
          >
            <iframe
              title="사강시장 동문정육점 위치 지도"
              width="100%"
              height="100%"
              className="border-0 min-h-[380px]"
              loading="lazy"
              allowFullScreen
              src="https://www.openstreetmap.org/export/embed.html?bbox=126.7314,37.2105,126.7434,37.2185&layer=mapnik&marker=37.2143,126.7374"
            />
            <div className="absolute bottom-3 left-3 bg-stone-950/90 text-stone-100 px-3.5 py-2 rounded-xl text-xs font-medium border border-stone-700/80 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>사강시장 동문정육점 · 사강리 631-13</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
