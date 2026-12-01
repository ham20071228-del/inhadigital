import React, { useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  MapPin,
  MoreVertical,
  Plus,
  Send,
  ShieldCheck,
  Smile,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { CAMPUS_ZONES, ChatThread, formatKrw } from '../data/campusData';

interface ChatScreenProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onConfirmAppointment: (threadId: string) => void;
  onBack: () => void;
  onOpenProfile: () => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = ({
  threads,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onConfirmAppointment,
  onBack,
  onOpenProfile,
}) => {
  const activeThread =
    threads.find((t) => t.id === activeThreadId) || threads[0];

  const [inputText, setInputText] = useState('');
  const [showMapModal, setShowMapModal] = useState(false);
  const [showQuickMenu, setShowQuickMenu] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeThread) return;
    onSendMessage(activeThread.id, inputText.trim());
    setInputText('');
  };

  if (!activeThread) return null;

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col pb-20 lg:pb-6">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-800"
              aria-label="뒤로 가기"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-base font-extrabold text-slate-900 truncate">
              안심 직거래 채팅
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

      <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 pt-3 sm:pt-5 flex-1 flex flex-col lg:grid lg:grid-cols-12 lg:gap-5">
        {/* Thread Switcher (horizontal pills on mobile, sidebar list on desktop) */}
        <div className="lg:col-span-4 mb-3 lg:mb-0">
          <div className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar">
            {threads.map((thread) => {
              const active = thread.id === activeThread.id;
              return (
                <button
                  key={thread.id}
                  type="button"
                  onClick={() => onSelectThread(thread.id)}
                  className={`flex items-center gap-3 p-3 rounded-2xl text-left transition-all shrink-0 lg:w-full ${
                    active
                      ? 'bg-white border border-indigo-200 shadow-xs'
                      : 'bg-white/60 border border-transparent hover:bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-[#EEF1FE] text-[#4338CA] font-bold flex items-center justify-center shrink-0">
                    {thread.peerName.slice(0, 1)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate max-w-[140px] lg:max-w-none">
                      {thread.peerName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate max-w-[140px] lg:max-w-none">
                      {thread.listingTitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Conversation Pane */}
        <div className="lg:col-span-8 flex flex-col space-y-3">
          {/* Peer + Item Summary Card */}
          <div className="rounded-3xl bg-white p-4 border border-slate-200/70 shadow-xs space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-full bg-[#EAE8FF] text-[#4338CA] font-bold flex items-center justify-center shrink-0">
                  {activeThread.peerName.slice(0, 1)}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-extrabold text-slate-900 truncate">
                      {activeThread.peerName}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#EEF1FE] text-[#4338CA] text-[11px] font-bold whitespace-nowrap">
                      ★ {activeThread.peerManner}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">
                    인하공전 학생인증 완료
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 text-slate-500 shrink-0">
                <button
                  type="button"
                  onClick={() => onConfirmAppointment(activeThread.id)}
                  className="p-2 rounded-full hover:bg-slate-100"
                  aria-label="약속 일정 확정"
                >
                  <Calendar className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setShowMapModal(true)}
                  className="p-2 rounded-full hover:bg-slate-100"
                  aria-label="안전구역 보기"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-slate-100 overflow-hidden shrink-0">
                  {activeThread.listingImage ? (
                    <img
                      src={activeThread.listingImage}
                      alt={activeThread.listingTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-indigo-50" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {activeThread.listingTitle}
                  </div>
                  <div className="text-sm font-extrabold text-[#4338CA] tabular-nums">
                    {formatKrw(activeThread.listingPrice)}
                  </div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FFE5DD] text-[#D94826] text-[11px] font-bold whitespace-nowrap shrink-0">
                {activeThread.listingStatus}
              </span>
            </div>
          </div>

          {/* Timetable Comparison Card */}
          <div className="rounded-3xl bg-[#EEF1FE] p-4 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-[#4338CA] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-extrabold text-[#4338CA]">
                  두 분의 캠퍼스 시간표를 비교했어요!
                </div>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <span className="font-bold text-[#4338CA]">
                    {activeThread.recommendedSlot}
                  </span>{' '}
                  둘 다 공강이에요. 점심 시간 직거래를 추천해요.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onConfirmAppointment(activeThread.id)}
              className="w-full min-h-[44px] rounded-2xl bg-[#4338CA] hover:bg-indigo-700 active:scale-[0.99] text-white text-xs sm:text-sm font-bold px-4 py-2.5 flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <span>
                {activeThread.appointmentTime} {activeThread.campusZone}으로 약속 잡기 (원클릭)
              </span>
            </button>
          </div>

          {/* Messages */}
          <div className="space-y-3 py-2">
            <div className="flex justify-center">
              <span className="px-3 py-1 rounded-full bg-slate-200/70 text-[11px] font-medium text-slate-600">
                오늘 캠퍼스 직거래 대화
              </span>
            </div>

            {activeThread.messages.map((msg) => {
              if (msg.sender === 'me') {
                return (
                  <div key={msg.id} className="flex justify-end items-end gap-2">
                    <div className="text-[10px] text-slate-400 text-right shrink-0">
                      {msg.read && (
                        <span className="text-[#4338CA] font-semibold mr-1">
                          읽음
                        </span>
                      )}
                      {msg.time}
                    </div>
                    <div className="max-w-[78%] rounded-2xl rounded-tr-sm bg-[#4338CA] text-white px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs">
                      {msg.text}
                    </div>
                  </div>
                );
              }
              return (
                <div key={msg.id} className="flex items-end gap-2">
                  <div className="w-7 h-7 rounded-full bg-[#EAE8FF] text-[#4338CA] text-xs font-bold flex items-center justify-center shrink-0">
                    {activeThread.peerName.slice(0, 1)}
                  </div>
                  <div className="max-w-[78%] rounded-2xl rounded-tl-sm bg-white border border-slate-200/70 text-slate-800 px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs">
                    {msg.text}
                  </div>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {msg.time}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Safe Trade Appointment Card */}
          <div className="rounded-3xl bg-white p-4 border border-slate-200/70 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#4338CA]" />
                <span className="text-xs sm:text-sm font-extrabold text-slate-900">
                  캠퍼스 안심 직거래 약속
                </span>
              </div>
              {activeThread.appointmentConfirmed && (
                <span className="text-[11px] font-bold text-emerald-600">
                  약속 확정됨
                </span>
              )}
            </div>

            <div className="rounded-2xl bg-[#EEF1FE] p-3.5 space-y-1.5">
              <div className="flex items-start gap-1.5 text-xs sm:text-sm font-extrabold text-[#4338CA]">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                <span>
                  {activeThread.appointmentTime} @{activeThread.appointmentSpot}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 leading-relaxed pl-5">
                학내 비상벨 및 고화질 방범카메라가 설치된 공식 직거래 스팟입니다.
              </p>
            </div>

            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-500">약속 10분 전 알림톡 발송 예정</span>
              <button
                type="button"
                onClick={() => setShowMapModal(true)}
                className="font-bold text-[#4338CA] hover:underline"
              >
                위치 지도보기
              </button>
            </div>
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="sticky bottom-16 lg:bottom-2 z-20 bg-white rounded-2xl border border-slate-200 p-2 flex items-center gap-2 shadow-sm"
          >
            <button
              type="button"
              onClick={() => setShowQuickMenu((v) => !v)}
              className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-600 flex items-center justify-center shrink-0"
              aria-label="빠른 메뉴"
            >
              <Plus className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="안전한 캠퍼스 거래를 위해 매너를 지켜주세요."
              className="flex-1 bg-transparent text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none min-w-0"
            />

            <button
              type="button"
              onClick={() => setInputText((prev) => `${prev} 😊`.trim())}
              className="w-9 h-9 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center shrink-0"
              aria-label="이모지 추가"
            >
              <Smile className="w-5 h-5" />
            </button>

            <button
              type="submit"
              className="w-10 h-10 rounded-full bg-[#4338CA] hover:bg-indigo-700 text-white flex items-center justify-center shrink-0 transition-colors"
              aria-label="전송"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

          {showQuickMenu && (
            <div className="rounded-2xl bg-white border border-slate-200 p-3 flex flex-wrap gap-2 shadow-xs">
              {[
                '도서관 앞 벤치에서 만날까요?',
                '공강 시간 12시 30분 거래 가능해요!',
                '계좌이체 / 현금 모두 가능합니다.',
              ].map((quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => {
                    onSendMessage(activeThread.id, quick);
                    setShowQuickMenu(false);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-[#EEF1FE] text-[#4338CA] text-xs font-semibold hover:bg-indigo-100"
                >
                  {quick}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Location Map Modal */}
      {showMapModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="text-base font-bold text-slate-900">
                인하공전 안심거래 스팟 안내
              </div>
              <button
                type="button"
                onClick={() => setShowMapModal(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2">
              {CAMPUS_ZONES.map((z) => (
                <div
                  key={z.id}
                  className={`rounded-2xl p-3 border ${
                    activeThread.campusZone === z.name
                      ? 'bg-[#EEF1FE] border-indigo-200'
                      : 'bg-slate-50 border-slate-100'
                  }`}
                >
                  <div className="text-sm font-bold text-slate-900">
                    {z.number}. {z.name}
                  </div>
                  <div className="text-xs text-slate-500">{z.subtitle}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
