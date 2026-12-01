import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Home,
  LayoutGrid,
  MessageSquare,
  PlusCircle,
  User,
} from 'lucide-react';
import {
  ListingRecord,
  fetchListings,
  supabase,
} from './lib/supabase';
import {
  AppScreen,
  ChatThread,
  INITIAL_CHAT_THREADS,
  INITIAL_LISTINGS,
} from './data/campusData';
import { OnboardingScreen } from './components/OnboardingScreen';
import { HomeFeedScreen } from './components/HomeFeedScreen';
import { DetailsScreen } from './components/DetailsScreen';
import { EnrollScreen } from './components/EnrollScreen';
import { ChatScreen } from './components/ChatScreen';
import { MyInhaScreen } from './components/MyInhaScreen';
import { CategoriesScreen } from './components/CategoriesScreen';

const VERIFIED_KEY = 'inhatc_verified_student';

export default function App() {
  const [studentInfo, setStudentInfo] = useState<{
    studentId: string;
    department: string;
    sellerLabel: string;
    nickname: string;
  }>(() => {
    try {
      const saved = localStorage.getItem(VERIFIED_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {
      studentId: '202145012',
      department: '컴퓨터정보과',
      sellerLabel: '컴퓨터정보과 21학번',
      nickname: '비행기날다',
    };
  });

  const [screen, setScreen] = useState<AppScreen>(() => {
    try {
      return localStorage.getItem(VERIFIED_KEY) ? 'home' : 'onboarding';
    } catch {
      return 'onboarding';
    }
  });

  const [listings, setListings] = useState<ListingRecord[]>(INITIAL_LISTINGS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<string>('전체');
  const [selectedListing, setSelectedListing] = useState<ListingRecord | null>(
    null
  );
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [extraImagesMap, setExtraImagesMap] = useState<Record<string, string[]>>(
    {}
  );
  const [customDescMap, setCustomDescMap] = useState<Record<string, string>>({});
  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_CHAT_THREADS[0].id
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const loadListings = useCallback(async () => {
    const { data, error } = await fetchListings();
    if (!error && data.length > 0) {
      // Merge remote Supabase rows at top, keeping seeded campus items below if distinct
      setListings((prev) => {
        const remoteIds = new Set(data.map((d) => d.id));
        const localOnly = prev.filter(
          (item) =>
            !remoteIds.has(item.id) &&
            item.id.startsWith('11111111-')
        );
        return [...data, ...localOnly];
      });
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    loadListings();

    const channel = supabase
      .channel('public:listings')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'listings' },
        () => {
          loadListings();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadListings]);

  const handleOnboardingComplete = (info: {
    studentId: string;
    department: string;
    sellerLabel: string;
    nickname: string;
  }) => {
    setStudentInfo(info);
    try {
      localStorage.setItem(VERIFIED_KEY, JSON.stringify(info));
    } catch {
      // ignore
    }
    setScreen('home');
    showToast(`${info.sellerLabel} 인증이 완료되었습니다.`);
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleEnrollSuccess = async (
    createdListing: ListingRecord,
    extraImages: string[],
    description: string
  ) => {
    if (extraImages.length > 0) {
      setExtraImagesMap((prev) => ({
        ...prev,
        [createdListing.id]: extraImages,
      }));
    }
    if (description) {
      setCustomDescMap((prev) => ({
        ...prev,
        [createdListing.id]: description,
      }));
    }

    // Prepend immediately so new post appears at the very top of feed
    setListings((prev) => [
      createdListing,
      ...prev.filter((item) => item.id !== createdListing.id),
    ]);
    setActiveCategory('전체');
    setScreen('home');
    showToast('인하공전 마켓에 물품이 등록되었습니다!');

    // Also re-query Supabase to ensure full sync
    await loadListings();
  };

  const handleReserveChat = (listing: ListingRecord, selectedZone: string) => {
    const existing = threads.find((t) => t.listingId === listing.id);
    if (existing) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === existing.id
            ? {
                ...t,
                campusZone: selectedZone,
                appointmentSpot: `${selectedZone} CCTV 안심구역`,
                appointmentConfirmed: true,
              }
            : t
        )
      );
      setActiveThreadId(existing.id);
      setScreen('chat');
      return;
    }

    const newThread: ChatThread = {
      id: `thread-${listing.id}-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      listingPrice: listing.price_krw,
      listingImage: listing.image_url,
      listingStatus: listing.urgency_badge || '판매중',
      peerName: listing.seller_name,
      peerManner: '4.35 A+',
      campusZone: selectedZone,
      recommendedSlot: '내일(목) 12:10 ~ 13:00',
      appointmentTime: '목요일 12:30',
      appointmentSpot: `${selectedZone} CCTV 안심구역`,
      appointmentConfirmed: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'me',
          text: `안녕하세요! '${listing.title}' 공강 시간에 ${selectedZone}에서 직거래 예약 가능할까요?`,
          time: new Date().toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          }),
          read: true,
        },
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setScreen('chat');
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                {
                  id: `m-${Date.now()}`,
                  sender: 'me',
                  text,
                  time: nowTime,
                  read: true,
                },
              ],
            }
          : t
      )
    );

    window.setTimeout(() => {
      const replyTime = new Date().toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `m-reply-${Date.now()}`,
                    sender: 'peer',
                    text: `네 확인했습니다! ${t.campusZone} CCTV 구역에서 봬요 :)`,
                    time: replyTime,
                  },
                ],
              }
            : t
        )
      );
    }, 900);
  };

  const handleConfirmAppointment = (threadId: string) => {
    const nowTime = new Date().toLocaleTimeString('ko-KR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              appointmentConfirmed: true,
              listingStatus: '예약중',
              messages: [
                ...t.messages,
                {
                  id: `m-appt-${Date.now()}`,
                  sender: 'me',
                  text: `${t.appointmentTime} @${t.appointmentSpot} 직거래 약속을 확정했어요!`,
                  time: nowTime,
                  read: true,
                },
              ],
            }
          : t
      )
    );
    showToast('캠퍼스 안심 직거래 약속이 확정되었습니다.');
  };

  const myListings = useMemo(() => {
    const mine = listings.filter(
      (l) => l.seller_name === studentInfo.sellerLabel
    );
    return mine.length > 0 ? mine : listings.slice(0, 3);
  }, [listings, studentInfo.sellerLabel]);

  if (screen === 'onboarding') {
    return (
      <OnboardingScreen
        onComplete={handleOnboardingComplete}
        onBrowseDemo={() => setScreen('home')}
      />
    );
  }

  const showBottomTabs =
    screen === 'home' ||
    screen === 'categories' ||
    screen === 'chat' ||
    screen === 'profile';

  return (
    <div className="min-h-screen bg-[#F5F6FA] text-slate-900">
      {/* Desktop 3-Zone Top Bar */}
      <header className="hidden lg:block sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setScreen('home')}
            className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            InhaTC <span className="text-[#4338CA]">Market</span>
          </button>

          <nav className="flex items-center gap-7 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                screen === 'home'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              홈 피드
            </button>
            <button
              type="button"
              onClick={() => setScreen('categories')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                screen === 'categories'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              카테고리
            </button>
            <button
              type="button"
              onClick={() => setScreen('chat')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                screen === 'chat'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              채팅
            </button>
            <button
              type="button"
              onClick={() => setScreen('profile')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                screen === 'profile'
                  ? 'border-[#4338CA] text-[#4338CA]'
                  : 'border-transparent hover:text-slate-900'
              }`}
            >
              내 정보
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setScreen('enroll')}
              className="px-4 py-2.5 rounded-xl bg-[#FF5A36] hover:bg-[#F04B27] text-white text-xs font-bold whitespace-nowrap shrink-0 shadow-xs transition-colors cursor-pointer"
            >
              + 물품 등록
            </button>
          </div>
        </div>
      </header>

      {/* Main Screen Content */}
      <main>
        {screen === 'home' && (
          <HomeFeedScreen
            listings={listings}
            isLoading={isLoading}
            likedIds={likedIds}
            onToggleLike={handleToggleLike}
            onSelectListing={(item) => {
              setSelectedListing(item);
              setScreen('details');
            }}
            onOpenProfile={() => setScreen('profile')}
            onOpenEnroll={() => setScreen('enroll')}
            activeCategory={activeCategory}
            onChangeCategory={setActiveCategory}
          />
        )}

        {screen === 'categories' && (
          <CategoriesScreen
            listings={listings}
            onPickCategory={(cat) => {
              setActiveCategory(cat);
              setScreen('home');
            }}
          />
        )}

        {screen === 'details' && selectedListing && (
          <DetailsScreen
            listing={selectedListing}
            isLiked={likedIds.has(selectedListing.id)}
            extraImages={extraImagesMap[selectedListing.id]}
            customDescription={customDescMap[selectedListing.id]}
            onBack={() => setScreen('home')}
            onToggleLike={() => handleToggleLike(selectedListing.id)}
            onReserveChat={handleReserveChat}
            onOpenProfile={() => setScreen('profile')}
          />
        )}

        {screen === 'enroll' && (
          <EnrollScreen
            defaultSellerName={studentInfo.sellerLabel}
            onClose={() => setScreen('home')}
            onSuccess={handleEnrollSuccess}
          />
        )}

        {screen === 'chat' && (
          <ChatScreen
            threads={threads}
            activeThreadId={activeThreadId}
            onSelectThread={setActiveThreadId}
            onSendMessage={handleSendMessage}
            onConfirmAppointment={handleConfirmAppointment}
            onBack={() => setScreen('home')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}

        {screen === 'profile' && (
          <MyInhaScreen
            studentInfo={studentInfo}
            myListings={myListings}
            onSelectListing={(item) => {
              setSelectedListing(item);
              setScreen('details');
            }}
            onReverify={() => setScreen('onboarding')}
          />
        )}
      </main>

      {/* Mobile 5-Tab Bottom Navigation Bar */}
      {showBottomTabs && (
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 lg:hidden"
          aria-label="하단 메뉴"
        >
          <div className="max-w-md mx-auto grid grid-cols-5 h-16 items-center">
            <button
              type="button"
              onClick={() => setScreen('home')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'home' ? 'text-[#4338CA]' : 'text-slate-500'
              }`}
            >
              <Home className="w-5 h-5" />
              <span className="text-[11px] font-semibold">홈</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('categories')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'categories' ? 'text-[#4338CA]' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-5 h-5" />
              <span className="text-[11px] font-semibold">카테고리</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('enroll')}
              className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-slate-700 hover:text-[#FF5A36]"
            >
              <PlusCircle className="w-5 h-5" />
              <span className="text-[11px] font-semibold">등록</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('chat')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'chat' ? 'text-[#4338CA]' : 'text-slate-500'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
              <span className="text-[11px] font-semibold">채팅</span>
            </button>

            <button
              type="button"
              onClick={() => setScreen('profile')}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 ${
                screen === 'profile' ? 'text-[#4338CA]' : 'text-slate-500'
              }`}
            >
              <User className="w-5 h-5" />
              <span className="text-[11px] font-semibold">내 정보</span>
            </button>
          </div>
        </nav>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-slate-900/95 text-white text-xs font-semibold shadow-lg whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
}
