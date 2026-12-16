"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Camera,
  RefreshCw,
  Download,
  RotateCcw,
  Sparkles,
  Image as ImageIcon,
  Check,
  Aperture,
  Upload,
  CameraOff,
  Timer,
  Type,
  Share2,
  Grid,
  FlipHorizontal,
} from "lucide-react";

const FILTERS = [
  {
    name: "Natural",
    value: "none",
    preview: "from-slate-200 to-slate-400",
  },
  {
    name: "Soft Film",
    value: "contrast(105%) brightness(106%) saturate(112%) sepia(12%)",
    preview: "from-amber-100 to-orange-300",
  },
  {
    name: "Noir B&W",
    value: "grayscale(100%) contrast(125%) brightness(102%)",
    preview: "from-zinc-500 to-zinc-950",
  },
  {
    name: "Retro 90s",
    value: "sepia(45%) contrast(96%) brightness(104%) saturate(90%)",
    preview: "from-yellow-200 to-amber-600",
  },
  {
    name: "Cool Tone",
    value: "contrast(108%) brightness(105%) saturate(95%) hue-rotate(195deg)",
    preview: "from-sky-200 to-indigo-500",
  },
  {
    name: "Rosy Glow",
    value: "brightness(108%) contrast(102%) saturate(120%) sepia(15%)",
    preview: "from-rose-200 to-pink-400",
  },
];

type FrameOption =
  | {
      name: string;
      tag: string;
      type: "color";
      bg: string;
      text: string;
      accent: string;
      src?: never;
    }
  | {
      name: string;
      tag: string;
      type: "image";
      src: string;
      bg?: string;
      text?: string;
      accent?: string;
    };

const FRAMES: FrameOption[] = [
  {
    name: "Pure White",
    tag: "Minimal",
    type: "color",
    bg: "#ffffff",
    text: "#0f172a",
    accent: "#4f46e5",
  },
  {
    name: "Obsidian Dark",
    tag: "Editorial",
    type: "color",
    bg: "#0f172a",
    text: "#f8fafc",
    accent: "#818cf8",
  },
  {
    name: "Indigo Studio",
    tag: "Signature",
    type: "color",
    bg: "#eef2ff",
    text: "#1e1b4b",
    accent: "#4f46e5",
  },
  {
    name: "Cute Theme",
    tag: "Graphic",
    type: "image",
    src: "/frames/frame-cute.png",
    bg: "#fdf2f8",
  },
  {
    name: "Retro Film",
    tag: "Graphic",
    type: "image",
    src: "/frames/frame-retro.png",
    bg: "#1e293b",
  },
];

