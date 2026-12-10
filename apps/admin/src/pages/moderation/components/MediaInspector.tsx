import { useEffect, useState } from 'react';
import {
  Eye,
  EyeOff,
  Flag,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ReportedPost } from '../../../data/mockAdminData';
import { Button, FormModal, cn } from '../../../design-system';

export interface MediaInspectorProps {
  report: ReportedPost;
}

function formatSeconds(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  return `${mins}:${String(rem).padStart(2, '0')}`;
}

export function MediaInspector({ report }: MediaInspectorProps) {
  const photos = report.mediaUrls.length > 0 ? report.mediaUrls : [report.photoUrl];
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [blurred, setBlurred] = useState(Boolean(report.sensitiveMedia));
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Interactive video review state
  const duration = report.videoDurationSec ?? 45;
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  // Reset local viewer state when navigating between reports
  useEffect(() => {
    setActivePhotoIndex(0);
    setBlurred(Boolean(report.sensitiveMedia));
    setLightboxOpen(false);
    setIsPlaying(false);
    setCurrentTime(0);
  }, [report.id, report.sensitiveMedia]);

  // Simulated playback clock for mock video inspection
  useEffect(() => {
    if (!isPlaying || report.contentType !== 'video') return;
    const interval = window.setInterval(() => {
      setCurrentTime((prev) => {
        if (prev + 1 >= duration) {
          setIsPlaying(false);
          return duration;
        }
        return prev + 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, duration, report.contentType]);

  const activePhotoUrl = photos[activePhotoIndex] ?? report.photoUrl;

  const blurOverlay = blurred && (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-text/45 backdrop-blur-md text-surface p-6 text-center">
      <EyeOff size={24} className="mb-2 opacity-90" aria-hidden="true" />
      <p className="text-small font-semibold">Sensitive or privacy-flagged media</p>
      <p className="text-xs text-surface/80 mt-1 max-w-xs">
        Blurred by default for moderator safety. Reveal when ready to inspect.
      </p>
      <Button
        variant="secondary"
        size="sm"
        leftIcon={<Eye size={14} aria-hidden="true" />}
        onClick={() => setBlurred(false)}
        className="mt-4"
      >
        Reveal media
      </Button>
    </div>
  );

  // 1. Video Review Player
  if (report.contentType === 'video') {
    const flaggedPercent =
      report.flaggedAtSec !== undefined
        ? Math.min(100, Math.max(0, (report.flaggedAtSec / duration) * 100))
        : null;

    return (
      <div className="mt-5 space-y-4">
        <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-text">
          <img
            src={report.photoUrl}
            alt={`Video frame for ${report.title}`}
            className={cn(
              'w-full h-[280px] sm:h-[320px] object-cover block transition-all duration-300',
              blurred ? 'blur-xl scale-105' : isPlaying ? 'brightness-95' : 'brightness-90',
            )}
          />

          {blurOverlay}

          {!blurred && (
            <>
              {/* Top metadata pill */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-text/75 text-surface px-3 py-1 text-xs font-semibold backdrop-blur-xs">
                  <span>{isPlaying ? 'Playing preview' : 'Paused'}</span>
                  <span className="opacity-70">·</span>
                  <span>{report.mediaDimensions ?? '1080×1920 · MP4'}</span>
                </span>
                {report.sensitiveMedia && (
                  <button
                    type="button"
                    onClick={() => setBlurred(true)}
                    className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-text/75 text-surface px-3 py-1 text-xs font-semibold hover:bg-text cursor-pointer"
                  >
                    <EyeOff size={12} aria-hidden="true" />
                    <span>Blur</span>
                  </button>
                )}
              </div>

              {/* Center Play/Pause button */}
              <button
                type="button"
                aria-label={isPlaying ? 'Pause video preview' : 'Play video preview'}
                onClick={() => {
                  if (currentTime >= duration) setCurrentTime(0);
                  setIsPlaying((prev) => !prev);
                }}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/90 text-surface shadow-lg hover:bg-primary transition-transform hover:scale-105 cursor-pointer"
              >
                {isPlaying ? (
                  <Pause size={22} aria-hidden="true" />
                ) : (
                  <Play size={22} className="translate-x-0.5" aria-hidden="true" />
                )}
              </button>

              {/* Bottom player controls */}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-text/90 via-text/70 to-transparent px-4 pt-6 pb-3 text-surface">
                <div className="relative flex items-center">
                  {flaggedPercent !== null && (
                    <span
                      title={`Flagged at ${report.flaggedAtLabel}`}
                      style={{ left: `${flaggedPercent}%` }}
                      className="pointer-events-none absolute -top-1.5 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-accent ring-2 ring-surface"
                    />
                  )}
                  <input
                    type="range"
                    aria-label="Video timeline"
                    min={0}
                    max={duration}
                    value={currentTime}
                    onChange={(e) => setCurrentTime(Number(e.target.value))}
                    className="w-full accent-accent cursor-pointer h-1.5"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 mt-2 text-xs">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        if (currentTime >= duration) setCurrentTime(0);
                        setIsPlaying((prev) => !prev);
                      }}
                      className="inline-flex items-center gap-1 font-semibold hover:underline cursor-pointer"
                    >
                      {isPlaying ? 'Pause' : 'Play'}
                    </button>
                    <span className="tabular-nums opacity-90">
                      {formatSeconds(currentTime)} / {report.videoDurationLabel ?? formatSeconds(duration)}
                    </span>
                  </div>

                  <button
                    type="button"
                    aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                    onClick={() => setIsMuted((m) => !m)}
                    className="p-1 rounded-lg hover:bg-surface/15 cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX size={15} aria-hidden="true" />
                    ) : (
                      <Volume2 size={15} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Flagged timestamp quick-jump bar */}
        {report.flaggedAtSec !== undefined && report.flaggedAtLabel && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent-soft px-4 py-3 text-small">
            <div className="flex items-center gap-2 text-accent-text font-semibold">
              <Flag size={15} aria-hidden="true" />
              <span>Reporter flagged moment at {report.flaggedAtLabel}</span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setBlurred(false);
                setCurrentTime(report.flaggedAtSec ?? 0);
                setIsPlaying(false);
              }}
            >
              Jump to {report.flaggedAtLabel}
            </Button>
          </div>
        )}
      </div>
    );
  }

  // 2. Photo Gallery Inspector
  if (report.contentType === 'photo') {
    return (
      <div className="mt-5 space-y-3">
        <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-canvas">
          <img
            src={activePhotoUrl}
            alt={`Reported photo ${activePhotoIndex + 1} of ${photos.length} for ${report.placeName}`}
            className={cn(
              'w-full h-[280px] sm:h-[320px] object-cover block transition-all duration-300',
              blurred && 'blur-xl scale-105',
            )}
          />
          {blurOverlay}

          {!blurred && (
            <div className="absolute top-3 right-3 flex items-center gap-2">
              {report.sensitiveMedia && (
                <button
                  type="button"
                  onClick={() => setBlurred(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-text/75 text-surface px-3 py-1.5 text-xs font-semibold hover:bg-text cursor-pointer"
                >
                  <EyeOff size={13} aria-hidden="true" />
                  <span>Blur</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-text/75 text-surface px-3 py-1.5 text-xs font-semibold hover:bg-text cursor-pointer"
              >
                <Maximize2 size={13} aria-hidden="true" />
                <span>Inspect full size</span>
              </button>
            </div>
          )}
        </div>

        {/* Thumbnail strip for multi-photo reports */}
        {photos.length > 1 && (
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {photos.map((url, idx) => (
              <button
                key={`${url}-${idx}`}
                type="button"
                onClick={() => setActivePhotoIndex(idx)}
                className={cn(
                  'relative overflow-hidden rounded-xl border-2 shrink-0 cursor-pointer transition-all',
                  idx === activePhotoIndex
                    ? 'border-primary ring-2 ring-primary/20'
                    : 'border-transparent opacity-75 hover:opacity-100',
                )}
                aria-label={`Select photo ${idx + 1}`}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${idx + 1}`}
                  className={cn(
                    'w-20 h-14 object-cover block',
                    blurred && 'blur-sm',
                  )}
                />
                <span className="absolute bottom-1 right-1 rounded bg-text/75 px-1.5 py-0.5 text-[10px] font-semibold text-surface">
                  #{idx + 1}
                </span>
              </button>
            ))}
          </div>
        )}

        {report.mediaDimensions && (
          <p className="text-xs text-secondary">{report.mediaDimensions}</p>
        )}

        <FormModal
          open={lightboxOpen}
          title={`${report.title} — Photo ${activePhotoIndex + 1} of ${photos.length}`}
          description={`${report.placeName} · ${report.mediaDimensions ?? 'Uploaded photo'}`}
          onClose={() => setLightboxOpen(false)}
        >
          <div className="overflow-hidden rounded-2xl border border-border-subtle">
            <img
              src={activePhotoUrl}
              alt={`Full size view of photo ${activePhotoIndex + 1}`}
              className="w-full max-h-[60vh] object-contain bg-canvas block"
            />
          </div>
        </FormModal>
      </div>
    );
  }

  // 3. Standard Post Inspector
  return (
    <div className="mt-5">
      <div className="relative overflow-hidden rounded-2xl border border-border-subtle">
        <img
          src={report.photoUrl}
          alt={`Photo attached to ${report.placeName} experience`}
          className={cn(
            'w-full h-[260px] sm:h-[300px] object-cover block',
            blurred && 'blur-xl scale-105',
          )}
        />
        {blurOverlay}
      </div>
    </div>
  );
}
