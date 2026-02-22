"use client";

import { useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Camera, Upload, Loader2, AlertCircle, X, ScanLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clsx } from "clsx";

type Step = "idle" | "camera" | "preview" | "scanning";

export default function HomePage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [step, setStep] = useState<Step>("idle");
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // ── Camera ──────────────────────────────────────────────────────────────
  const startCamera = useCallback(async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" }, width: { ideal: 1920 } },
      });
      streamRef.current = stream;
      setStep("camera");
      // Attach stream after DOM updates
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      });
    } catch {
      setError("Camera access denied. Please allow camera access or upload a photo instead.");
    }
  }, []);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const capturePhoto = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    stopCamera();
    setPreviewSrc(dataUrl);
    setStep("preview");
  }, [stopCamera]);

  const closeCamera = useCallback(() => {
    stopCamera();
    setStep("idle");
    setPreviewSrc(null);
  }, [stopCamera]);

  // ── File upload ──────────────────────────────────────────────────────────
  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) {
        setError("Please select an image file.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (ev) => {
        const result = ev.target?.result as string;
        setPreviewSrc(result);
        setStep("preview");
      };
      reader.readAsDataURL(file);
    },
    []
  );

  // ── Identify ─────────────────────────────────────────────────────────────
  const identify = useCallback(async () => {
    if (!previewSrc) return;
    setStep("scanning");
    setError(null);
    try {
      const res = await fetch("/api/identify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: previewSrc }),
      });
      if (!res.ok) {
        const msg = await res.text();
        throw new Error(msg || "Identification failed.");
      }
      const data = await res.json();
      // Store results temporarily for the results page
      sessionStorage.setItem("plantcare_result", JSON.stringify(data));
      router.push("/results");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setStep("preview");
    }
  }, [previewSrc, router]);

  const reset = useCallback(() => {
    setPreviewSrc(null);
    setStep("idle");
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }, []);

  // ── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-6">
      {/* Hero section */}
      <div className="text-center pt-2">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Identify any plant
        </h1>
        <p className="mt-1 text-gray-500 text-sm">
          Take a photo or upload one to get started
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
          <AlertCircle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Camera live view */}
      {step === "camera" && (
        <div className="relative rounded-2xl overflow-hidden bg-black aspect-[3/4]">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {/* Viewfinder overlay */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-56 h-56 border-2 border-white/60 rounded-2xl" />
          </div>
          {/* Tip */}
          <div className="absolute top-4 inset-x-0 flex justify-center">
            <span className="bg-black/50 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm">
              Center the plant in frame
            </span>
          </div>
          {/* Controls */}
          <div className="absolute bottom-6 inset-x-0 flex items-center justify-center gap-6">
            <button
              onClick={closeCamera}
              className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              onClick={capturePhoto}
              className="w-16 h-16 rounded-full bg-white border-4 border-white/50 shadow-lg active:scale-95 transition-transform"
            />
          </div>
        </div>
      )}

      {/* Preview / scanning */}
      {(step === "preview" || step === "scanning") && previewSrc && (
        <div className="flex flex-col gap-4">
          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewSrc}
              alt="Plant preview"
              className="w-full h-full object-cover"
            />
            {step === "scanning" && (
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center gap-3">
                <ScanLine className="h-10 w-10 text-emerald-400 animate-pulse" />
                <span className="text-white font-medium text-sm">Identifying plant…</span>
              </div>
            )}
          </div>

          <div className="flex gap-3">
            <Button
              variant="secondary"
              size="lg"
              className="flex-1"
              onClick={reset}
              disabled={step === "scanning"}
            >
              <X className="h-4 w-4" /> Retake
            </Button>
            <Button
              variant="primary"
              size="lg"
              className="flex-1"
              onClick={identify}
              loading={step === "scanning"}
              disabled={step === "scanning"}
            >
              <ScanLine className="h-4 w-4" /> Identify
            </Button>
          </div>
        </div>
      )}

      {/* Idle: CTA buttons */}
      {step === "idle" && (
        <div className="flex flex-col gap-3">
          <button
            onClick={startCamera}
            className={clsx(
              "w-full flex flex-col items-center justify-center gap-3",
              "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800",
              "text-white rounded-2xl py-10 transition-colors",
              "shadow-sm"
            )}
          >
            <Camera className="h-10 w-10" strokeWidth={1.5} />
            <div className="text-center">
              <div className="font-semibold text-lg">Take a photo</div>
              <div className="text-emerald-200 text-sm mt-0.5">
                Use your camera to scan a plant
              </div>
            </div>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className={clsx(
              "w-full flex items-center justify-center gap-3",
              "bg-white hover:bg-gray-50 active:bg-gray-100",
              "text-gray-700 rounded-2xl py-5 transition-colors",
              "border border-gray-200 shadow-sm"
            )}
          >
            <Upload className="h-5 w-5 text-gray-400" />
            <span className="font-medium">Upload from gallery</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      )}

      {/* How it works */}
      {step === "idle" && (
        <div className="mt-2">
          <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            How it works
          </h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: "📷", label: "Scan or upload a photo of any plant" },
              { icon: "🔍", label: "AI identifies the species with confidence %" },
              { icon: "🌿", label: "Save it to your personal garden" },
            ].map(({ icon, label }) => (
              <div
                key={label}
                className="bg-white rounded-xl p-3 text-center border border-gray-100 shadow-sm"
              >
                <div className="text-2xl mb-2">{icon}</div>
                <p className="text-xs text-gray-500 leading-snug">{label}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Hidden canvas for photo capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
