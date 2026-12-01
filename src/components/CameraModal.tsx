import React, { useEffect, useRef, useState } from 'react';
import { Camera, RefreshCw, X, ImagePlus } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (blob: Blob, previewUrl: string) => void;
  onFallbackFileSelect: () => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture,
  onFallbackFileSelect,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [error, setError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      setIsReady(false);
      return;
    }

    let cancelled = false;
    async function startCamera() {
      setError(null);
      setIsReady(false);
      if (!navigator.mediaDevices?.getUserMedia) {
        setError('이 브라우저에서는 실시간 카메라 스트림을 지원하지 않습니다. 아래 앨범/카메라 파일 선택을 이용해 주세요.');
        return;
      }

      try {
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
        }
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          setIsReady(true);
        }
      } catch {
        setError('카메라 접근 권한이 거부되었거나 장치를 찾을 수 없습니다. 기기 카메라 앱이나 앨범 선택을 이용해 주세요.');
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, facingMode]);

  if (!isOpen) return null;

  const handleTakePhoto = () => {
    const video = videoRef.current;
    if (!video || !isReady) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 960;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const previewUrl = URL.createObjectURL(blob);
        onCapture(blob, previewUrl);
        onClose();
      },
      'image/jpeg',
      0.88
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="물품 사진 촬영"
    >
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-slate-950 text-white shadow-2xl border border-slate-800">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-indigo-400" />
            <span className="text-sm font-semibold">실시간 카메라 촬영</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full hover:bg-slate-800 text-slate-300 transition-colors"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="relative aspect-[4/3] bg-slate-900 flex items-center justify-center overflow-hidden">
          {error ? (
            <div className="p-6 text-center space-y-4">
              <p className="text-sm text-slate-300 leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onFallbackFileSelect();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors"
              >
                <ImagePlus className="w-4 h-4" />
                기기 카메라/앨범에서 선택하기
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-cover"
              />
              {!isReady && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80">
                  <span className="text-xs text-slate-300">카메라 연결 중...</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-4 border border-white/25 rounded-2xl" />
            </>
          )}
        </div>

        <div className="flex items-center justify-between px-6 py-4 bg-slate-950">
          <button
            type="button"
            onClick={() =>
              setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))
            }
            className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            전/후면 전환
          </button>

          <button
            type="button"
            disabled={!isReady || !!error}
            onClick={handleTakePhoto}
            className="w-14 h-14 rounded-full bg-white p-1 flex items-center justify-center disabled:opacity-40 active:scale-95 transition-transform"
            aria-label="사진 찍기"
          >
            <span className="w-full h-full rounded-full border-2 border-slate-900 bg-[#FF5A36]" />
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              onFallbackFileSelect();
            }}
            className="min-h-[44px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <ImagePlus className="w-3.5 h-3.5" />
            앨범
          </button>
        </div>
      </div>
    </div>
  );
};