export default function PhotoboothPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [stream, setStream] = useState<MediaStream | null>(null);
  const [hasCamera, setHasCamera] = useState<boolean>(true);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const [showGrid, setShowGrid] = useState<boolean>(false);
  const [timerSeconds, setTimerSeconds] = useState<3 | 5>(3);

  const [photos, setPhotos] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [flash, setFlash] = useState(false);

  const [selectedFilter, setSelectedFilter] = useState(FILTERS[0]);
  const [selectedFrame, setSelectedFrame] = useState<FrameOption>(FRAMES[0]);
  const [customCaption, setCustomCaption] = useState<string>("STUDIO ARCHIVE");
  const [finalImage, setFinalImage] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1280 },
          height: { ideal: 960 },
        },
        audio: false,
      });
      setStream(newStream);
      setHasCamera(true);
      if (videoRef.current) {
        videoRef.current.srcObject = newStream;
      }
    } catch {
      setHasCamera(false);
    }
  }, [facingMode]);

  useEffect(() => {
    if (photos.length < 3) {
      startCamera();
    }
    return () => {
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, [facingMode, photos.length]);

  const captureSingleShot = (): string | null => {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return null;

    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    const ctx = tempCanvas.getContext("2d");
    if (!ctx) return null;

    if (isMirrored) {
      ctx.translate(tempCanvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);

    setFlash(true);
    setTimeout(() => setFlash(false), 160);

    return tempCanvas.toDataURL("image/png");
  };

  const startPhotoboothSession = async () => {
    if (isCapturing || !hasCamera) return;
    setIsCapturing(true);
    setPhotos([]);
    const capturedList: string[] = [];

    for (let shot = 0; shot < 3; shot++) {
      for (let count = timerSeconds; count > 0; count--) {
        setCountdown(count);
        await new Promise((res) => setTimeout(res, 1000));
      }
      setCountdown(null);

      const imgData = captureSingleShot();
      if (imgData) {
        capturedList.push(imgData);
        setPhotos([...capturedList]);
      }

      if (shot < 2) {
        await new Promise((res) => setTimeout(res, 800));
      }
    }

    setIsCapturing(false);
    stream?.getTracks().forEach((track) => track.stop());
  };

  const handleUploadPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const loadedImages: string[] = [];
    const maxFiles = Math.min(files.length, 3);

    for (let i = 0; i < maxFiles; i++) {
      const reader = new FileReader();
      const dataUrl = await new Promise<string>((resolve) => {
        reader.onload = () => resolve(reader.result as string);
        reader.readAsDataURL(files[i]);
      });
      loadedImages.push(dataUrl);
    }

    while (loadedImages.length < 3) {
      loadedImages.push(loadedImages[loadedImages.length - 1]);
    }

    setPhotos(loadedImages);
    stream?.getTracks().forEach((track) => track.stop());
  };

  useEffect(() => {
    if (photos.length !== 3) return;

    let cancelled = false;

    const renderCanvas = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const width = 600;
      const padding = 40;
      const photoWidth = 520;
      const photoHeight = 390;
      const gap = 25;
      const height = 1550;

      canvas.width = width;
      canvas.height = height;

      if (selectedFrame.type === "color" && selectedFrame.bg) {
        ctx.fillStyle = selectedFrame.bg;
        ctx.fillRect(0, 0, width, height);
      } else {
        ctx.clearRect(0, 0, width, height);
      }

      for (let i = 0; i < 3; i++) {
        const img = new Image();
        img.src = photos[i];
        await new Promise<void>((resolve) => {
          img.onload = () => resolve();
        });
        if (cancelled) return;

        const yPos = padding + i * (photoHeight + gap);

        ctx.save();
        ctx.filter = selectedFilter.value;
        ctx.drawImage(img, padding, yPos, photoWidth, photoHeight);
        ctx.restore();
      }

      if (selectedFrame.type === "image" && selectedFrame.src) {
        const frameImg = new Image();
        frameImg.src = selectedFrame.src;
        await new Promise<void>((resolve, reject) => {
          frameImg.onload = () => resolve();
          frameImg.onerror = () =>
            reject(new Error(`โหลดกรอบไม่สำเร็จ: ${selectedFrame.src}`));
        });
        if (cancelled) return;
        ctx.drawImage(frameImg, 0, 0, width, height);
      } else if (selectedFrame.type === "color") {
        ctx.strokeStyle = selectedFrame.accent || "#4f46e5";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(width / 2 - 36, height - 155);
        ctx.lineTo(width / 2 + 36, height - 155);
        ctx.stroke();

        ctx.fillStyle = selectedFrame.text || "#0f172a";
        ctx.font = "800 26px sans-serif";
        ctx.textAlign = "center";
        const displayCaption =
          (customCaption.trim() || "STUDIO ARCHIVE").toUpperCase();
        ctx.fillText(displayCaption, width / 2, height - 108);

        ctx.globalAlpha = 0.6;
        ctx.font = "500 15px monospace";
        const dateStr = new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "2-digit",
        });
        ctx.fillText(`${dateStr}  •  03 EXPOSURES`, width / 2, height - 72);
        ctx.globalAlpha = 1;
      }

      if (!cancelled) {
        setFinalImage(canvas.toDataURL("image/png"));
      }
    };

    renderCanvas().catch((err) => console.error(err));

    return () => {
      cancelled = true;
    };
  }, [photos, selectedFilter, selectedFrame, customCaption]);

  const downloadPhoto = () => {
    if (!finalImage) return;
    const link = document.createElement("a");
    link.download = `photobooth-${Date.now()}.png`;
    link.href = finalImage;
    link.click();
  };

  const sharePhoto = async () => {
    if (!finalImage) return;
    try {
      const res = await fetch(finalImage);
      const blob = await res.blob();
      const file = new File([blob], `photobooth-${Date.now()}.png`, {
        type: "image/png",
      });

      if (navigator.share && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "My Web Photobooth Strip",
          files: [file],
        });
      } else {
        downloadPhoto();
      }
    } catch {
      downloadPhoto();
    }
  };

  const resetBooth = () => {
    setPhotos([]);
    setFinalImage(null);
  };

  return (
    <div className="min-h-screen bg-calm-studio text-slate-800 flex flex-col">
      {flash && (
        <div className="fixed inset-0 bg-white z-50 pointer-events-none" />
      )}

      {/* แถบด้านบนนุ่มสบายตา */}
      <nav className="sticky top-0 z-30 w-full bg-[#f4f6fb]/85 backdrop-blur-md border-b border-slate-200/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-sm shadow-indigo-600/20">
              <Aperture className="w-5 h-5" />
            </div>
            <div>
              <span className="font-extrabold tracking-tight text-slate-800 text-lg">
                Atelier<span className="text-indigo-600">Booth</span>
              </span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-indigo-100/70 text-indigo-700 rounded-md">
                Pro Edition
              </span>
            </div>
          </div>

          <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-white/75 border border-slate-200/70 px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Soft Studio Mode
          </span>
        </div>
      </nav>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col justify-center">
        {photos.length < 3 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8 flex flex-col">
              <div className="bg-[#fcfdfd] rounded-[2rem] p-3.5 sm:p-5 shadow-lg shadow-slate-900/[0.04] border border-slate-200/80">
                <div className="flex items-center justify-between pb-3.5 px-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        isCapturing
                          ? "bg-rose-500 animate-ping"
                          : hasCamera
                          ? "bg-emerald-500"
                          : "bg-amber-400"
                      }`}
                    />
                    <span className="text-xs font-bold tracking-wider text-slate-500 uppercase">
                      {isCapturing ? "Recording Session" : "Live Viewfinder"}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setShowGrid((prev) => !prev)}
                      className={`p-2 rounded-lg text-xs font-semibold transition ${
                        showGrid
                          ? "bg-indigo-100/80 text-indigo-700"
                          : "text-slate-500 hover:bg-slate-100"
                      }`}
                      title="เปิด/ปิด เส้นตาราง 9 ช่อง"
                    >
                      <Grid className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setIsMirrored((prev) => !prev)}
                      className={`p-2 rounded-lg text-xs font-semibold transition ${
                        isMirrored
                          ? "bg-indigo-100/80 text-indigo-700"
                          : "text-slate-500 hover:bg-slate-100"
                      }`}
                      title="กลับด้านซ้าย-ขวา"
                    >
                      <FlipHorizontal className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() =>
                        setTimerSeconds((prev) => (prev === 3 ? 5 : 3))
                      }
                      disabled={isCapturing}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-600 transition"
                      title="เปลี่ยนเวลานับถอยหลัง"
                    >
                      <Timer className="w-3.5 h-3.5" />
                      {timerSeconds}s
                    </button>
                  </div>
                </div>

                <div className="relative w-full aspect-[4/3] bg-slate-900 rounded-2xl overflow-hidden">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ filter: selectedFilter.value }}
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      isMirrored ? "-scale-x-100" : ""
                    } ${!hasCamera ? "hidden" : ""}`}
                  />

                  {showGrid && hasCamera && (
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                      <div className="border-r border-b border-white/20" />
                      <div className="border-r border-b border-white/20" />
                      <div className="border-b border-white/20" />
                      <div className="border-r border-b border-white/20" />
                      <div className="border-r border-b border-white/20" />
                      <div className="border-b border-white/20" />
                      <div className="border-r border-white/20" />
                      <div className="border-r border-white/20" />
                      <div />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-4">
                    <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-white/70 rounded-tl" />
                    <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-white/70 rounded-tr" />
                    <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-white/70 rounded-bl" />
                    <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-white/70 rounded-br" />
                  </div>

                  {hasCamera && (
                    <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md text-white text-[11px] font-medium border border-white/10">
                      Filter: {selectedFilter.name}
                    </div>
                  )}

                  {!hasCamera && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-gradient-to-b from-slate-800 to-slate-900 text-slate-100">
                      <div className="w-14 h-14 rounded-2xl bg-indigo-500/15 border border-indigo-400/25 flex items-center justify-center mb-3">
                        <CameraOff className="w-7 h-7 text-indigo-300" />
                      </div>
                      <h3 className="text-base font-bold">
                        ไม่พบอุปกรณ์กล้องบนเบราว์เซอร์นี้
                      </h3>
                      <p className="text-xs text-slate-300/80 mt-1 max-w-sm leading-relaxed">
                        เปิดลิงก์นี้บนมือถือเพื่อใช้งานกล้องจริง
                        หรืออัปโหลดรูปจากเครื่องเพื่อทดสอบแต่งกรอบได้ทันที
                      </p>
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
                      >
                        <Upload className="w-4 h-4" />
                        เลือกรูปภาพจากเครื่อง (1 - 3 รูป)
                      </button>
                    </div>
                  )}

                  {countdown !== null && (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 backdrop-blur-[2px]">
                      <span className="text-8xl font-black text-white drop-shadow-2xl animate-ping">
                        {countdown}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
                    {FILTERS.map((filter) => {
                      const active = selectedFilter.name === filter.name;
                      return (
                        <button
                          key={filter.name}
                          onClick={() => setSelectedFilter(filter)}
                          className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                            active
                              ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                              : "bg-slate-100/70 text-slate-600 border-slate-200/70 hover:bg-white hover:border-indigo-300"
                          }`}
                        >
                          <span
                            className={`w-3 h-3 rounded-full bg-gradient-to-tr ${filter.preview} border border-white/50`}
                          />
                          {filter.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 flex flex-col gap-5">
              <div className="bg-[#fcfdfd] rounded-3xl p-5 shadow-lg shadow-slate-900/[0.04] border border-slate-200/80">
                <div className="flex items-center justify-between mb-3.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Exposure Strip
                  </span>
                  <span className="text-xs font-extrabold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                    {photos.length} / 3 Shots
                  </span>
                </div>

                <div className="grid grid-cols-3 lg:grid-cols-1 gap-3">
                  {[0, 1, 2].map((slot) => (
                    <div
                      key={slot}
                      className="aspect-[4/3] lg:h-28 lg:aspect-auto rounded-2xl bg-slate-100/70 border border-dashed border-slate-200 overflow-hidden flex items-center justify-center relative"
                    >
                      {photos[slot] ? (
                        <img
                          src={photos[slot]}
                          alt={`Shot ${slot + 1}`}
                          style={{ filter: selectedFilter.value }}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center text-slate-400">
                          <span className="text-xs font-bold">
                            SHOT 0{slot + 1}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-[#fcfdfd] rounded-3xl p-5 shadow-lg shadow-slate-900/[0.04] border border-slate-200/80 flex flex-col gap-3">
                <button
                  onClick={startPhotoboothSession}
                  disabled={isCapturing || !hasCamera}
                  className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-4 px-6 rounded-2xl shadow-md shadow-indigo-600/20 transition disabled:opacity-40"
                >
                  <Camera className="w-5 h-5" />
                  <span>
                    {isCapturing ? "กำลังถ่ายต่อเนื่อง..." : "เริ่มถ่าย 3 ช็อต"}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() =>
                      setFacingMode((prev) =>
                        prev === "user" ? "environment" : "user"
                      )
                    }
                    disabled={isCapturing || !hasCamera}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition disabled:opacity-40"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    สลับกล้อง
                  </button>

                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isCapturing}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    อัปโหลดรูป
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleUploadPhotos}
                  className="hidden"
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 flex flex-col items-center bg-[#fcfdfd] p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 shadow-lg shadow-slate-900/[0.04]">
              <div className="w-full flex items-center justify-between mb-4">
                <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
                  Final Print Preview
                </span>
                <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                  600 × 1550 px
                </span>
              </div>

              <canvas ref={canvasRef} className="hidden" />
              {finalImage && (
                <div className="p-3 bg-slate-100/90 rounded-2xl border border-slate-200/70 transition-transform duration-300 hover:scale-[1.02]">
                  <img
                    src={finalImage}
                    alt="Photobooth Result"
                    className="w-full max-w-[260px] rounded-xl shadow-lg"
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-7 flex flex-col gap-6 bg-[#fcfdfd] p-6 sm:p-8 rounded-[2rem] border border-slate-200/80 shadow-lg shadow-slate-900/[0.04]">
              <div>
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  1. เลือกโทนสีและฟิลเตอร์
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {FILTERS.map((filter) => {
                    const isActive = selectedFilter.name === filter.name;
                    return (
                      <button
                        key={filter.name}
                        onClick={() => setSelectedFilter(filter)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition ${
                          isActive
                            ? "border-indigo-600 bg-indigo-50/70 text-indigo-900 font-bold"
                            : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg bg-gradient-to-tr ${filter.preview} shrink-0 border border-black/10`}
                        />
                        <span className="text-xs truncate">{filter.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-3">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  2. เลือกรูปแบบกรอบรูป
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {FRAMES.map((frame) => {
                    const isActive = selectedFrame.name === frame.name;
                    return (
                      <button
                        key={frame.name}
                        onClick={() => setSelectedFrame(frame)}
                        className={`relative flex items-center gap-3 p-3 rounded-2xl border text-left transition ${
                          isActive
                            ? "border-indigo-600 bg-indigo-50/60 ring-2 ring-indigo-600/15"
                            : "border-slate-200 bg-white hover:border-indigo-300"
                        }`}
                      >
                        {frame.type === "image" && frame.src ? (
                          <img
                            src={frame.src}
                            alt={frame.name}
                            className="w-9 h-12 object-cover rounded-lg border border-slate-200 shrink-0 bg-slate-100"
                          />
                        ) : (
                          <span
                            className="w-9 h-12 rounded-lg border border-slate-300 shrink-0 shadow-inner"
                            style={{ backgroundColor: frame.bg }}
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            {frame.name}
                          </p>
                          <p className="text-[10px] font-medium text-slate-400 mt-0.5">
                            {frame.tag}
                          </p>
                        </div>
                        {isActive && (
                          <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedFrame.type === "color" && (
                <div>
                  <label className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-2">
                    <Type className="w-4 h-4 text-indigo-600" />
                    3. ข้อความบนแถบกรอบรูป
                  </label>
                  <input
                    type="text"
                    maxLength={24}
                    value={customCaption}
                    onChange={(e) => setCustomCaption(e.target.value)}
                    placeholder="พิมพ์ข้อความ เช่น STUDIO ARCHIVE"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-800 focus:outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                  />
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-100">
                <button
                  onClick={downloadPhoto}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.99] text-white font-bold py-3.5 px-6 rounded-2xl shadow-md shadow-indigo-600/20 transition"
                >
                  <Download className="w-4 h-4" />
                  ดาวน์โหลดรูป (.PNG)
                </button>

                <button
                  onClick={sharePhoto}
                  className="flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold py-3.5 px-5 rounded-2xl transition"
                >
                  <Share2 className="w-4 h-4" />
                  แชร์
                </button>

                <button
                  onClick={resetBooth}
                  className="flex items-center justify-center gap-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold py-3.5 px-5 rounded-2xl transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  ถ่ายใหม่
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
