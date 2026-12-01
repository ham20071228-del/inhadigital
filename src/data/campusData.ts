import { ListingRecord } from '../lib/supabase';

export type AppScreen =
  | 'onboarding'
  | 'home'
  | 'categories'
  | 'details'
  | 'enroll'
  | 'chat'
  | 'profile';

export interface CampusZone {
  id: string;
  number: number;
  name: string;
  shortLabel: string;
  subtitle: string;
  cctvTag: string;
  mapX: number;
  mapY: number;
}

export const CAMPUS_ZONES: CampusZone[] = [
  {
    id: 'library',
    number: 1,
    name: '도서관 앞 벤치',
    shortLabel: '도서관 앞 벤치 · CCTV 녹화구역',
    subtitle: '중앙도서관 정문 계단 옆 벤치',
    cctvTag: 'CCTV 구역',
    mapX: 38,
    mapY: 42,
  },
  {
    id: 'student-hall',
    number: 2,
    name: '학생회관 1층 로비',
    shortLabel: '학생회관 1층 로비 · CCTV 녹화구역',
    subtitle: '유동인구가 많아 낮 거래에 편리해요',
    cctvTag: 'CCTV 구역',
    mapX: 56,
    mapY: 54,
  },
  {
    id: 'building-7',
    number: 3,
    name: '7호관/종합관 중앙',
    shortLabel: '7호관/종합관 중앙 · CCTV 녹화구역',
    subtitle: '공학관 중앙 엘리베이터 앞 휴게 공간',
    cctvTag: '도보 3분',
    mapX: 70,
    mapY: 36,
  },
  {
    id: 'main-gate',
    number: 4,
    name: '캠퍼스 정문 버스정',
    shortLabel: '캠퍼스 정문 버스정 · CCTV 녹화구역',
    subtitle: '인하공전 정문 횡단보도 앞 안심존',
    cctvTag: 'CCTV 구역',
    mapX: 25,
    mapY: 70,
  },
];

export const CATEGORIES = [
  '전체',
  '전공서적·족보',
  '실습기자재/노트북',
  '원룸/자취',
  '의류·패션',
  '생활/전자기기',
] as const;

export const CATEGORY_AVG_PRICES: Record<string, number> = {
  '전공서적·족보': 18000,
  '실습기자재/노트북': 24000,
  '원룸/자취': 15000,
  '의류·패션': 32000,
  '생활/전자기기': 20000,
};

export const URGENCY_BADGES = [
  { label: '선택 안함', value: '' },
  { label: '5명 보는 중', value: '5명 보는 중' },
  { label: '예약중', value: '예약중' },
  { label: '급처', value: '급처' },
  { label: '필기상태 A+', value: '필기상태 A+' },
  { label: '미개봉 새상품', value: '미개봉 새상품' },
];

export interface ListingRichMeta {
  description: string;
  originalPrice?: number;
  likes: number;
  chats: number;
  mannerScore: number;
  negotiable: boolean;
  extraImages?: string[];
  popularityNote?: string;
}

export const INITIAL_LISTINGS: ListingRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    title: '정밀측량학 실습교재 (필기 없음)',
    price_krw: 18000,
    category: '전공서적·족보',
    seller_name: '기계과 22학번',
    campus_zone: '도서관 앞 벤치',
    urgency_badge: '5명 보는 중',
    image_url: '/src/assets/images/textbook_surveying_1796112665949.jpg',
    created_at: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    title: '항공운항/정비 실습복 M사이즈',
    price_krw: 35000,
    category: '의류·패션',
    seller_name: '항공정비 21학번',
    campus_zone: '7호관/종합관 중앙',
    urgency_badge: null,
    image_url: '/src/assets/images/aviation_uniform_1796112667646.jpg',
    created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    title: '자취방 정리 급처 (무선 키보드·마우스 세트)',
    price_krw: 15000,
    category: '원룸/자취',
    seller_name: '컴퓨터정보 23학번',
    campus_zone: '캠퍼스 정문 버스정',
    urgency_badge: '급처',
    image_url: '/src/assets/images/desk_keyboard_setup_1796112668425.jpg',
    created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    title: '카시오 공학용 계산기 fx-570EX',
    price_krw: 12000,
    category: '실습기자재/노트북',
    seller_name: '전기과 24학번',
    campus_zone: '학생회관 1층 로비',
    urgency_badge: '예약중',
    image_url: '/src/assets/images/calculator_notebook_1796112668065.jpg',
    created_at: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    title: '2024 최신 개정판 자바 프로그래밍 실습 교재 (A+ 족보 필기 포함)',
    price_krw: 22000,
    category: '전공서적·족보',
    seller_name: '항공기계과 21학번',
    campus_zone: '도서관 앞 벤치',
    urgency_badge: '필기상태 A+',
    image_url: '/src/assets/images/java_textbook_open_1796112668988.jpg',
    created_at: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    title: '스테들러 전문가용 제도기 세트',
    price_krw: 28000,
    category: '실습기자재/노트북',
    seller_name: '실내건축과 22 이*은',
    campus_zone: '도서관 앞 벤치',
    urgency_badge: '예약중',
    image_url: '/src/assets/images/drafting_kit_1796112668101.jpg',
    created_at: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
];

