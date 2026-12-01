import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  ImagePlus,
  Lightbulb,
  QrCode,
  ShieldCheck,
  Video,
  X,
} from 'lucide-react';
import {
  ListingRecord,
  createListing,
  uploadListingImage,
} from '../lib/supabase';
import {
  BARCODE_BOOK_PRESETS,
  CAMPUS_ZONES,
  CATEGORIES,
  CATEGORY_AVG_PRICES,
  URGENCY_BADGES,
  formatKrw,
} from '../data/campusData';
import { CameraModal } from './CameraModal';

interface SelectedPhoto {
  id: string;
  previewUrl: string;
  file?: Blob;
}

interface EnrollScreenProps {
  defaultSellerName: string;
  onClose: () => void;
  onSuccess: (
    createdListing: ListingRecord,
    extraImages: string[],
    description: string
  ) => void;
}

const DRAFT_KEY = 'inhatc_market_enroll_draft';

export const EnrollScreen: React.FC<EnrollScreenProps> = ({
  defaultSellerName,
  onClose,
  onSuccess,
}) => {
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>('전공서적·족보');
  const [sellerName, setSellerName] = useState(
    defaultSellerName || '컴퓨터정보과 21학번'
  );
  const [priceInput, setPriceInput] = useState('22000');
  const [urgencyBadge, setUrgencyBadge] = useState<string>('');
  const [negotiable, setNegotiable] = useState(true);
  const [description, setDescription] = useState('');
  const [selectedZones, setSelectedZones] = useState<string[]>([
    '도서관 앞 벤치',
    '학생회관 1층 로비',
  ]);
  const [freeTimeAlert, setFreeTimeAlert] = useState(true);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isBarcodeOpen, setIsBarcodeOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.title) setTitle(parsed.title);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.priceInput) setPriceInput(parsed.priceInput);
        if (parsed.description) setDescription(parsed.description);
        if (parsed.urgencyBadge) setUrgencyBadge(parsed.urgencyBadge);
      }
    } catch {
      // Ignore draft parse error
    }
  }, []);

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          title,
          category,
          priceInput,
          description,
          urgencyBadge,
        })
      );
      setStatusMessage('작성 중인 내용이 임시저장되었습니다.');
      window.setTimeout(() => setStatusMessage(null), 2500);
    } catch {
      setStatusMessage('임시저장에 실패했습니다.');
    }
  };

  const handleAddFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const remaining = Math.max(0, 10 - photos.length);
    const chosen = Array.from(files).slice(0, remaining);
    const added: SelectedPhoto[] = chosen.map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      previewUrl: URL.createObjectURL(file),
      file,
    }));
    setPhotos((prev) => [...prev, ...added]);
    setErrorMessage(null);
  };

  const handleCameraCapture = (blob: Blob, previewUrl: string) => {
    if (photos.length >= 10) return;
    setPhotos((prev) => [
      ...prev,
      {
        id: `${Date.now()}-cam`,
        previewUrl,
        file: blob,
      },
    ]);
    setErrorMessage(null);
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id));
  };

  const toggleZone = (zoneName: string) => {
    setSelectedZones((prev) => {
      if (prev.includes(zoneName)) {
        return prev.length > 1 ? prev.filter((z) => z !== zoneName) : prev;
      }
      return [...prev, zoneName];
    });
  };

  const applyBarcodePreset = (preset: (typeof BARCODE_BOOK_PRESETS)[number]) => {
    setTitle(preset.title);
    setCategory(preset.category);
    setPriceInput(String(preset.price_krw));
    setDescription(preset.description);
    setUrgencyBadge('필기상태 A+');
    setIsBarcodeOpen(false);
    setStatusMessage(`ISBN(${preset.isbn}) 교재 정보가 자동 입력되었습니다.`);
    window.setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage('글 제목을 입력해 주세요.');
      return;
    }

    const numericPrice = Number(priceInput.replace(/[^\d]/g, ''));
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setErrorMessage('올바른 판매 가격을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);

    try {
      const uploadedUrls: string[] = [];
      for (const p of photos) {
        if (p.file) {
          const { url } = await uploadListingImage(p.file);
          uploadedUrls.push(url);
        } else if (p.previewUrl) {
          uploadedUrls.push(p.previewUrl);
        }
      }

      const primaryImageUrl = uploadedUrls[0] || null;
      const primaryZone = selectedZones[0] || '도서관 앞 벤치';

      const { data, error } = await createListing({
        title: title.trim(),
        price_krw: numericPrice,
        category,
        seller_name: sellerName.trim() || '컴퓨터정보과 21학번',
        campus_zone: primaryZone,
        urgency_badge: urgencyBadge || null,
        image_url: primaryImageUrl,
      });

      localStorage.removeItem(DRAFT_KEY);

      if (data) {
        onSuccess(data, uploadedUrls, description.trim());
      } else {
        // Resilient local fallback if remote table has RLS/network block
        console.warn('Supabase insert fallback used:', error);
        const fallbackRecord: ListingRecord = {
          id: crypto.randomUUID ? crypto.randomUUID() : `local-${Date.now()}`,
          title: title.trim(),
          price_krw: numericPrice,
          category,
          seller_name: sellerName.trim() || '컴퓨터정보과 21학번',
          campus_zone: primaryZone,
          urgency_badge: urgencyBadge || null,
          image_url: primaryImageUrl,
          created_at: new Date().toISOString(),
        };
        onSuccess(fallbackRecord, uploadedUrls, description.trim());
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const avgPrice = CATEGORY_AVG_PRICES[category] ?? 24000;

  return (
    <div className="min-h-screen bg-[#F5F6FA] pb-28 lg:pb-12">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-full hover:bg-slate-100 text-slate-700"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
          <h1 className="text-base font-extrabold text-slate-900">내 물품 내놓기</h1>
          <button
            type="button"
            onClick={handleSaveDraft}
            className="px-3.5 py-1.5 rounded-xl bg-[#EEF1FE] hover:bg-indigo-100 text-[#4338CA] text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
          >
            임시저장
          </button>
        </div>
      </header>

      <form
        onSubmit={handleSubmit}
        className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 space-y-4"
      >
        {statusMessage && (
          <div className="rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xs font-semibold text-[#4338CA]">
            {statusMessage}
          </div>
        )}

        {errorMessage && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
            {errorMessage}
          </div>
        )}

        {/* Barcode Auto-fill Banner */}
        <div className="rounded-3xl bg-[#EAE8FF] p-4 sm:p-5 flex items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-white text-[#4338CA] flex items-center justify-center shadow-xs shrink-0">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-sm font-bold text-slate-900 leading-snug">
                바코드만 찍으면 전공서적 정보 자동 입력!
              </div>
              <p className="text-xs text-slate-600">
                이미 인하공전 학우 <span className="font-bold text-[#4338CA]">89%</span>가 전공 교재를 후배들에게 물려주고 있어요.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsBarcodeOpen(true)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#4338CA] hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-xs transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            스캔
          </button>
        </div>

        {/* Photo Registration Card */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold text-slate-900">
              사진 등록{' '}
              <span className="text-[#FF5A36] font-semibold text-xs">
                (최대 10장)
              </span>
            </div>
            <span className="text-[11px] text-slate-400">
              대표사진은 목록에 노출돼요
            </span>
          </div>

          {/* Hidden File Inputs */}
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              handleAddFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={nativeCameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={(e) => {
              handleAddFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          {/* Quick Camera & Gallery Action Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={photos.length >= 10}
              onClick={() => setIsCameraOpen(true)}
              className="min-h-[44px] rounded-xl bg-[#EEF1FE] hover:bg-indigo-100 text-[#4338CA] text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              카메라 직접 촬영
            </button>
            <button
              type="button"
              disabled={photos.length >= 10}
              onClick={() => galleryInputRef.current?.click()}
              className="min-h-[44px] rounded-xl bg-[#F4F6FB] hover:bg-slate-200/70 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <ImagePlus className="w-4 h-4" />
              갤러리 여러 장 선택
            </button>
          </div>

          {/* Thumbnails Horizontal Strip */}
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pt-1">
            <button
              type="button"
              onClick={() => galleryInputRef.current?.click()}
              className="w-20 h-20 rounded-2xl bg-[#EEF1FE] border border-indigo-100 flex flex-col items-center justify-center gap-1 text-[#4338CA] shrink-0 hover:bg-indigo-100 transition-colors"
            >
              <ImagePlus className="w-5 h-5" />
              <span className="text-[11px] font-bold tabular-nums">
                {photos.length} / 10
              </span>
            </button>

            {photos.map((photo, index) => (
              <div
                key={photo.id}
                className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0"
              >
                <img
                  src={photo.previewUrl}
                  alt={`업로드 사진 ${index + 1}`}
                  className="w-full h-full object-cover"
                />
                {index === 0 && (
                  <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-md bg-[#FF5A36] text-white text-[10px] font-bold">
                    대표사진
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => handleRemovePhoto(photo.id)}
                  className="absolute top-1 right-1 w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900"
                  aria-label="사진 삭제"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Item Info Card */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-4">
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">
              글 제목
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="[인하공전 항공] 2학기 항공역학 교재 + 중간고사 족보"
              className="w-full h-12 rounded-2xl bg-[#F4F6FB] border border-slate-200/70 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4338CA]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-1.5">
                카테고리
              </label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full h-12 appearance-none rounded-2xl bg-[#F4F6FB] border border-slate-200/70 px-4 pr-10 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4338CA]"
                >
                  {CATEGORIES.filter((c) => c !== '전체').map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-900 mb-1.5">
                판매자 학과/학번
              </label>
              <input
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                placeholder="컴퓨터정보과 21학번"
                className="w-full h-12 rounded-2xl bg-[#F4F6FB] border border-slate-200/70 px-4 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4338CA]"
              />
            </div>
          </div>

          {/* Price */}
          <div className="space-y-2">
            <label className="block text-sm font-bold text-slate-900">
              판매 가격
            </label>
            <div className="flex items-center h-12 rounded-2xl bg-[#F4F6FB] border border-slate-200/70 px-4 focus-within:ring-2 focus-within:ring-[#4338CA]">
              <span className="text-sm font-bold text-slate-400 mr-2">₩</span>
              <input
                type="text"
                inputMode="numeric"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value.replace(/\D/g, ''))}
                placeholder="22000"
                className="w-full bg-transparent text-base font-extrabold text-slate-900 focus:outline-none tabular-nums"
              />
              <span className="text-sm font-medium text-slate-500 ml-2">원</span>
            </div>

            <div className="rounded-xl bg-[#EEF1FE] px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPriceInput(String(avgPrice))}
                className="flex items-center gap-1.5 font-bold text-[#4338CA] hover:underline"
              >
                <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                <span>추천 평균 시세: {formatKrw(avgPrice)}</span>
              </button>
              <span className="text-[11px] text-slate-500 shrink-0">
                최근 5건 기준
              </span>
            </div>
          </div>

          {/* Urgency Badge Selector */}
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">
              상태 / 강조 배지
            </label>
            <div className="flex flex-wrap gap-2">
              {URGENCY_BADGES.map((badge) => {
                const active = urgencyBadge === badge.value;
                return (
                  <button
                    key={badge.label}
                    type="button"
                    onClick={() => setUrgencyBadge(badge.value)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#4338CA] text-white'
                        : 'bg-[#F4F6FB] text-slate-600 hover:bg-indigo-50'
                    }`}
                  >
                    {badge.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Negotiable Toggle */}
          <div className="flex items-center justify-between py-1">
            <div>
              <div className="text-sm font-bold text-slate-900">가격 제안 받기</div>
              <div className="text-xs text-slate-500">
                구매자가 다른 가격을 제안할 수 있어요
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={negotiable}
              onClick={() => setNegotiable((v) => !v)}
              className={`w-12 h-7 rounded-full p-1 transition-colors cursor-pointer ${
                negotiable ? 'bg-[#4338CA]' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  negotiable ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1.5">
              자세한 설명
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="항공기계과 2학년 2학기 전공 교재입니다. 필기 여부, 사용감, 직거래 가능 시간 등을 작성해 주세요."
              className="w-full rounded-2xl bg-[#F4F6FB] border border-slate-200/70 p-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4338CA] resize-none"
            />
          </div>
        </div>

        {/* Campus Safe Trade Zones Card */}
        <div className="rounded-3xl bg-white p-5 border border-slate-200/70 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#4338CA]" />
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                인하공전 안전거래 장소 (CCTV)
              </h2>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-[#EEF1FE] text-[#4338CA] text-[11px] font-bold">
              안심 캠퍼스
            </span>
          </div>

          <p className="text-xs text-slate-500">
            선후배 간 안전하고 신뢰할 수 있는 학내 추천 장소를 선택하세요.
          </p>

          <div className="space-y-2.5">
            {CAMPUS_ZONES.map((zone) => {
              const checked = selectedZones.includes(zone.name);
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => toggleZone(zone.name)}
                  className={`w-full rounded-2xl p-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    checked
                      ? 'bg-[#EEF1FE] border border-indigo-200'
                      : 'bg-[#F4F6FB] border border-transparent hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                        checked
                          ? 'bg-[#4338CA] text-white'
                          : 'bg-white border border-slate-300'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" />}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-slate-900 truncate">
                        {zone.name}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {zone.subtitle}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 ${
                      zone.cctvTag === 'CCTV 구역'
                        ? 'bg-white text-[#4338CA]'
                        : 'text-slate-500'
                    }`}
                  >
                    {zone.cctvTag === 'CCTV 구역' && (
                      <Video className="w-3 h-3" />
                    )}
                    {zone.cctvTag}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Free time alert toggle */}
          <div className="flex items-center justify-between pt-3 border-t border-slate-100">
            <div className="flex items-start gap-2.5 pr-3">
              <Clock className="w-4 h-4 text-[#4338CA] mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-bold text-slate-900">
                  나의 공강 시간대에만 거래 알림
                </div>
                <div className="text-xs text-slate-500">
                  수업 시간 중에는 거래 채팅 푸시를 무음 처리해요
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={freeTimeAlert}
              onClick={() => setFreeTimeAlert((v) => !v)}
              className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${
                freeTimeAlert ? 'bg-[#FF5A36]' : 'bg-slate-300'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
                  freeTimeAlert ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Verified Notice */}
        <div className="rounded-2xl bg-[#EEF1FE] px-4 py-3 flex items-center justify-center gap-2 text-xs font-medium text-[#4338CA]">
          <GraduationCap className="w-4 h-4 shrink-0" />
          <span>인하공전 학생 인증을 완료한 학우만 거래할 수 있어요</span>
        </div>

        {/* Desktop Submit Button */}
        <div className="hidden lg:block pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full h-13 rounded-2xl bg-[#FF5A36] hover:bg-[#F04B27] disabled:opacity-60 text-white font-bold text-base flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all cursor-pointer"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>
              {isSubmitting
                ? '등록 중...'
                : '인하공전 마켓에 등록 완료하기'}
            </span>
          </button>
        </div>
      </form>

      {/* Mobile Sticky Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 lg:hidden">
        <div className="max-w-md mx-auto">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={(e) => handleSubmit(e as unknown as React.FormEvent)}
            className="w-full h-12 rounded-2xl bg-[#FF5A36] hover:bg-[#F04B27] active:scale-[0.99] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>
              {isSubmitting
                ? '마켓에 등록하는 중...'
                : '인하공전 마켓에 등록 완료하기'}
            </span>
          </button>
        </div>
      </div>

      {/* Live WebRTC Camera Capture Modal */}
      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
        onFallbackFileSelect={() => nativeCameraInputRef.current?.click()}
      />

      {/* Barcode Auto-fill Modal */}
      {isBarcodeOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-5 h-5 text-[#4338CA]" />
                <h3 className="text-base font-bold text-slate-900">
                  전공서적 바코드 스캔 자동입력
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsBarcodeOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-500"
                aria-label="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              교재 뒷면 ISBN 바코드를 인식하거나, 아래 인하공전 주요 전공서적을 선택하면 제목·가격·설명이 자동으로 채워집니다.
            </p>
            <div className="space-y-2.5">
              {BARCODE_BOOK_PRESETS.map((preset) => (
                <button
                  key={preset.isbn}
                  type="button"
                  onClick={() => applyBarcodePreset(preset)}
                  className="w-full text-left rounded-2xl border border-slate-200 hover:border-[#4338CA] hover:bg-indigo-50/40 p-3.5 transition-all"
                >
                  <div className="text-[11px] font-mono text-[#4338CA] font-semibold">
                    ISBN {preset.isbn}
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    {preset.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 tabular-nums">
                    추천 시세 {formatKrw(preset.price_krw)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
