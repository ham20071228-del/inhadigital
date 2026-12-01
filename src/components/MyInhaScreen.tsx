import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Heart,
  Lock,
  MessageSquare,
  PackageOpen,
  Settings,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import { ListingRecord } from '../lib/supabase';
import { formatKrw, formatRelativeTime } from '../data/campusData';

interface MyInhaScreenProps {
  studentInfo: {
    nickname: string;
    department: string;
    studentId: string;
    sellerLabel: string;
  };
  myListings: ListingRecord[];
  onSelectListing: (listing: ListingRecord) => void;
  onReverify: () => void;
}

const COMPLETED_TRADES = [
  {
    id: 'done-1',
    title: '데이터통신과 네트워크 (한빛아카데미)',
    zone: '학생회관 1층 로비',
    time: '3일 전',
    price: 16000,
    buyer: '정보통신과 23학번',
  },
  {
    id: 'done-2',
    title: '인하공전 과잠 M사이즈 (네이비)',
    zone: '캠퍼스 정문 버스정',
    time: '1주 전',
    price: 29000,
    buyer: '항공운항과 24학번',
  },
];

const RECEIVED_REVIEWS = [
  {
    id: 'rev-1',
    author: '실내건축과 23학번',
    comment: '도서관 앞 벤치에 시간 딱 맞춰 나오셨고 책 상태가 새것 같아요!',
    tag: '⏰ 공강 시간에 맞춰와요',
    date: '2일 전',
  },
  {
    id: 'rev-2',
    author: '컴퓨터정보과 24학번',
    comment: '중간고사 기출 팁까지 알려주셔서 정말 감사했습니다 선배님 :)',
    tag: '🤝 선배처럼 친절해요',
    date: '1주 전',
  },
];

