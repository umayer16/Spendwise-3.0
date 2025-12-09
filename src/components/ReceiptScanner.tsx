// src/components/ReceiptScanner.tsx
import { useState, useEffect, useRef } from "react";
import { createWorker } from "tesseract.js";
import { Html5Qrcode } from "html5-qrcode";
import { X } from "lucide-react";

interface ReceiptScannerProps {
  onClose: () => void;
  onSave: (data: {
    amount: number;
    description: string;
    date: Date;
    receiptUrl?: string;
  }) => void;
}

export default function ReceiptScanner({ onClose, onSave }: ReceiptScannerProps) {
  const [stage, setStage] = useState<"camera" | "processing" | "preview">("camera");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Camera & Photo Capture (Pure MediaDevices API)
  useEffect(() => {
    if (stage !== "camera") return;

    let shutterBtn: HTMLButtonElement | null = null;

    const startCamera = async () => {
      try {
        // Use MediaDevices directly (works everywhere)
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = streamRef.current;
          videoRef.current.play();
        }

        // Fallback: Use html5-qrcode to get available cameras (optional)
        try {
          const cameras = await Html5Qrcode.getCameras();
          console.log("Available cameras:", cameras);
        } catch {}

        // Add shutter button
        if (containerRef.current) {
          shutterBtn = document.createElement("button");
          shutterBtn.type = "button";
          shutterBtn.innerHTML = `
            <svg width="80" height="80" viewBox="0 0 24 24" class="drop-shadow-2xl">
              <circle cx="12" cy="12" r="11" fill="white"/>
              <circle cx="12" cy="12" r="8" fill="#4F46E5"/>
            </svg>
          `;
          shutterBtn.className =
            "absolute bottom-12 left-1/2 -translate-x-1/2 z-50 active:scale-90 transition-transform";
          shutterBtn.onclick = capturePhoto;
          containerRef.current.appendChild(shutterBtn);
        }
      } catch (err) {
        console.error(err);
        alert("Camera access denied or unavailable");
        onClose();
      }
    };

    const capturePhoto = async () => {
      if (!videoRef.current || !canvasRef.current) return;

      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");

        if (!ctx) throw new Error("Canvas context not available");

        // Set canvas size to video size
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        // Draw current video frame to canvas
        ctx.drawImage(video, 0, 0);

        // Convert to JPEG data URL
        const imageDataUrl = canvas.toDataURL("image/jpeg", 0.9);

        // Stop camera
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        shutterBtn?.remove();

        processImage(imageDataUrl);
      } catch (err) {
        console.error(err);
        alert("Failed to capture photo");
      }
    };

    startCamera();

    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      shutterBtn?.remove();
    };
  }, [stage, onClose]);

  // OCR Processing
  const processImage = async (src: string) => {
    setImageUrl(src);
    setStage("processing");

    try {
      const worker = await createWorker("eng");
      const { data } = await worker.recognize(src);
      await worker.terminate();

      const text = data.text;

      // Smart amount extraction
      const amountMatch = text.match(/(?:total|amount|taka|tk|৳)[\s:]*([0-9,]+(?:\.[0-9]{1,2})?)/i);
      const detectedAmount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, "")) : null;

      // Guess description from first line
      const firstLine = text.trim().split("\n")[0]?.slice(0, 60) || "Receipt";

      setAmount(detectedAmount?.toString() ?? "");
      setDescription(firstLine);
      setStage("preview");
    } catch (err) {
      console.error(err);
      setStage("preview"); // Allow manual entry even if OCR fails
    }
  };

  // File upload from gallery
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      processImage(url);
    }
  };

  return (
    <>
      {/* Camera View */}
      {stage === "camera" && (
        <div className="fixed inset-0 bg-black z-50 flex flex-col">
          <button
            onClick={onClose}
            className="absolute top-5 left-5 z-50 bg-white/20 backdrop-blur rounded-full p-3"
          >
            <X className="w-8 h-8 text-white" />
          </button>

          <div ref={containerRef} className="flex-1 relative overflow-hidden">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
            />
            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="p-6 text-center">
            <p className="text-white text-lg mb-4">Position receipt clearly</p>
            <label className="bg-white/20 backdrop-blur text-white px-8 py-4 rounded-full cursor-pointer">
              Choose from Gallery
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFile}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {/* Processing */}
      {stage === "processing" && (
        <div className="fixed inset-0 bg-white dark:bg-gray-900 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-24 w-24 border-t-8 border-b-8 border-indigo-600 mx-auto mb-8" />
            <p className="text-2xl font-bold text-indigo-600">Reading receipt...</p>
            <p className="text-gray-600 mt-2">Extracting amount and details</p>
          </div>
        </div>
      )}

      {/* Preview & Save */}
      {stage === "preview" && (
        <div className="fixed inset-0 bg-gray-100 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full max-h-screen overflow-y-auto flex flex-col">
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">Review Receipt</h2>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-full">
                <X className="w-8 h-8" />
              </button>
            </div>

            <div className="p-6 space-y-6 flex-1">
              <img src={imageUrl} alt="Receipt" className="w-full rounded-2xl shadow-lg" />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (৳)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full text-4xl font-bold text-indigo-600 bg-indigo-50 border-2 border-indigo-300 rounded-2xl px-5 py-6 focus:outline-none focus:border-indigo-500"
                  placeholder="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-5 py-4 border-2 border-gray-300 rounded-2xl focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. Lunch at KFC"
                />
              </div>

              <button
                onClick={() => {
                  onSave({
                    amount: parseFloat(amount) || 0,
                    description: description || "Receipt",
                    date: new Date(),
                    receiptUrl: imageUrl,
                  });
                  onClose();
                }}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-xl py-5 rounded-2xl shadow-xl hover:shadow-2xl transition-shadow"
              >
                Save Expense
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}