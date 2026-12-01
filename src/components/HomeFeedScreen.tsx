import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Heart,
  MapPin,
  Megaphone,
  MessageSquare,
  PackageOpen,
  Search,
  User,
  X,
} from 'lucide-react';
import { ListingRecord } from '../lib/supabase';
import {
  CAMPUS_ZONES,
  CATEGORIES,
  INITIAL_RICH_META,
  formatKrw,
  formatRelativeTime,
} from '../data/campusData';

interface HomeFeedScreenProps {
  listings: ListingRecord[];
  isLoading: boolean;
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onSelectListing: (listing: ListingRecord) => void;
  onOpenProfile: () => void;
  onOpenEnroll: () => void;
  activeCategory: string;
  onChangeCategory: (category: string) => void;
}

export const HomeFeedScreen: React.FC<HomeFeedScreenProps> = ({
  listings,
  isLoading,
  likedIds,
  onToggleLike,
  onSelectListing,
  onOpenProfile,
  onOpenEnroll,
  activeCategory,
  onChangeCategory,
}) => {
  const [selectedZone, setSelectedZone] = useState<string>('전체 구역');
  const [showZoneMenu, setShowZoneMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAlerts, setShowAlerts] = useState(false);

  const filteredListings = useMemo(() => {
    return listings.filter((item) => {
      const matchCat =
        activeCategory === '전체' || item.category === activeCategory;
      const matchZone =
        selectedZone === '전체 구역' || item.campus_zone === selectedZone;
      const q = searchQuery.trim().toLowerCase();
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.seller_name.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q);
      return matchCat && matchZone && matchQuery;
    });
  }, [listings, activeCategory, selectedZone, searchQuery]);

  const latestNoticeText = useMemo(() => {
    if (listings.length > 0 && listings[0].created_at) {
      const top = listings[0];
      return `실시간: ${top.seller_name} 학우님이 ${top.campus_zone}에 '${top.title}' 등록!`;
    }
    return '실시간: 항공정비과 학우님이 7호관 앞에서 공구세트 거래를 완료했어요!';
  }, [listings]);

  return (
    <div className="pb-24 lg:pb-10">
      {/* Mobile Header (desktop uses top bar in App) */}
      <header className="sticky top-0 z-30 bg-[#F5F6FA]/95 backdrop-blur-md border-b border-slate-200/70 lg:hidden">
        <div className="flex items-center justify-between px-4 h-14">
          <h1 className="text-lg font-extrabold tracking-tight text-slate-900 truncate">
            Home Marketplace Feed
          </h1>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowAlerts((v) => !v)}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-slate-200/60 text-slate-700 transition-colors relative"
              aria-label="실시간 알림"
            >
              <Bell className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={onOpenProfile}
              className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shadow-sm hover:bg-indigo-700 transition-colors"
              aria-label="내 정보"
            >
              <User className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Alerts dropdown */}
      {showAlerts && (
        <div className="max-w-6xl mx-auto px-4 pt-2">
          <div className="rounded-2xl bg-white border border-indigo-100 p-4 shadow-sm flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-bold text-[#4338CA]">캠퍼스 실시간 알림</div>
              <p className="text-xs text-slate-600">
                현재 인하공전 학우 {listings.length}개의 물품이 직거래 대기 중입니다.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAlerts(false)}
              className="p-1 text-slate-400 hover:text-slate-700"
              aria-label="알림 닫기"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-3 sm:pt-6 space-y-4">
        {/* Location Selector & Search Row */}
        <div className="flex items-center justify-between gap-3 relative">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowZoneMenu((v) => !v)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200/80 shadow-xs text-sm font-bold text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <MapPin className="w-4 h-4 text-[#4338CA] shrink-0" />
              <span>
                {selectedZone === '전체 구역'
                  ? '인하공전 캠퍼스 (미추홀구)'
                  : `인하공전 · ${selectedZone}`}
              </span>
              <ChevronDown className="w-4 h-4 text-slate-500" />
            </button>

            {showZoneMenu && (
              <div className="absolute left-0 mt-2 w-64 rounded-2xl bg-white border border-slate-200 shadow-xl py-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedZone('전체 구역');
                    setShowZoneMenu(false);
                  }}
                  className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors ${
                    selectedZone === '전체 구역'
                      ? 'bg-indigo-50 text-[#4338CA] font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  전체 구역 (인하공전 캠퍼스)
                </button>
                {CAMPUS_ZONES.map((zone) => (
                  <button
                    key={zone.id}
                    type="button"
                    onClick={() => {
                      setSelectedZone(zone.name);
                      setShowZoneMenu(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 text-sm transition-colors ${
                      selectedZone === zone.name
                        ? 'bg-indigo-50 text-[#4338CA] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>{zone.name}</div>
                    <div className="text-[11px] text-slate-400">{zone.subtitle}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 flex-1 justify-end">
            {showSearch ? (
              <div className="flex items-center w-full max-w-sm h-11 rounded-full bg-white border border-indigo-200 px-3.5 shadow-xs">
                <Search className="w-4 h-4 text-slate-400 mr-2 shrink-0" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="교재명, 학과, 거래 장소 검색..."
                  className="w-full text-sm bg-transparent text-slate-900 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setShowSearch(false);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700"
                  aria-label="검색 닫기"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowSearch(true)}
                className="min-h-[44px] min-w-[44px] rounded-full bg-white border border-slate-200/80 shadow-xs flex items-center justify-center text-slate-700 hover:bg-slate-50 transition-colors"
                aria-label="검색"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Live Notice Banner */}
        <div className="rounded-2xl bg-[#EAE8FF] px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#4338CA] text-white flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm font-medium text-[#3730A3] truncate">
            {latestNoticeText}
          </p>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onChangeCategory(cat)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#4338CA] text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200/80 hover:bg-slate-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="rounded-2xl bg-white p-3 space-y-3 animate-pulse border border-slate-100"
              >
                <div className="aspect-[4/3] rounded-xl bg-slate-200" />
                <div className="h-4 bg-slate-200 rounded w-4/5" />
                <div className="h-5 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : filteredListings.length === 0 ? (
          <div className="rounded-3xl bg-white border border-slate-200/80 p-10 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-[#4338CA] flex items-center justify-center mx-auto">
              <PackageOpen className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              조건에 맞는 캠퍼스 물품이 없어요
            </h3>
            <p className="text-xs text-slate-500">
              다른 카테고리를 선택하거나 첫 번째 판매자가 되어보세요!
            </p>
            <button
              type="button"
              onClick={onOpenEnroll}
              className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#FF5A36] text-white text-sm font-semibold hover:bg-[#F04B27] transition-colors"
            >
              내 물품 내놓기
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {filteredListings.map((item) => {
              const isLiked = likedIds.has(item.id);
              const meta = INITIAL_RICH_META[item.id];
              const likeCount = (meta?.likes ?? 1) + (isLiked ? 1 : 0);
              const chatCount = meta?.chats ?? 0;

              return (
                <article
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="group rounded-2xl bg-white border border-slate-200/70 overflow-hidden shadow-xs hover:shadow-md transition-all cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-indigo-50 via-slate-100 to-orange-50 flex flex-col items-center justify-center p-3 text-center">
                        <PackageOpen className="w-8 h-8 text-indigo-300 mb-1" />
                        <span className="text-[11px] font-medium text-slate-400 line-clamp-1">
                          {item.category}
                        </span>
                      </div>
                    )}

                    {/* Urgency Badge */}
                    {item.urgency_badge && (
                      <div
                        className={`absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1.5 shadow-xs ${
                          item.urgency_badge.includes('보는 중')
                            ? 'bg-slate-900/80 text-white backdrop-blur-xs'
                            : item.urgency_badge === '예약중'
                            ? 'bg-[#FFE5DD] text-[#D94826]'
                            : 'bg-white/95 text-[#4338CA]'
                        }`}
                      >
                        {item.urgency_badge.includes('보는 중') && (
                          <span className="w-2 h-2 rounded-full bg-[#FF5A36]" />
                        )}
                        <span>{item.urgency_badge}</span>
                      </div>
                    )}

                    {/* Like Button */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleLike(item.id);
                      }}
                      className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 shadow-sm flex items-center justify-center hover:scale-105 active:scale-95 transition-transform"
                      aria-label={isLiked ? '찜 취소' : '찜하기'}
                    >
                      <Heart
                        className={`w-4 h-4 ${
                          isLiked
                            ? 'fill-[#FF5A36] text-[#FF5A36]'
                            : 'text-slate-600'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="p-3 sm:p-3.5 flex-1 flex flex-col justify-between space-y-2">
                    <div className="space-y-1">
                      <h2 className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                        {item.title}
                      </h2>
                      <div className="text-base sm:text-lg font-extrabold text-slate-900 tabular-nums">
                        {formatKrw(item.price_krw)}
                      </div>
                    </div>

                    <div className="space-y-1.5 pt-1">
                      <div className="text-[11px] sm:text-xs text-slate-500 truncate">
                        {item.seller_name} · {item.campus_zone} ·{' '}
                        {formatRelativeTime(item.created_at)}
                      </div>
                      <div className="flex items-center gap-3 text-[11px] text-slate-400 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Heart className="w-3.5 h-3.5" />
                          {likeCount}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" />
                          {chatCount}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
