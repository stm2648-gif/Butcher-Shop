import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { BEEF_GUIDE_ITEMS, PORK_GUIDE_ITEMS } from '../data/meatCatalog';
import type { TranslationDict } from '../data/i18n';
import { MeatCardImage } from './MeatCardImage';

interface MeatGuideSectionProps {
  dict: TranslationDict;
}

export function MeatGuideSection({ dict }: MeatGuideSectionProps) {
  const [guideTab, setGuideTab] = useState<'beef' | 'pork'>('beef');
  const [selectedBeefId, setSelectedBeefId] = useState<string>('sirloin');
  const [selectedPorkId, setSelectedPorkId] = useState<string>('belly');

  const activeItems = guideTab === 'beef' ? BEEF_GUIDE_ITEMS : PORK_GUIDE_ITEMS;
  const activeId = guideTab === 'beef' ? selectedBeefId : selectedPorkId;
  const activeCut = activeItems.find((item) => item.id === activeId) ?? activeItems[0];

  const handleSelectCut = (id: string) => {
    if (guideTab === 'beef') setSelectedBeefId(id);
    else setSelectedPorkId(id);
  };

  return (
    <section
      id="explorer"
      className="py-16 sm:py-24 bg-[#141210] text-stone-100 border-t border-stone-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Header & Tab Switcher */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-stone-800">
          <div>
            <p className="text-xs font-medium tracking-wide text-stone-400">
              사강시장 본점 · 원육 부위별 손질 안내
            </p>
            <h2 className="font-serif-kr text-2xl sm:text-3xl font-black mt-2 spooky-font text-balance text-white">
              {dict.title_meat_guide}
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="부위별 도감 축종 선택"
            className="inline-flex items-center p-1 rounded-xl bg-stone-900 border border-stone-800 self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={guideTab === 'beef'}
              onClick={() => setGuideTab('beef')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                guideTab === 'beef'
                  ? 'bg-[var(--primary)] text-white'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {dict.tab_guide_beef}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={guideTab === 'pork'}
              onClick={() => setGuideTab('pork')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                guideTab === 'pork'
                  ? 'bg-amber-700 text-white'
                  : 'text-stone-300 hover:text-white'
              }`}
            >
              {dict.tab_guide_pork}
            </button>
          </div>
        </div>

        {/* Clean Unboxed Split Architecture (Zero Nested Cards) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-10 items-stretch">
          {/* Left: Cut Index List */}
          <div className="lg:col-span-4 flex flex-col justify-between divide-y divide-stone-800/80 border-y border-stone-800/80">
            {activeItems.map((item) => {
              const isActive = item.id === activeCut.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectCut(item.id)}
                  className={`w-full text-left py-5 px-3 transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                    isActive
                      ? 'text-white bg-stone-900/70'
                      : 'text-stone-400 hover:text-stone-100 hover:bg-stone-900/35'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="text-xs text-stone-500 block mb-1">{item.tag}</span>
                    <span className="text-sm sm:text-base font-semibold block truncate">
                      {item.label}
                    </span>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isActive ? 'text-amber-400 translate-x-0.5' : 'text-stone-600'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Center: 4:3 Studio Cut Photography */}
          <div className="lg:col-span-5">
            <div className="aspect-[4/3] w-full h-full rounded-2xl overflow-hidden border border-stone-800 bg-stone-900">
              <MeatCardImage src={activeCut.image} alt={activeCut.title} />
            </div>
          </div>

          {/* Right: Cut Editorial Details */}
          <div className="lg:col-span-3 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium text-amber-300">
                {guideTab === 'beef' ? '100% 암소 한우' : '1등급 암돼지 한돈'}
                <span className="mx-1.5 text-stone-600" aria-hidden="true">
                  ·
                </span>
                {activeCut.tag}
              </p>
              <h3 className="font-serif-kr text-2xl font-bold mt-2 mb-4 text-white text-balance">
                {activeCut.title}
              </h3>
              <p className="text-stone-300 text-sm leading-relaxed">{activeCut.desc}</p>
            </div>

            <div className="pt-5 mt-6 border-t border-stone-800">
              <span className="text-xs text-stone-500 block mb-1">추천 손질 및 조리</span>
              <p className="text-xs sm:text-sm text-stone-200 font-medium leading-relaxed">
                {activeCut.recommended}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
