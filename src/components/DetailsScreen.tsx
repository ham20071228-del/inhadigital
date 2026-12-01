import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MapPin,
  PackageOpen,
  Share2,
  ShieldCheck,
  User,
  Video,
} from 'lucide-react';
import { ListingRecord } from '../lib/supabase';
import {
  CAMPUS_ZONES,
  INITIAL_RICH_META,
  formatKrw,
  formatRelativeTime,
} from '../data/campusData';

interface DetailsScreenProps {
  listing: ListingRecord;
  isLiked: boolean;
  extraImages?: string[];
  customDescription?: string;
  onBack: () => void;
  onToggleLike: () => void;
  onReserveChat: (listing: ListingRecord, selectedZone: string) => void;
  onOpenProfile: () => void;
}

export const DetailsScreen: React.FC<DetailsScreenProps> = ({
  listing,
  isLiked,
  extraImages,
  customDescription,
  onBack,
  onToggleLike,
  onReserveChat,
  onOpenProfile,
}) => {
  const meta = INITIAL_RICH_META[listing.id];

  const gallery = useMemo(() => {
    const imgs: string[] = [];
    if (listing.image_url) imgs.push(listing.image_url);
    if (extraImages) {
      extraImages.forEach((src) => {
        if (src && !imgs.includes(src)) imgs.push(src);
      });
    }
    if (meta?.extraImages) {
      meta.extraImages.forEach((src) => {
        if (src && !imgs.includes(src)) imgs.push(src);
      });
    }
    return imgs;
  }, [listing.image_url, extraImages, meta]);

  const [slideIdx, setSlideIdx] = useState(0);
  const [selectedZoneName, setSelectedZoneName] = useState<string>(
    listing.campus_zone || CAMPUS_ZONES[0].name
  );
  const [shareCopied, setShareCopied] = useState(false);

  const selectedZoneObj =
    CAMPUS_ZONES.find((z) => z.name === selectedZoneName) || CAMPUS_ZONES[0];

  const originalPrice =
    meta?.originalPrice ?? Math.round((listing.price_krw * 1.85) / 1000) * 1000;
  const discountRate =
    originalPrice > listing.price_krw
      ? Math.round(((originalPrice - listing.price_krw) / originalPrice) * 100)
      : 0;

  const descriptionText =
    customDescription ||
    meta?.description ||
    `${listing.seller_name} 학우가 인하공전 캠퍼스(${listing.campus_zone}) 직거래로 등록한 '${listing.title}'입니다. 상태 깨끗하며 공강 시간에 학내 CCTV 안심구역에서 안전하게 거래 가능합니다.`;

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(
          `[인하공전 마켓] ${listing.title} - ${formatKrw(listing.price_krw)}`
        );
      }
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    } catch {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-28 lg:pb-12">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-800 transition-colors"
              aria-label="뒤로 가기"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-bold text-slate-900 truncate">
              상품 상세 및 안심 직거래
            </h1>
          </div>

          <button
            type="button"
            onClick={onOpenProfile}
            className="w-9 h-9 rounded-full bg-[#4338CA] text-white flex items-center justify-center shrink-0"
            aria-label="내 프로필"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6">
        <div className="lg:grid lg:grid-cols-12 lg:gap-6 items-start">
          {/* Left Column: Image Slider + Seller Card */}
          <div className="lg:col-span-6 space-y-4">
            <div className="relative rounded-3xl overflow-hidden bg-slate-100 aspect-[4/3] shadow-xs border border-slate-200/60">
              {gallery.length > 0 ? (
                <img
                  src={gallery[slideIdx] || gallery[0]}
                  alt={listing.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-indigo-50 via-slate-100 to-orange-50 flex flex-col items-center justify-center text-slate-400">
                  <PackageOpen className="w-12 h-12 text-indigo-300 mb-2" />
                  <span className="text-xs font-medium">{listing.category}</span>
                </div>
              )}

              {/* Floating Top Actions on Image */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={onBack}
                  className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm text-slate-800 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
                  aria-label="목록으로"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm text-slate-800 flex items-center justify-center shadow-sm hover:bg-white transition-colors"
                  aria-label="공유하기"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {shareCopied && (
                <div className="absolute top-14 right-3 px-3 py-1.5 rounded-xl bg-slate-900/90 text-white text-xs font-medium">
                  상품 링크가 복사되었습니다
                </div>
              )}

              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) =>
                        prev === 0 ? gallery.length - 1 : prev - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"
                    aria-label="이전 사진"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSlideIdx((prev) => (prev + 1) % gallery.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"
                    aria-label="다음 사진"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-black/70 text-white text-xs font-semibold tabular-nums">
                {gallery.length > 0 ? `${slideIdx + 1}/${gallery.length}` : '1/1'} &gt;
              </div>
            </div>

            {/* Seller Trust Card */}
            <div className="rounded-3xl bg-white p-4 border border-slate-200/70 shadow-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-[#4338CA] flex items-center justify-center font-extrabold text-base shrink-0">
                  {listing.seller_name.slice(0, 1)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm sm:text-base font-bold text-slate-900 truncate">
                      {listing.seller_name}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-[#4338CA] shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 truncate">
                    인하공전 학생증 인증 완료 · {formatRelativeTime(listing.created_at)}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#EEF1FE] px-3 py-2 flex items-center gap-2 shrink-0">
                <div className="w-8 h-8 rounded-full border-2 border-[#4338CA] bg-white flex items-center justify-center text-xs font-extrabold text-[#4338CA]">
                  A+
                </div>
                <div>
                  <div className="text-[10px] text-slate-500 font-medium">매너학점</div>
                  <div className="text-xs font-extrabold text-[#4338CA] tabular-nums">
                    {(meta?.mannerScore ?? 4.35).toFixed(2)} / 4.5
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Product Info + CCTV Map */}
          <div className="lg:col-span-6 mt-4 lg:mt-0 space-y-4">
            {/* Item Title & Price Card */}
            <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-3.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE8E1] text-[#D94826] text-xs font-semibold">
                <span>🔥</span>
                <span>
                  {meta?.popularityNote ||
                    `${listing.category} 관심 학우들이 주목하는 상품입니다`}
                </span>
              </div>

              <h2 className="text-xl font-extrabold text-slate-900 leading-snug">
                {listing.title}
              </h2>

              <div className="flex items-baseline flex-wrap gap-2.5">
                <span className="text-2xl font-extrabold text-slate-900 tabular-nums">
                  {formatKrw(listing.price_krw)}
                </span>
                {discountRate > 0 && (
                  <>
                    <span className="px-2 py-0.5 rounded-md bg-[#FF5A36] text-white text-xs font-bold tabular-nums">
                      {discountRate}% 할인
                    </span>
                    <span className="text-sm text-slate-400 line-through tabular-nums">
                      정가 {formatKrw(originalPrice)}
                    </span>
                  </>
                )}
              </div>

              <div className="text-xs text-slate-500 flex items-center gap-2">
                <span>{listing.category}</span>
                <span aria-hidden="true">·</span>
                <span>희망 구역: {listing.campus_zone}</span>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed pt-1 border-t border-slate-100">
                {descriptionText}
              </p>
            </div>

            {/* CCTV Safe Trade Location Card */}
            <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#4338CA] shrink-0" />
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  인하공전 공식 <span className="text-[#4338CA]">CCTV</span> 안전거래 장소 선택
                </h3>
              </div>

              {/* Stylized InhaTC Campus Map */}
              <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-[#DCEAF7] h-48">
                <svg
                  viewBox="0 0 400 200"
                  className="w-full h-full"
                  aria-label="인하공업전문대학 캠퍼스 안전거래 지도"
                >
                  {/* Campus terrain & roads */}
                  <rect width="400" height="200" fill="#E3EDF7" />
                  <path
                    d="M0 155 Q120 140 240 165 T400 145 L400 200 L0 200 Z"
                    fill="#D5E4D0"
                  />
                  <path
                    d="M35 35 H360 M90 15 V180 M220 20 V175 M40 120 Q180 95 360 125"
                    stroke="#FFFFFF"
                    strokeWidth="7"
                    fill="none"
                    strokeLinecap="round"
                  />
                  {/* Campus Buildings */}
                  <rect x="115" y="48" width="68" height="34" rx="6" fill="#C6D5EA" />
                  <text x="149" y="69" textAnchor="middle" fontSize="9" fill="#334155" fontWeight="700">
                    중앙도서관
                  </text>
                  <rect x="200" y="92" width="62" height="30" rx="6" fill="#C6D5EA" />
                  <text x="231" y="111" textAnchor="middle" fontSize="9" fill="#334155" fontWeight="700">
                    학생회관
                  </text>
                  <rect x="260" y="42" width="70" height="34" rx="6" fill="#C6D5EA" />
                  <text x="295" y="63" textAnchor="middle" fontSize="9" fill="#334155" fontWeight="700">
                    7호관/종합관
                  </text>
                  <text x="205" y="160" textAnchor="middle" fontSize="11" fill="#1E293B" fontWeight="700">
                    인하공전 캠퍼스 (미추홀구)
                  </text>
                </svg>

                {/* Interactive Pins */}
                {CAMPUS_ZONES.map((zone) => {
                  const active = zone.name === selectedZoneObj.name;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZoneName(zone.name)}
                      style={{ left: `${zone.mapX}%`, top: `${zone.mapY}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 transition-transform ${
                        active ? 'scale-110 z-20' : 'hover:scale-105 z-10'
                      }`}
                      aria-label={zone.name}
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shadow-md border-2 border-white ${
                          active
                            ? 'bg-[#4338CA] text-white'
                            : 'bg-white text-slate-700'
                        }`}
                      >
                        {zone.number}
                      </div>
                    </button>
                  );
                })}

                {/* Active Zone Pill inside Map */}
                <div className="absolute bottom-2.5 left-2.5 px-3 py-1.5 rounded-xl bg-slate-900/85 backdrop-blur-xs text-white text-xs font-semibold flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                  <span>
                    {selectedZoneObj.number}. {selectedZoneObj.shortLabel}
                  </span>
                </div>
              </div>

              {/* 4 Zone Selection Buttons */}
              <div className="grid grid-cols-2 gap-2">
                {CAMPUS_ZONES.map((zone) => {
                  const active = zone.name === selectedZoneObj.name;
                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => setSelectedZoneName(zone.name)}
                      className={`min-h-[44px] px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-1.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#4338CA] text-white shadow-sm'
                          : 'bg-[#F4F6FB] text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      <span className="truncate">
                        {zone.number}. {zone.name}
                      </span>
                      {active ? (
                        <Video className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Desktop inline CTA */}
              <div className="hidden lg:flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onToggleLike}
                  className="min-h-[48px] min-w-[48px] rounded-2xl bg-[#F4F6FB] hover:bg-slate-200/70 flex items-center justify-center transition-colors"
                  aria-label="찜하기"
                >
                  <Heart
                    className={`w-5 h-5 ${
                      isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-slate-600'
                    }`}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onReserveChat(listing, selectedZoneObj.name)}
                  className="flex-1 h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#F04B27] text-white font-bold text-sm shadow-md shadow-orange-500/20 transition-all cursor-pointer"
                >
                  공강 시간에 안전 직거래 예약하기
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom CTA Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 lg:hidden">
        <div className="max-w-md mx-auto flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleLike}
            className="w-12 h-12 rounded-2xl bg-[#EEF1FE] flex items-center justify-center shrink-0"
            aria-label="찜하기"
          >
            <Heart
              className={`w-5 h-5 ${
                isLiked ? 'fill-[#FF5A36] text-[#FF5A36]' : 'text-slate-700'
              }`}
            />
          </button>
          <div className="shrink-0">
            <div className="text-[11px] text-slate-500">직거래가</div>
            <div className="text-base font-extrabold text-slate-900 tabular-nums">
              {formatKrw(listing.price_krw)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onReserveChat(listing, selectedZoneObj.name)}
            className="flex-1 h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#F04B27] active:scale-[0.99] text-white font-bold text-sm px-3 truncate shadow-md shadow-orange-500/20 transition-all"
          >
            공강 시간에 안전 직거래 예약하기
          </button>
        </div>
      </div>
    </div>
  );
};
