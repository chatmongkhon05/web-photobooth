"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { CameraViewfinder } from "@/components/CameraViewfinder";
import { ExposureSidebar } from "@/components/ExposureSidebar";
import { HistoryDrawer } from "@/components/HistoryDrawer";
import { Navbar } from "@/components/Navbar";
import { StripEditor } from "@/components/StripEditor";
import { playCountdownTick, playShutterSound } from "@/lib/photobooth/audio";
import { generateDemoPhotos } from "@/lib/photobooth/demoPhotos";
import {
  CAPTION_FONTS,
  DEFAULT_ADJUSTMENTS,
  FILTERS,
  FRAMES,
  LAYOUTS,
  type AspectRatioMode,
  type DoodleStroke,
  type FilterOption,
  type FontOption,
  type FrameOption,
  type ImageAdjustments,
  type LayoutOption,
  type OverlayId,
  type PlacedSticker,
  type SlotCropOffset,
} from "@/lib/photobooth/presets";
import type { CustomFrameOverride } from "@/lib/photobooth/renderer";
import {
  clearSavedStrips,
  deleteStripRecord,
  listSavedStrips,
  saveStripRecord,
  type SavedStripItem,
} from "@/lib/photobooth/storage";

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
  const [burstFramesBySlot, setBurstFramesBySlot] = useState<string[][]>([]);
  const [retakeSlot, setRetakeSlot] = useState<number | null>(null);
  const [returnToEditorOnRetake, setReturnToEditorOnRetake] =
    useState<boolean>(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);
  const [flash, setFlash] = useState<boolean>(false);

  const [selectedFilter, setSelectedFilter] = useState<FilterOption>(
    FILTERS[0]
  );
  const [adjustments, setAdjustments] =
    useState<ImageAdjustments>(DEFAULT_ADJUSTMENTS);
  const [cropOffsets, setCropOffsets] = useState<SlotCropOffset[]>([]);
  const [selectedFrame, setSelectedFrame] = useState<FrameOption>(FRAMES[1]);
  const [customBg, setCustomBg] = useState<CustomFrameOverride | null>(null);
  const [overlayId, setOverlayId] = useState<OverlayId>("none");
  const [customOverlayUrl, setCustomOverlayUrl] = useState<string | null>(null);
  const [caption, setCaption] = useState<string>("PHOTO BOOTH");
  const [selectedFont, setSelectedFont] = useState<FontOption>(
    CAPTION_FONTS[0]
  );
  const [showDate, setShowDate] = useState<boolean>(true);
  const [stickers, setStickers] = useState<PlacedSticker[]>([]);
  const [doodleStrokes, setDoodleStrokes] = useState<DoodleStroke[]>([]);

  const [historyItems, setHistoryItems] = useState<SavedStripItem[]>([]);
  const [historyOpen, setHistoryOpen] = useState<boolean>(false);
  const [isLoadingDemo, setIsLoadingDemo] = useState<boolean>(false);

  // Load saved strip history asynchronously from IndexedDB
  useEffect(() => {
    let cancelled = false;
    listSavedStrips().then((items) => {
      if (!cancelled) {
        setHistoryItems(items);
      }
    });
    return () => {
      cancelled = true;
    };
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
        const trackFacing = newStream
          .getVideoTracks()[0]
          ?.getSettings?.().facingMode;
        if (trackFacing === "environment") {
          setIsMirrored(false);
        } else if (trackFacing === "user") {
          setIsMirrored(true);
        }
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

  const grabVideoFrame = useCallback(
    (scaleFactor = 1, mimeType: "image/png" | "image/jpeg" = "image/png"): string | null => {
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

      if (zoom > 1) {
        const zoomedW = sWidth / zoom;
        const zoomedH = sHeight / zoom;
        sx += (sWidth - zoomedW) / 2;
        sy += (sHeight - zoomedH) / 2;
        sWidth = zoomedW;
        sHeight = zoomedH;
      }

      const outWidth = Math.round(
        (aspectMode === "portrait" ? 780 : 1040) * scaleFactor
      );
      const outHeight = Math.round(
        (aspectMode === "portrait" ? 1040 : 780) * scaleFactor
      );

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
      return tempCanvas.toDataURL(mimeType, 0.85);
    },
    [aspectMode, isMirrored, zoom]
  );

  const captureSingleShotWithBurst = useCallback(async (): Promise<{
    photo: string | null;
    burst: string[];
  }> => {
    const burst: string[] = [];

    for (let count: number = timerSeconds; count > 0; count--) {
      setCountdown(count);
      playCountdownTick(soundEnabled, count === 1);

      if (count === 1) {
        // Capture 5 lightweight motion frames during the final second before shutter
        for (let f = 0; f < 5; f++) {
          const frame = grabVideoFrame(0.55, "image/jpeg");
          if (frame) burst.push(frame);
          await new Promise((res) => setTimeout(res, 200));
        }
      } else {
        await new Promise((res) => setTimeout(res, 1000));
      }
    }

    setCountdown(null);
    const photo = grabVideoFrame(1, "image/png");
    if (photo) {
      playShutterSound(soundEnabled);
      setFlash(true);
      setTimeout(() => setFlash(false), 160);
      const lastMotionFrame = grabVideoFrame(0.55, "image/jpeg");
      if (lastMotionFrame) burst.push(lastMotionFrame);
    }

    return { photo, burst };
  }, [timerSeconds, soundEnabled, grabVideoFrame]);

  const startPhotoboothSession = useCallback(async () => {
    if (isCapturing || !hasCamera) return;
    setIsCapturing(true);

    if (retakeSlot !== null) {
      const { photo, burst } = await captureSingleShotWithBurst();
      if (photo) {
        setPhotos((prev) => {
          const next = [...prev];
          next[retakeSlot] = photo;
          return next;
        });
        setBurstFramesBySlot((prev) => {
          const next = [...prev];
          next[retakeSlot] = burst;
          return next;
        });
        setCropOffsets((prev) => {
          const next = [...prev];
          next[retakeSlot] = { x: 0, y: 0 };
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

    const targetCount = activeLayout.shotCount;
    const baseList = photos.length >= targetCount ? [] : [...photos];
    const baseBurst =
      photos.length >= targetCount ? [] : [...burstFramesBySlot];
    if (photos.length >= targetCount) {
      setPhotos([]);
      setBurstFramesBySlot([]);
      setCropOffsets([]);
    }

    const startIndex = baseList.length;
    const workingList = [...baseList];
    const workingBurst = [...baseBurst];

    for (let shot = startIndex; shot < targetCount; shot++) {
      const { photo, burst } = await captureSingleShotWithBurst();
      if (photo) {
        workingList.push(photo);
        workingBurst.push(burst);
        setPhotos([...workingList]);
        setBurstFramesBySlot([...workingBurst]);
      }

      if (shot < targetCount - 1) {
        await new Promise((res) => setTimeout(res, 700));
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
    burstFramesBySlot,
    captureSingleShotWithBurst,
  ]);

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

    e.target.value = "";
    setRetakeSlot(null);
    setPhotos(loadedImages);
    setBurstFramesBySlot([]);
    setCropOffsets([]);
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
      [next[indexA], next[indexB]] = [next[indexB], next[indexA]];
      return next;
    });
    setBurstFramesBySlot((prev) => {
      const next = [...prev];
      [next[indexA], next[indexB]] = [next[indexB] ?? [], next[indexA] ?? []];
      return next;
    });
    setCropOffsets((prev) => {
      const next = [...prev];
      [next[indexA], next[indexB]] = [
        next[indexB] ?? { x: 0, y: 0 },
        next[indexA] ?? { x: 0, y: 0 },
      ];
      return next;
    });
  };

  const handleChangeCropOffset = (slotIndex: number, offset: SlotCropOffset) => {
    setCropOffsets((prev) => {
      const next = [...prev];
      next[slotIndex] = offset;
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
    setBurstFramesBySlot([]);
    setCropOffsets([]);
    setRetakeSlot(null);
    setReturnToEditorOnRetake(false);
    setStickers([]);
    setDoodleStrokes([]);
    setAdjustments(DEFAULT_ADJUSTMENTS);
    setViewMode("camera");
  };

  const handleSaveToHistory = async (dataUrl: string) => {
    const newItem: SavedStripItem = {
      id: `${Date.now()}`,
      dataUrl,
      layoutName: activeLayout.name,
      createdAt: new Date().toLocaleTimeString("th-TH", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      photos: photos.slice(0, activeLayout.shotCount),
      settings: {
        layoutId: activeLayout.id,
        aspectMode,
        filterId: selectedFilter.id,
        frameId: selectedFrame.id,
        customBg,
        caption,
        fontId: selectedFont.id,
        showDate,
        stickers,
        doodleStrokes,
        adjustments,
        overlayId,
        customOverlayUrl,
        cropOffsets,
      },
    };
    const updated = await saveStripRecord(newItem);
    setHistoryItems(updated);
  };

  const handleReEditHistoryItem = (item: SavedStripItem) => {
    if (!item.photos || !item.settings) return;
    const s = item.settings;

    const layout = LAYOUTS.find((l) => l.id === s.layoutId) ?? LAYOUTS[0];
    const filter = FILTERS.find((f) => f.id === s.filterId) ?? FILTERS[0];
    const frame = FRAMES.find((f) => f.id === s.frameId) ?? FRAMES[1];
    const font =
      CAPTION_FONTS.find((f) => f.id === s.fontId) ?? CAPTION_FONTS[0];

    setActiveLayout(layout);
    setAspectMode(s.aspectMode);
    setPhotos(item.photos);
    setBurstFramesBySlot([]);
    setSelectedFilter(filter);
    setSelectedFrame(frame);
    setCustomBg(s.customBg);
    setCaption(s.caption);
    setSelectedFont(font);
    setShowDate(s.showDate);
    setStickers(s.stickers ?? []);
    setDoodleStrokes(s.doodleStrokes ?? []);
    setAdjustments(s.adjustments ?? DEFAULT_ADJUSTMENTS);
    setOverlayId(s.overlayId ?? "none");
    setCustomOverlayUrl(s.customOverlayUrl ?? null);
    setCropOffsets(s.cropOffsets ?? []);
    setRetakeSlot(null);
    setViewMode("editor");
    setHistoryOpen(false);
  };

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacing);
    setIsMirrored(nextFacing === "user");
  };

  const handleLoadDemoPhotos = async () => {
    if (isLoadingDemo || isCapturing) return;
    setIsLoadingDemo(true);
    try {
      const demo = await generateDemoPhotos(activeLayout.shotCount, aspectMode);
      setRetakeSlot(null);
      setPhotos(demo);
      setBurstFramesBySlot([]);
      setCropOffsets([]);
      setViewMode("editor");
    } finally {
      setIsLoadingDemo(false);
    }
  };

  return (
    <div className="min-h-dvh bg-calm-studio text-slate-800 flex flex-col">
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

      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 pt-3 pb-28 sm:py-6 lg:py-8 flex flex-col justify-start lg:justify-center">
        {viewMode === "camera" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <CameraViewfinder
              videoRef={videoRef}
              hasCamera={hasCamera}
              facingMode={facingMode}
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
                if (
                  returnToEditorOnRetake &&
                  photos.length >= activeLayout.shotCount
                ) {
                  setReturnToEditorOnRetake(false);
                  setViewMode("editor");
                }
              }}
              onTriggerUpload={() => fileInputRef.current?.click()}
              onLoadDemoPhotos={handleLoadDemoPhotos}
              isLoadingDemo={isLoadingDemo}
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
              onSwitchCamera={handleSwitchCamera}
              onTriggerUpload={() => fileInputRef.current?.click()}
              onRetakeSlot={handleRetakeSlotFromSidebar}
              onSwapSlots={handleSwapSlots}
              onClearAll={handleResetAll}
              onFinishToEditor={() => {
                setRetakeSlot(null);
                setViewMode("editor");
              }}
              onLoadDemoPhotos={handleLoadDemoPhotos}
              isLoadingDemo={isLoadingDemo}
              fileInputRef={fileInputRef}
              onUploadChange={handleUploadPhotos}
            />
          </div>
        ) : (
          <StripEditor
            photos={photos}
            burstFramesBySlot={burstFramesBySlot}
            activeLayout={activeLayout}
            aspectMode={aspectMode}
            selectedFilter={selectedFilter}
            adjustments={adjustments}
            cropOffsets={cropOffsets}
            selectedFrame={selectedFrame}
            customBg={customBg}
            overlayId={overlayId}
            customOverlayUrl={customOverlayUrl}
            caption={caption}
            selectedFont={selectedFont}
            showDate={showDate}
            stickers={stickers}
            doodleStrokes={doodleStrokes}
            onSelectLayout={handleSelectLayout}
            onSelectFilter={setSelectedFilter}
            onChangeAdjustments={setAdjustments}
            onChangeCropOffset={handleChangeCropOffset}
            onSelectFrame={(frame) => {
              setSelectedFrame(frame);
              if (!frame.allowCustomBg) setCustomBg(null);
            }}
            onSelectCustomBg={setCustomBg}
            onSelectOverlay={setOverlayId}
            onChangeCustomOverlay={setCustomOverlayUrl}
            onChangeCaption={setCaption}
            onSelectFont={setSelectedFont}
            onToggleShowDate={() => setShowDate((prev) => !prev)}
            onChangeStickers={setStickers}
            onChangeDoodleStrokes={setDoodleStrokes}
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
        onReEdit={handleReEditHistoryItem}
        onDelete={async (id) => {
          const updated = await deleteStripRecord(id);
          setHistoryItems(updated);
        }}
        onClearAll={async () => {
          const updated = await clearSavedStrips();
          setHistoryItems(updated);
        }}
      />
    </div>
  );
}