export const INITIAL_RICH_META: Record<string, ListingRichMeta> = {
  '11111111-1111-4111-8111-111111111101': {
    description:
      '토목/기계 전공 수업에서 한 학기 깨끗하게 사용한 정밀측량학 실습교재입니다. 내부 필기 전혀 없고 모서리 구김 없이 상태 최상입니다.',
    originalPrice: 34000,
    likes: 12,
    chats: 4,
    mannerScore: 4.38,
    negotiable: true,
    popularityNote: '기계과·토목환경과 학우 12명이 찜한 상품입니다',
  },
  '11111111-1111-4111-8111-111111111102': {
    description:
      '인하공전 항공정비 실습 필수 복장 M사이즈입니다. 드라이클리닝 완료해 보관 중이며 지퍼와 포켓 모두 이상 없습니다.',
    originalPrice: 68000,
    likes: 8,
    chats: 2,
    mannerScore: 4.41,
    negotiable: true,
    popularityNote: '항공기계·항공운항 학우들이 자주 찾는 품목입니다',
  },
  '11111111-1111-4111-8111-111111111103': {
    description:
      '인하대 후문 자취방 이사 정리로 내놓습니다. 블루투스 무선 키보드·마우스 + 펠트 데스크매트 일괄 가격이며 작동 완벽합니다.',
    originalPrice: 38000,
    likes: 19,
    chats: 6,
    mannerScore: 4.42,
    negotiable: false,
    popularityNote: '컴퓨터정보과 학우 19명이 찜한 인기 급처 상품입니다',
  },
  '11111111-1111-4111-8111-111111111104': {
    description:
      '공학수학 및 회로이론 시험 필수 카시오 fx-570EX입니다. 건전지 새것으로 교체했고 액정 기스 없이 깨끗합니다.',
    originalPrice: 28000,
    likes: 5,
    chats: 1,
    mannerScore: 4.29,
    negotiable: false,
    popularityNote: '전기과·전자과 시험 기간 필수 준비물',
  },
  '11111111-1111-4111-8111-111111111105': {
    description:
      '깨끗하게 사용한 전공서적이며, 중간/기말 A+ 족보 필기가 포함되어 있습니다. 책 모서리 구김 없이 상태 최상이며, 연습문제 풀이 노트도 함께 드립니다. 직거래는 공강 시간에 학내 CCTV 구역에서 희망합니다.',
    originalPrice: 42000,
    likes: 16,
    chats: 5,
    mannerScore: 4.35,
    negotiable: true,
    extraImages: [
      '/src/assets/images/java_textbook_open_1796112668988.jpg',
      '/src/assets/images/textbook_surveying_1796112665949.jpg',
      '/src/assets/images/calculator_notebook_1796112668065.jpg',
    ],
    popularityNote: '컴퓨터정보과 학우 8명이 찜한 상품입니다',
  },
  '11111111-1111-4111-8111-111111111106': {
    description:
      '실내건축 제도 실습 시 1학기 사용한 스테들러 전문가용 제도기 풀세트입니다. 컴퍼스, 디바이더, 예비 심, 삼각자 모두 빠짐없이 들어있습니다.',
    originalPrice: 54000,
    likes: 11,
    chats: 3,
    mannerScore: 4.4,
    negotiable: true,
    extraImages: [
      '/src/assets/images/drafting_kit_1796112668101.jpg',
      '/src/assets/images/calculator_notebook_1796112668065.jpg',
    ],
    popularityNote: '실내건축과 신입생 추천 실습도구',
  },
};

