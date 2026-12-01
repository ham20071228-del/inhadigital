import React from 'react';
import {
  BookOpen,
  Cpu,
  Home,
  Laptop,
  MapPin,
  Shirt,
  ChevronRight,
} from 'lucide-react';
import { ListingRecord } from '../lib/supabase';
import { CAMPUS_ZONES, CATEGORIES } from '../data/campusData';

interface CategoriesScreenProps {
  listings: ListingRecord[];
  onPickCategory: (category: string) => void;
}

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  '전공서적·족보': <BookOpen className="w-5 h-5" />,
  '실습기자재/노트북': <Cpu className="w-5 h-5" />,
  '원룸/자취': <Home className="w-5 h-5" />,
  '의류·패션': <Shirt className="w-5 h-5" />,
  '생활/전자기기': <Laptop className="w-5 h-5" />,
};

export const CategoriesScreen: React.FC<CategoriesScreenProps> = ({
  listings,
  onPickCategory,
}) => {
  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24 lg:pb-12">
      <header className="sticky top-0 z-30 bg-[#F5F6FA]/95 backdrop-blur-md border-b border-slate-200/70 lg:hidden">
        <div className="px-4 h-14 flex items-center">
          <h1 className="text-lg font-extrabold text-slate-900">카테고리</h1>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-6">
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-slate-700">캠퍼스 인기 카테고리</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CATEGORIES.filter((c) => c !== '전체').map((cat) => {
              const count = listings.filter((l) => l.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onPickCategory(cat)}
                  className="rounded-2xl bg-white p-4 border border-slate-200/70 shadow-xs hover:border-indigo-200 hover:bg-indigo-50/30 flex items-center justify-between gap-3 transition-all text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#EEF1FE] text-[#4338CA] flex items-center justify-center shrink-0">
                      {CATEGORY_ICONS[cat] || <BookOpen className="w-5 h-5" />}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">{cat}</div>
                      <div className="text-xs text-slate-500 tabular-nums">
                        등록된 물품 {count}건
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400" />
                </button>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-sm font-bold text-slate-700">
            인하공전 CCTV 안심 직거래 구역
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CAMPUS_ZONES.map((zone) => {
              const count = listings.filter(
                (l) => l.campus_zone === zone.name
              ).length;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onPickCategory('전체')}
                  className="rounded-2xl bg-white p-4 border border-slate-200/70 shadow-xs hover:border-indigo-200 flex items-center justify-between gap-3 text-left transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 text-[#4338CA] flex items-center justify-center font-bold text-sm shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {zone.number}. {zone.name}
                      </div>
                      <div className="text-xs text-slate-500">{zone.subtitle}</div>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#4338CA] tabular-nums shrink-0">
                    {count}건
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};