export const MyInhaScreen: React.FC<MyInhaScreenProps> = ({
  studentInfo,
  myListings,
  onSelectListing,
  onReverify,
}) => {
  const [activeTab, setActiveTab] = useState<'selling' | 'completed' | 'reviews'>(
    'selling'
  );

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-24 lg:pb-12">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-[#F5F6FA]/95 backdrop-blur-md border-b border-slate-200/70 lg:hidden">
        <div className="px-4 h-14 flex items-center justify-between">
          <h1 className="text-lg font-extrabold text-slate-900">
            내 정보 · My Inha
          </h1>
          <button
            type="button"
            onClick={onReverify}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-slate-200/60 text-slate-700"
            aria-label="학생 인증 설정"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 space-y-4">
        {/* Profile Card */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="relative w-16 h-16 rounded-full bg-indigo-100 text-[#4338CA] flex items-center justify-center text-xl font-extrabold shrink-0">
                {studentInfo.nickname.slice(0, 2)}
                <div className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#4338CA] text-white flex items-center justify-center border-2 border-white">
                  <GraduationCap className="w-3.5 h-3.5" />
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {studentInfo.nickname}
                  </h2>
                  <CheckCircle2 className="w-4 h-4 text-[#4338CA]" />
                </div>
                <p className="text-sm text-slate-500">{studentInfo.sellerLabel}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={onReverify}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
            >
              <Settings className="w-3.5 h-3.5" />
              인증 변경
            </button>
          </div>

          <button
            type="button"
            onClick={onReverify}
            className="w-full py-2.5 px-4 rounded-2xl bg-[#EEF1FE] hover:bg-indigo-100 text-[#4338CA] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>인하공업전문대학 포털 학생인증 완료</span>
          </button>
        </div>

        {/* Manner Score Card */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs font-bold text-[#4338CA] flex items-center gap-1.5">
                <span>인하공전 캠퍼스 매너학점</span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-[#4338CA] tabular-nums">
                  4.42
                </span>
                <span className="text-sm font-semibold text-slate-400 tabular-nums">
                  / 4.5 만점
                </span>
              </div>
            </div>

            <div className="w-14 h-14 rounded-full bg-[#4338CA] text-white flex flex-col items-center justify-center shadow-sm shrink-0">
              <span className="text-[10px] opacity-80">성적</span>
              <span className="text-lg font-extrabold leading-none">A+</span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#EEF1FE] px-3.5 py-2.5 text-xs font-semibold text-[#3730A3]">
            🥇 인하공전 상위 <span className="font-extrabold">3%</span> 신뢰 매너 학우입니다.
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-600 font-medium flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#4338CA]" />
                  시간 약속 엄수율
                </span>
                <span className="font-bold text-[#4338CA] tabular-nums">
                  100% (지각 0회)
                </span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-full rounded-full bg-[#4338CA]" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-600 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#4338CA]" />
                  상품 설명 정확도
                </span>
                <span className="font-bold text-slate-900 tabular-nums">98%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full w-[98%] rounded-full bg-[#4338CA]" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F4F6FB] px-3.5 py-3 flex items-center justify-between text-xs">
            <span className="flex items-center gap-2 font-medium text-slate-700">
              <span className="w-6 h-6 rounded-full bg-[#FFE5DD] text-[#FF5A36] flex items-center justify-center">
                <Zap className="w-3.5 h-3.5" />
              </span>
              채팅 응답 속도
            </span>
            <span className="font-bold text-slate-900 tabular-nums">
              평균 <span className="text-[#4338CA]">7</span>분 이내
            </span>
          </div>
        </div>

        {/* Trust Keywords */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              동문 학우들이 남긴 신뢰 키워드
            </h3>
            <span className="text-xs text-slate-400 tabular-nums">총 81개 후기</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1.5 rounded-full bg-[#EEF1FE] text-[#4338CA] text-xs font-bold">
              📚 책 밑줄이 깔끔해요 34
            </span>
            <span className="px-3 py-1.5 rounded-full bg-[#FFE5DD] text-[#D94826] text-xs font-bold">
              ⏰ 공강 시간에 맞춰와요 28
            </span>
            <span className="px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 text-xs font-bold">
              🤝 선배처럼 친절해요 19
            </span>
            <span className="px-3 py-1.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
              💬 답장이 빠르고 시원해요 14
            </span>
          </div>
        </div>

        {/* Tabs & Lists */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-4">
          <div className="grid grid-cols-3 border-b border-slate-100">
            <button
              type="button"
              onClick={() => setActiveTab('selling')}
              className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'selling'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              판매 중인 물품 {myListings.length}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('completed')}
              className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'completed'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              거래 완료 {COMPLETED_TRADES.length}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap ${
                activeTab === 'reviews'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent text-slate-400 hover:text-slate-700'
              }`}
            >
              받은 후기 {RECEIVED_REVIEWS.length}
            </button>
          </div>

          {activeTab === 'selling' && (
            <div className="space-y-3">
              {myListings.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectListing(item)}
                  className="flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <div className="relative w-20 h-20 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <PackageOpen className="w-6 h-6" />
                      </div>
                    )}
                    {item.urgency_badge && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#4338CA] text-white text-[9px] font-bold">
                        {item.urgency_badge}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {item.campus_zone} · {formatRelativeTime(item.created_at)}
                    </div>
                    <div className="flex items-center justify-between pt-0.5">
                      <span className="text-sm font-extrabold text-slate-900 tabular-nums">
                        {formatKrw(item.price_krw)}
                      </span>
                      <span className="flex items-center gap-2 text-[11px] text-slate-400 tabular-nums">
                        <span className="inline-flex items-center gap-0.5">
                          <Heart className="w-3 h-3" /> 6
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <MessageSquare className="w-3 h-3" /> 2
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'completed' && (
            <div className="space-y-2.5">
              {COMPLETED_TRADES.map((t) => (
                <div
                  key={t.id}
                  className="rounded-2xl bg-[#F4F6FB] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {t.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {t.buyer} · {t.zone} · {t.time}
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-slate-700 tabular-nums shrink-0">
                    {formatKrw(t.price)}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="space-y-2.5">
              {RECEIVED_REVIEWS.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl bg-[#F4F6FB] p-3.5 space-y-1.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-900">{r.author}</span>
                    <span className="text-slate-400">{r.date}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {r.comment}
                  </p>
                  <div className="text-[11px] font-semibold text-[#4338CA]">
                    {r.tag}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clean Market Verification Card */}
        <div className="rounded-3xl bg-[#EEF1FE] p-4 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-indigo-200/70 text-[#4338CA] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <span>인하공전 클린마켓 준수 인증 계정</span>
              <Lock className="w-3.5 h-3.5 text-[#4338CA]" />
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              분실물 및 불량 거래 접수 0건 · 캠퍼스 직거래 안심 보증
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