export interface ChatMessage {
  id: string;
  sender: 'me' | 'peer' | 'system';
  text: string;
  time: string;
  read?: boolean;
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingImage: string | null;
  listingStatus: string;
  peerName: string;
  peerManner: string;
  campusZone: string;
  recommendedSlot: string;
  appointmentTime: string;
  appointmentSpot: string;
  appointmentConfirmed: boolean;
  messages: ChatMessage[];
}

export const INITIAL_CHAT_THREADS: ChatThread[] = [
  {
    id: 'thread-drafting-kit',
    listingId: '11111111-1111-4111-8111-111111111106',
    listingTitle: '스테들러 전문가용 제도기 세트',
    listingPrice: 28000,
    listingImage: '/src/assets/images/drafting_kit_1796112668101.jpg',
    listingStatus: '예약중',
    peerName: '실내건축과 22 이*은',
    peerManner: '4.4 A+',
    campusZone: '도서관 앞 벤치',
    recommendedSlot: '내일(목) 12:10 ~ 13:00',
    appointmentTime: '목요일 12:30',
    appointmentSpot: '도서관 정문 CCTV 안심구역',
    appointmentConfirmed: true,
    messages: [
      {
        id: 'm1',
        sender: 'peer',
        text: '선배님 안녕하세요! 실내건축과 1학년인데 내일 7호관 수업 끝나고 바로 도서관 앞에서 거래 가능할까요?',
        time: '14:22',
      },
      {
        id: 'm2',
        sender: 'me',
        text: '네 좋아요! 내일 제도판이랑 컴퍼스 상태 꼼꼼히 확인시켜 드리고 넘겨드릴게요. 🙂',
        time: '14:23',
        read: true,
      },
    ],
  },
  {
    id: 'thread-java-book',
    listingId: '11111111-1111-4111-8111-111111111105',
    listingTitle: '2024 최신 개정판 자바 프로그래밍 실습 교재',
    listingPrice: 22000,
    listingImage: '/src/assets/images/java_textbook_open_1796112668988.jpg',
    listingStatus: '판매중',
    peerName: '항공기계과 21학번',
    peerManner: '4.35 A+',
    campusZone: '도서관 앞 벤치',
    recommendedSlot: '오늘 15:00 ~ 16:20',
    appointmentTime: '오늘 15:10',
    appointmentSpot: '도서관 앞 벤치 CCTV 안심구역',
    appointmentConfirmed: false,
    messages: [
      {
        id: 'm10',
        sender: 'peer',
        text: '안녕하세요! 자바 교재 족보 필기 포함해서 오늘 공강 시간에 직거래 가능해요.',
        time: '11:05',
      },
    ],
  },
];

export const BARCODE_BOOK_PRESETS = [
  {
    isbn: '9791156646123',
    title: '[인하공전 항공] 2학기 항공역학 교재 + 중간고사 족보',
    category: '전공서적·족보',
    price_krw: 22000,
    description:
      '항공기계과 2학년 2학기 전공 교재입니다. 샤프로 중요 공식 위주로만 깔끔히 필기되어 있어 공부하기 편하실 거예요! 중간고사 족보 정리 노트도 함께 드려요.',
  },
  {
    isbn: '9788968484698',
    title: '데이터베이스 배움터 (최신 개정판 · 연습문제 풀이집 포함)',
    category: '전공서적·족보',
    price_krw: 19000,
    description:
      '컴퓨터정보과 전공필수 교재입니다. SQL 실습 필기 노트 함께 드리며 낙서나 찢어진 페이지 없이 깨끗합니다.',
  },
];

export function formatKrw(price: number): string {
  return `${price.toLocaleString('ko-KR')}원`;
}

export function formatRelativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.max(0, Math.floor(diffMs / 60000));
  if (mins < 1) return '방금 전';
  if (mins < 60) return `${mins}분 전`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  return `${days}일 전`;
}
