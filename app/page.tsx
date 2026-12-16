"use client";

import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { CameraViewfinder } from "@/components/CameraViewfinder";
import { ExposureSidebar } from "@/components/ExposureSidebar";
import {
  HistoryDrawer,
  type SavedStripItem,
} from "@/components/HistoryDrawer";
import { Navbar } from "@/components/Navbar";
import { StripEditor } from "@/components/StripEditor";
import { playCountdownTick, playShutterSound } from "@/lib/photobooth/audio";
import {
  CAPTION_FONTS,
  FILTERS,
  FRAMES,
  LAYOUTS,
  type AspectRatioMode,
  type FilterOption,
  type FontOption,
  type FrameOption,
  type LayoutOption,
  type PlacedSticker,
} from "@/lib/photobooth/presets";
import type { CustomFrameOverride } from "@/lib/photobooth/renderer";

const HISTORY_STORAGE_KEY = "atelierbooth_history_v1";
const EMPTY_HISTORY: SavedStripItem[] = [];
const historyListeners = new Set<() => void>();
let cachedHistoryRaw: string | null = null;
let cachedHistoryList: SavedStripItem[] = EMPTY_HISTORY;

function subscribeHistory(listener: () => void) {
  historyListeners.add(listener);
  return () => {
    historyListeners.delete(listener);
  };
}

function getHistorySnapshot(): SavedStripItem[] {
  if (typeof window === "undefined") return EMPTY_HISTORY;
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (raw === cachedHistoryRaw) return cachedHistoryList;
    cachedHistoryRaw = raw;
    if (!raw) {
      cachedHistoryList = EMPTY_HISTORY;
      return cachedHistoryList;
    }
    const parsed = JSON.parse(raw);
    cachedHistoryList = Array.isArray(parsed)
      ? (parsed as SavedStripItem[])
      : EMPTY_HISTORY;
    return cachedHistoryList;
  } catch {
    return EMPTY_HISTORY;
  }
}

function getServerHistorySnapshot(): SavedStripItem[] {
  return EMPTY_HISTORY;
}

function writeHistorySnapshot(next: SavedStripItem[]) {
  cachedHistoryList = next;
  try {
    const serialized = JSON.stringify(next);
    cachedHistoryRaw = serialized;
    localStorage.setItem(HISTORY_STORAGE_KEY, serialized);
  } catch {
    // Storage quota exceeded: keep cached in-memory snapshot intact
  }
  historyListeners.forEach((listener) => listener());
}

