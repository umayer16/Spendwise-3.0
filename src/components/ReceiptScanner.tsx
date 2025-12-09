// src/components/ReceiptScanner.tsx
import { useState, useEffect, useRef } from "react";
import { createWorker } from "tesseract.js";
import { X, Check, Camera, Image as ImageIcon, RotateCw } from "lucide-react";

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
  const streamRef = useRef<MediaStream | null>(null);

  // Camera Logic
  useEffect(() => {
    if (stage !== "camera") return;

    const startCamera = async () => {
      try {
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
        });

        if (videoRef.current) {
          videoRef.current.srcObject = streamRef.current;
          videoRef.current.play();
        }
      } catch (err) {
        console.error("Camera Error:", err);
        alert("Camera access denied or unavailable");
        onClose();
      }
    };

    startCamera();

    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, [stage, onClose]);

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);
    const imageDataUrl = canvas.toDataURL("image/jpeg", 0.9);
    
    streamRef.current?.getTracks().forEach((track) => track.stop());
    processImage(imageDataUrl);
  };

  const processImage = async (src: string) => {
    setImageUrl(src);
    setStage("processing");

    try {
      const worker = await createWorker("eng");
      const { data } = await worker.recognize(src);
      await worker.terminate();

      const text = data.text;
      // Smart extraction regex
      const amountMatch = text.match(/(?:total|amount|taka|tk|৳)[\s:]*([0-9,]+(?:\.[0-9]{1,2})?)/i);
      const detectedAmount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, "")) : null;
      const firstLine = text.trim().split("\n")[0]?.slice(0, 40) || "Scanned Receipt";

      setAmount(detectedAmount?.toString() ?? "");
      setDescription(firstLine);
      setStage("preview");
    } catch (err) {
      console.error(err);
      setStage("preview");
    }
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      processImage(url);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-slate-900">
      
      {/* 1. CAMERA VIEW */}
      {stage === "camera" && (
        <div className="relative flex-1 flex flex-col">
          {/* Header */}
          <div className="absolute top-0 left-0 right-0 p-6 flex justify-between items-start z-10 bg-gradient-to-b from-black/60 to-transparent">
            <button onClick={onClose} className="p-3 bg-white/20 backdrop-blur-md rounded-full text-white hover:bg-white/30 transition">
              <X size={24} />
            </button>
            <div className="px-4 py-2 bg-black/40 backdrop-blur-md rounded-full text-white text-sm font-medium border border-white/10">
              Align Receipt
            </div>
          </div>

          {/* Video Feed */}
          <div className="flex-1 relative overflow-hidden bg-black">
            <video ref={videoRef} className="w-full h-full object-cover opacity-90" playsInline muted />
            {/* Guide Frame */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-64 h-80 border-2 border-white/30 rounded-[2rem] relative">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-violet-500 rounded-tl-2xl -mt-1 -ml-1"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-violet-500 rounded-tr-2xl -mt-1 -mr-1"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-violet-500 rounded-bl-2xl -mb-1 -ml-1"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-violet-500 rounded-br-2xl -mb-1 -mr-1"></div>
                </div>
            </div>
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* Controls */}
          <div className="h-48 bg-slate-900 flex items-center justify-center gap-10 rounded-t-[2.5rem] -mt-6 z-20 relative shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
            <label className="p-4 rounded-full bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white transition cursor-pointer">
               <ImageIcon size={24} />
               <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
            </label>
            
            <button onClick={capturePhoto} className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-violet-600 hover:bg-violet-500 hover:scale-105 active:scale-95 transition-all shadow-lg shadow-violet-500/30">
              <Camera size={32} className="text-white" />
            </button>

            <div className="w-14 h-14" /> {/* Spacer for balance */}
          </div>
        </div>
      )}

      {/* 2. PROCESSING STATE */}
      {stage === "processing" && (
        <div className="flex-1 flex flex-col items-center justify-center text-white space-y-6">
          <div className="relative">
            <div className="w-24 h-24 border-4 border-slate-700 rounded-full"></div>
            <div className="w-24 h-24 border-4 border-violet-500 border-t-transparent rounded-full animate-spin absolute top-0 left-0"></div>
            <RotateCw className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-violet-500 animate-pulse" size={32} />
          </div>
          <div className="text-center">
             <h3 className="text-2xl font-bold">Scanning...</h3>
             <p className="text-slate-400">Extracting numbers & text</p>
          </div>
        </div>
      )}

      {/* 3. PREVIEW & EDIT */}
      {stage === "preview" && (
        <div className="flex-1 bg-slate-50 dark:bg-slate-900 flex flex-col animate-slide-up">
           <div className="relative h-64 bg-slate-900">
              <img src={imageUrl} className="w-full h-full object-contain opacity-80" alt="Scanned" />
              <button onClick={() => setStage("camera")} className="absolute top-6 left-6 p-3 bg-black/40 backdrop-blur rounded-full text-white">
                 <X size={20} />
              </button>
           </div>

           <div className="flex-1 bg-white dark:bg-slate-800 rounded-t-[2.5rem] -mt-10 p-8 shadow-2xl flex flex-col gap-6">
              <div className="w-12 h-1 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto"></div>
              
              <div className="space-y-4">
                 <div className="text-center">
                    <p className="text-slate-400 text-sm font-bold uppercase tracking-wider mb-2">Detected Amount</p>
                    <div className="relative inline-block">
                        <input 
                            type="number" 
                            value={amount} 
                            onChange={e => setAmount(e.target.value)}
                            className="text-5xl font-black text-center bg-transparent outline-none w-full text-slate-800 dark:text-white placeholder:text-slate-300"
                            placeholder="0.00"
                        />
                        <span className="absolute -left-6 top-2 text-2xl text-slate-400 font-bold">৳</span>
                    </div>
                 </div>

                 <div className="bg-slate-50 dark:bg-slate-900 p-4 rounded-2xl">
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-2 ml-1">Description</label>
                    <input 
                        type="text" 
                        value={description} 
                        onChange={e => setDescription(e.target.value)}
                        className="w-full bg-transparent font-bold text-lg outline-none text-slate-800 dark:text-white"
                        placeholder="Expense Description"
                    />
                 </div>
              </div>

              <div className="mt-auto">
                 <button 
                    onClick={() => {
                        onSave({ amount: parseFloat(amount) || 0, description, date: new Date(), receiptUrl: imageUrl });
                        onClose();
                    }}
                    className="w-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 rounded-2xl font-bold text-lg shadow-xl active:scale-95 transition-transform flex items-center justify-center gap-2"
                 >
                    <Check size={20} /> Confirm Expense
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}