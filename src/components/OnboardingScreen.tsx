import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  Mail,
  Hash,
  Lock,
  ArrowRight,
  Camera,
  CheckCircle2,
  BookmarkCheck,
} from 'lucide-react';

interface OnboardingScreenProps {
  onComplete: (studentInfo: {
    studentId: string;
    department: string;
    sellerLabel: string;
    nickname: string;
  }) => void;
  onBrowseDemo: () => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  onComplete,
  onBrowseDemo,
}) => {
  const [authTab, setAuthTab] = useState<'email' | 'card'>('email');
  const [studentId, setStudentId] = useState('202412345');
  const [department, setDepartment] = useState('컴퓨터정보과');
  const [code, setCode] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [sentHint, setSentHint] = useState('인증번호가 발송되었습니다 (테스트 코드: 202412)');
  const [cardPreview, setCardPreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [secondsLeft]);

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleResend = () => {
    setSecondsLeft(180);
    setSentHint('새 인증번호(202412)가 웹메일로 재전송되었습니다.');
    setErrorMsg(null);
  };

  const handleCardFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCardPreview(url);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (authTab === 'email') {
      if (studentId.trim().length < 5) {
        setErrorMsg('학번(5자리 이상)을 입력해 주세요.');
        return;
      }
      if (code.trim().length > 0 && code.trim().length < 6) {
        setErrorMsg('6자리 인증번호를 입력해 주세요.');
        return;
      }
    } else if (!cardPreview) {
      setErrorMsg('모바일 학생증 캡처 이미지를 선택하거나 촬영해 주세요.');
      return;
    }

    const yearSuffix = studentId.trim().slice(2, 4) || '24';
    onComplete({
      studentId: studentId.trim() || '202412345',
      department,
      sellerLabel: `${department} ${yearSuffix}학번`,
      nickname: '비행기날다',
    });
  };

  return (
    <div className="min-h-screen bg-[#F5F6FA] flex flex-col justify-center py-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md lg:max-w-5xl mx-auto lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
        {/* Left column on desktop / Top header + trust card on mobile */}
        <div className="lg:col-span-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#4338CA] flex items-center justify-center text-white shadow-sm">
                <BookmarkCheck className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xl font-extrabold tracking-tight text-slate-900">
                  InhaTC <span className="text-[#4338CA]">Market</span>
                </div>
                <p className="text-xs text-slate-500">인하공업전문대학 캠퍼스 마켓</p>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 text-[#4338CA] text-xs font-semibold whitespace-nowrap shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
              학우 전용
            </span>
          </div>

          {/* Campus Trust Hero Card */}
          <div className="rounded-3xl bg-[#EEF1FE] p-6 flex items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="text-xs font-bold tracking-wider text-[#4338CA]">
                CAMPUS TRUST
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug text-balance">
                100% 인하공전 학우 인증 캠퍼스 마켓
              </h1>
            </div>
            <div className="w-20 h-20 rounded-full bg-indigo-200/60 flex items-center justify-center shrink-0">
              <div className="w-11 h-11 rounded-xl bg-[#4338CA] text-white flex items-center justify-center shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
            </div>
          </div>

          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            안전한 거래를 위해 학교 웹메일(
            <span className="font-semibold text-[#4338CA]">@itc.ac.kr</span>)
            또는 모바일 학생증으로 30초 만에 인증하세요.
          </p>

          <div className="hidden lg:flex items-center gap-6 pt-2 text-xs text-slate-500">
            <span>학내 CCTV 4개 안심구역</span>
            <span aria-hidden="true">·</span>
            <span>공강 시간표 자동 매칭</span>
            <span aria-hidden="true">·</span>
            <span>전공서적 바코드 등록</span>
          </div>
        </div>

        {/* Right column: Verification Form */}
        <div className="lg:col-span-6 mt-6 lg:mt-0">
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl bg-white p-5 sm:p-7 shadow-sm border border-slate-200/70 space-y-5"
          >
            {/* Tabs */}
            <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#EEF1FE]">
              <button
                type="button"
                onClick={() => {
                  setAuthTab('email');
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                  authTab === 'email'
                    ? 'bg-[#4338CA] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                학교 웹메일 인증
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthTab('card');
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                  authTab === 'card'
                    ? 'bg-[#4338CA] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                모바일 학생증 캡처
              </button>
            </div>

            {authTab === 'email' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    학과 선택
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full h-11 rounded-xl bg-[#F4F6FB] border border-slate-200 px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4338CA]"
                  >
                    <option value="컴퓨터정보과">컴퓨터정보과</option>
                    <option value="항공기계과">항공기계과</option>
                    <option value="항공정비과">항공정비과</option>
                    <option value="실내건축과">실내건축과</option>
                    <option value="기계과">기계과</option>
                    <option value="전기과">전기과</option>
                    <option value="항공운항과">항공운항과</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    학번 및 학교 웹메일
                  </label>
                  <div className="flex items-center rounded-xl bg-[#F4F6FB] border border-slate-200 px-3.5 h-12 focus-within:ring-2 focus-within:ring-[#4338CA]">
                    <Mail className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      placeholder="202412345"
                      className="w-full bg-transparent text-sm text-slate-900 focus:outline-none tabular-nums"
                    />
                    <span className="text-sm font-semibold text-[#4338CA] ml-2 shrink-0">
                      @itc.ac.kr
                    </span>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700">
                      인증번호 6자리
                    </label>
                    <button
                      type="button"
                      onClick={() => setCode('202412')}
                      className="text-xs font-medium text-[#4338CA] hover:underline"
                    >
                      테스트 번호 자동입력
                    </button>
                  </div>
                  <div className="flex items-center rounded-xl bg-[#F4F6FB] border border-slate-200 px-3.5 h-12 focus-within:ring-2 focus-within:ring-[#4338CA]">
                    <Hash className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                      placeholder="인증번호 입력 (미입력 시 즉시 체험)"
                      className="w-full bg-transparent text-sm text-slate-900 focus:outline-none tabular-nums"
                    />
                    <span className="text-xs font-semibold text-[#4338CA] tabular-nums mr-2.5 shrink-0">
                      {formatTimer(secondsLeft)}
                    </span>
                    <button
                      type="button"
                      onClick={handleResend}
                      className="px-2.5 py-1.5 rounded-lg bg-[#E4E7FE] hover:bg-indigo-200 text-[#4338CA] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors"
                    >
                      재전송
                    </button>
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">{sentHint}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleCardFile}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full rounded-2xl border-2 border-dashed border-indigo-200 bg-[#F4F6FB] hover:bg-indigo-50/70 p-6 flex flex-col items-center justify-center gap-2.5 transition-colors"
                >
                  {cardPreview ? (
                    <>
                      <img
                        src={cardPreview}
                        alt="모바일 학생증 미리보기"
                        className="w-40 h-28 object-cover rounded-xl shadow-sm"
                      />
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="w-4 h-4" />
                        인하공전 모바일 학생증 인식 완료
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-[#4338CA] flex items-center justify-center">
                        <Camera className="w-6 h-6" />
                      </div>
                      <div className="text-sm font-semibold text-slate-800">
                        모바일 학생증 촬영 또는 캡처 업로드
                      </div>
                      <p className="text-xs text-slate-500">
                        학번과 재학 상태만 확인 후 이미지가 즉시 파기됩니다
                      </p>
                    </>
                  )}
                </button>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {errorMsg}
              </div>
            )}

            {/* Security notice */}
            <div className="flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed pt-1">
              <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                입력된 학생 정보는 암호화 검증 후 즉시 파기되며 절대 외부에 저장되지 않습니다.
              </span>
            </div>

            {/* Primary CTA */}
            <button
              type="submit"
              className="w-full h-13 rounded-2xl bg-[#FF5A36] hover:bg-[#F04B27] active:scale-[0.99] text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 transition-all cursor-pointer"
            >
              <span>인하공전 학우 인증하고 시작하기</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <div className="text-center">
              <button
                type="button"
                onClick={onBrowseDemo}
                className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4 py-1"
              >
                인증 없이 캠퍼스 피드 먼저 둘러보기
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