export default function PhotoboothPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [viewMode, setViewMode] = useState<"camera" | "editor">("camera");
  const [hasCamera, setHasCamera] = useState<boolean>(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [aspectMode, setAspectMode] = useState<AspectRatioMode>("portrait");
  const [activeLayout, setActiveLayout] = useState<LayoutOption>(LAYOUTS[0]);

  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [zoom, setZoom] = useState<1 | 1.25 | 1.5>(1);
  const [timerSeconds, setTimerSeconds] = useState<3 | 5 | 10>(3);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [fillLight, setFillLight] = useState<boolean>(false);

  const [photos, setPhotos] = useState<string[]>([]);
  const [retakeSlot, setRetakeSlot] = useState<number | null>(null);
  const [returnToEditorOnRetake, setReturnToEditorOnRetake] =
    useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [flash, setFlash] = useState<boolean>(false);

  const [selectedFilter, setSelectedFilter] = useState<FilterOption>(
    FILTERS[0]
  );
  const [selectedFrame, setSelectedFrame] = useState<FrameOption>(FRAMES[1]);
  const [customBg, setCustomBg] = useState<CustomFrameOverride | null>(null);
  const [caption, setCaption] = useState<string>("STUDIO ARCHIVE");
  const [selectedFont, setSelectedFont] = useState<FontOption>(
    CAPTION_FONTS[0]
  );
  const [showDate, setShowDate] = useState<boolean>(true);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);

  const historyItems = useSyncExternalStore(
    subscribeHistory,
    getHistorySnapshot,
    getServerHistorySnapshot
  );
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);

  const persistHistory = useCallback((next: SavedStripItem[]) => {
    writeHistorySnapshot(next);
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (viewMode !== "camera") {
      stopCamera();
      return;
    }

    let cancelled = false;

    const initCamera = async () => {
      stopCamera();
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("MediaDevices unavailable");
        }
        const constraints: MediaStreamConstraints = {
          video: {
            facingMode,
            width: { ideal: aspectMode === "portrait" ? 960 : 1280 },
            height: { ideal: aspectMode === "portrait" ? 1280 : 960 },
          },
          audio: false,
        };
        const newStream = await navigator.mediaDevices.getUserMedia(constraints);
        if (cancelled) {
          newStream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = newStream;
        setHasCamera(true);
        if (videoRef.current) {
          videoRef.current.srcObject = newStream;
        }
      } catch {
        if (!cancelled) {
          setHasCamera(false);
        }
      }
    };

    void initCamera();

    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [viewMode, facingMode, aspectMode, stopCamera]);

  const captureSingleShot = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return null;

    const targetRatio = aspectMode === "portrait" ? 3 / 4 : 4 / 3;
    const videoRatio = video.videoWidth / video.videoHeight;

    let sx = 0;
    let sy = 0;
    let sWidth = video.videoWidth;
    let sHeight = video.videoHeight;

    if (videoRatio > targetRatio) {
      sWidth = video.videoHeight * targetRatio;
      sx = (video.videoWidth - sWidth) / 2;
    } else if (videoRatio < targetRatio) {
      sHeight = video.videoWidth / targetRatio;
      sy = (video.videoHeight - sHeight) / 2;
    }

    // Apply digital zoom around center to match viewfinder preview
    if (zoom > 1) {
      const zoomedW = sWidth / zoom;
      const zoomedH = sHeight / zoom;
      sx += (sWidth - zoomedW) / 2;
      sy += (sHeight - zoomedH) / 2;
      sWidth = zoomedW;
      sHeight = zoomedH;
    }

    const outWidth = aspectMode === "portrait" ? 780 : 1040;
    const outHeight = aspectMode === "portrait" ? 1040 : 780;

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = outWidth;
    tempCanvas.height = outHeight;
    const ctx = tempCanvas.getContext("2d");
    if (!ctx) return null;

    if (isMirrored) {
      ctx.translate(tempCanvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, sx, sy, sWidth, sHeight, 0, 0, outWidth, outHeight);

    playShutterSound(soundEnabled);
    setFlash(true);
    setTimeout(() => setFlash(false), 160);

    return tempCanvas.toDataURL("image/png");
  }, [aspectMode, isMirrored, zoom, soundEnabled]);

  const runCountdown = useCallback(async () => {
    for (let count: number = timerSeconds; count > 0; count--) {
      setCountdown(count);
      playCountdownTick(soundEnabled, count === 1);
      await new Promise((res) => setTimeout(res, 1000));
    }
    setCountdown(null);
  }, [timerSeconds, soundEnabled]);

  const startPhotoboothSession = useCallback(async () => {
    if (isCapturing || !hasCamera) return;
    setIsCapturing(true);

    // Single-slot retake mode
    if (retakeSlot !== null) {
      await runCountdown();
      const imgData = captureSingleShot();
      if (imgData) {
        setPhotos((prev) => {
          const next = [...prev];
          next[retakeSlot] = imgData;
          return next;
        });
      }
      const shouldReturn = returnToEditorOnRetake;
      setRetakeSlot(null);
      setReturnToEditorOnRetake(false);
      setIsCapturing(false);
      if (shouldReturn) {
        setViewMode("editor");
      }
      return;
    }

    // Normal capture (either fresh or topping up remaining slots)
    const targetCount = activeLayout.shotCount;
    const baseList =
      photos.length >= targetCount ? [] : [...photos];
    if (photos.length >= targetCount) {
      setPhotos([]);
    }

    const startIndex = baseList.length;
    const workingList = [...baseList];

    for (let shot = startIndex; shot < targetCount; shot++) {
      await runCountdown();
      const imgData = captureSingleShot();
      if (imgData) {
        workingList.push(imgData);
        setPhotos([...workingList]);
      }

      if (shot < targetCount - 1) {
        await new Promise((res) => setTimeout(res, 800));
      }
    }

    setIsCapturing(false);
    if (workingList.length >= targetCount) {
      setViewMode("editor");
    }
  }, [
    isCapturing,
    hasCamera,
    retakeSlot,
    returnToEditorOnRetake,
    activeLayout.shotCount,
    photos,
    runCountdown,
    captureSingleShot,
  ]);

  // Spacebar shortcut in camera mode
  useEffect(() => {
    if (viewMode !== "camera") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space") return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "BUTTON" ||
        target?.isContentEditable
      ) {
        return;
      }
      e.preventDefault();
      startPhotoboothSession();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, startPhotoboothSession]);

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const targetCount = activeLayout.shotCount;
    const loadedImages: string[] = [];
    const maxFiles = Math.min(files.length, targetCount);

    for (let i = 0; i < maxFiles; i++) {
      const reader = new FileReader();
      const dataUrl = await new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(files[i]);
      });
      loadedImages.push(dataUrl);
    }

    while (loadedImages.length < targetCount) {
      loadedImages.push(loadedImages[loadedImages.length - 1]);
    }

    // Reset input value so re-selecting same file works
    e.target.value = "";
    setRetakeSlot(null);
    setPhotos(loadedImages);
    setViewMode("editor");
  };

  const handleSelectLayout = (layout: LayoutOption) => {
    setActiveLayout(layout);
    setRetakeSlot(null);
    if (viewMode === "editor" && photos.length < layout.shotCount) {
      setViewMode("camera");
    }
  };

  const handleSwapSlots = (indexA: number, indexB: number) => {
    setPhotos((prev) => {
      if (!prev[indexA] || !prev[indexB]) return prev;
      const next = [...prev];
      const temp = next[indexA];
      next[indexA] = next[indexB];
      next[indexB] = temp;
      return next;
    });
  };

  const handleRetakeSlotFromSidebar = (slotIndex: number) => {
    setRetakeSlot(slotIndex);
    setReturnToEditorOnRetake(false);
  };

  const handleRetakeSlotFromEditor = (slotIndex: number) => {
    setRetakeSlot(slotIndex);
    setReturnToEditorOnRetake(true);
    setViewMode("camera");
  };

  const handleResetAll = () => {
    setPhotos([]);
    setRetakeSlot(null);
    setReturnToEditorOnRetake(false);
    setStickers([]);
    setViewMode("camera");
  };

  const handleSaveToHistory = (dataUrl: string) => {
    const newItem: SavedStripItem = {
      id: `${Date.now()}`,
      dataUrl,
      layoutName: activeLayout.name,
      createdAt: new Date().toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const next = [newItem, ...historyItems].slice(0, 8);
    persistHistory(next);
  };

  return (
    <div className="min-h-screen bg-calm-studio text-slate-800 flex flex-col">
      {flash && (
        <div className="fixed inset-0 bg-white z-50 pointer-events-none" />
      )}

      <Navbar
        aspectMode={aspectMode}
        activeLayout={activeLayout}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        fillLight={fillLight}
        onToggleFillLight={() => setFillLight((prev) => !prev)}
        historyCount={historyItems.length}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center">
        {viewMode === "camera" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <CameraViewfinder
              videoRef={videoRef}
              hasCamera={hasCamera}
              isCapturing={isCapturing}
              countdown={countdown}
              aspectMode={aspectMode}
              onToggleAspectMode={() =>
                setAspectMode((prev) =>
                  prev === "portrait" ? "landscape" : "portrait"
                )
              }
              activeLayout={activeLayout}
              onSelectLayout={handleSelectLayout}
              showGrid={showGrid}
              onToggleGrid={() => setShowGrid((prev) => !prev)}
              isMirrored={isMirrored}
              onToggleMirror={() => setIsMirrored((prev) => !prev)}
              zoom={zoom}
              onCycleZoom={() =>
                setZoom((prev) =>
                  prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1
                )
              }
              timerSeconds={timerSeconds}
              onCycleTimer={() =>
                setTimerSeconds((prev) =>
                  prev === 3 ? 5 : prev === 5 ? 10 : 3
                )
              }
              selectedFilter={selectedFilter}
              onSelectFilter={setSelectedFilter}
              retakeSlot={retakeSlot}
              onCancelRetake={() => {
                setRetakeSlot(null);
                if (returnToEditorOnRetake && photos.length >= activeLayout.shotCount) {
                  setReturnToEditorOnRetake(false);
                  setViewMode("editor");
                }
              }}
              onTriggerUpload={() => fileInputRef.current?.click()}
              fillLight={fillLight}
            />

            <ExposureSidebar
              activeLayout={activeLayout}
              aspectMode={aspectMode}
              photos={photos}
              selectedFilter={selectedFilter}
              isCapturing={isCapturing}
              hasCamera={hasCamera}
              retakeSlot={retakeSlot}
              onStartCapture={startPhotoboothSession}
              onSwitchCamera={() =>
                setFacingMode((prev) =>
                  prev === "user" ? "environment" : "user"
                )
              }
              onTriggerUpload={() => fileInputRef.current?.click()}
              onRetakeSlot={handleRetakeSlotFromSidebar}
              onSwapSlots={handleSwapSlots}
              onClearAll={handleResetAll}
              onFinishToEditor={() => {
                setRetakeSlot(null);
                setViewMode("editor");
              }}
              fileInputRef={fileInputRef}
              onUploadChange={handleUploadPhotos}
            />
          </div>
        ) : (
          <StripEditor
            photos={photos}
            activeLayout={activeLayout}
            aspectMode={aspectMode}
            selectedFilter={selectedFilter}
            selectedFrame={selectedFrame}
            customBg={customBg}
            caption={caption}
            selectedFont={selectedFont}
            showDate={showDate}
            stickers={stickers}
            onSelectLayout={handleSelectLayout}
            onSelectFilter={setSelectedFilter}
            onSelectFrame={(frame) => {
              setSelectedFrame(frame);
              if (!frame.allowCustomBg) setCustomBg(null);
            }}
            onSelectCustomBg={setCustomBg}
            onChangeCaption={setCaption}
            onSelectFont={setSelectedFont}
            onToggleShowDate={() => setShowDate((prev) => !prev)}
            onChangeStickers={setStickers}
            onRetakeSingleSlot={handleRetakeSlotFromEditor}
            onSwapSlots={handleSwapSlots}
            onResetAll={handleResetAll}
            onSaveToHistory={handleSaveToHistory}
          />
        )}
      </main>

      <HistoryDrawer
        open={historyOpen}
        items={historyItems}
        onClose={() => setHistoryOpen(false)}
        onDelete={(id) =>
          persistHistory(historyItems.filter((item) => item.id !== id))
        }
        onClearAll={() => persistHistory([])}
      />
    </div>
  );
}
