import React, { useState, useRef, useEffect } from 'react';

export default function WallpaperCropperModal({
  wallpaper,
  device,
  onSave,
  onClose,
}) {
  const [scale, setScale] = useState(wallpaper?.scale || 1.0);
  const [offsetX, setOffsetX] = useState(wallpaper?.cropX || 0);
  const [offsetY, setOffsetY] = useState(wallpaper?.cropY || 0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, initialOffsetX: 0, initialOffsetY: 0 });

  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const resW = device?.width || 240;
  const resH = device?.height || 240;
  const rawShape = device?.shape || (device?.display_controller === 'GC9A01' ? 'circle' : 'rounded_rect');
  const isCircle = (rawShape === 'circle' || rawShape === 'round') && (resW === resH);
  const cornerRad = isCircle ? resW / 2 : (device?.cornerRadius !== undefined ? device.cornerRadius : (rawShape === 'rounded_rect' ? 28 : 0));

  // Modal preview scaling to fit on screen
  const modalSize = Math.min(320, window.innerWidth - 64);
  const previewScale = modalSize / resW;

  useEffect(() => {
    if (!wallpaper?.originalSrc) return;
    const img = new window.Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      imgRef.current = img;
      setImgLoaded(true);
    };
    img.src = wallpaper.originalSrc;
  }, [wallpaper?.originalSrc]);

  // Handle Drag / Pan to shift wallpaper position
  const handleMouseDown = (e) => {
    setIsDragging(true);
    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0;
    dragStartRef.current = {
      x: clientX,
      y: clientY,
      initialOffsetX: offsetX,
      initialOffsetY: offsetY,
    };
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const clientX = e.clientX || e.touches?.[0]?.clientX || 0;
    const clientY = e.clientY || e.touches?.[0]?.clientY || 0;
    const deltaX = (clientX - dragStartRef.current.x) / previewScale;
    const deltaY = (clientY - dragStartRef.current.y) / previewScale;

    setOffsetX(Math.round(dragStartRef.current.initialOffsetX + deltaX));
    setOffsetY(Math.round(dragStartRef.current.initialOffsetY + deltaY));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Generate pixel-perfect cropped canvas Base64
  const handleApplyCrop = () => {
    const img = imgRef.current;
    if (!img) return;

    const canvas = document.createElement('canvas');
    canvas.width = resW;
    canvas.height = resH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background fill
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, resW, resH);

    // Apply circular clipping mask if circle device
    if (isCircle) {
      ctx.beginPath();
      ctx.arc(resW / 2, resH / 2, resW / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
    }

    // Draw scaled & offset image
    const scaledW = img.width * scale;
    const scaledH = img.height * scale;
    const drawX = (resW - scaledW) / 2 + offsetX;
    const drawY = (resH - scaledH) / 2 + offsetY;

    ctx.drawImage(img, drawX, drawY, scaledW, scaledH);

    const croppedBase64 = canvas.toDataURL('image/png');
    onSave(croppedBase64, offsetX, offsetY, scale);
  };

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 select-none animate-fade-slide-up"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
    >
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full space-y-5 shadow-2xl relative">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h3 className="font-bold text-slate-100 text-sm">Crop & Frame Wallpaper</h3>
            <p className="text-[11px] text-slate-400">
              Drag to position & slide zoom to fit {device?.name || 'Screen'} ({resW}x{resH})
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-500 hover:text-slate-300 transition text-sm font-bold p-1"
          >
            ✕
          </button>
        </div>

        {/* Viewport Frame Box */}
        <div className="flex flex-col items-center justify-center my-2">
          <div
            onMouseDown={handleMouseDown}
            onTouchStart={handleMouseDown}
            className="relative overflow-hidden bg-black shadow-2xl border-4 border-cyan-500/50 cursor-grab active:cursor-grabbing flex items-center justify-center"
            style={{
              width: modalSize,
              height: Math.round(modalSize * (resH / resW)),
              borderRadius: isCircle ? '50%' : `${Math.round(cornerRad * previewScale)}px`,
              boxShadow: '0 0 25px rgba(6, 182, 212, 0.25)',
            }}
          >
            {imgLoaded && imgRef.current ? (
              <img
                src={wallpaper.originalSrc}
                alt="Wallpaper Framing"
                draggable={false}
                className="max-w-none pointer-events-none transition-transform"
                style={{
                  transform: `translate(${offsetX * previewScale}px, ${offsetY * previewScale}px) scale(${scale})`,
                  transformOrigin: 'center center',
                }}
              />
            ) : (
              <div className="text-xs text-slate-500 animate-pulse">Loading image...</div>
            )}

            {/* Inner Grid Alignment Overlay */}
            <div className="absolute inset-0 pointer-events-none opacity-20 border border-white/30 grid grid-cols-3 grid-rows-3">
              <div className="border border-white/10" />
              <div className="border border-white/10" />
              <div className="border border-white/10" />
              <div className="border border-white/10" />
              <div className="border border-white/10" />
              <div className="border border-white/10" />
              <div className="border border-white/10" />
              <div className="border border-white/10" />
              <div className="border border-white/10" />
            </div>
          </div>
        </div>

        {/* Framing Controls */}
        <div className="space-y-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
          <div>
            <div className="flex justify-between text-[11px] font-semibold text-slate-300 mb-1">
              <span>Zoom Scale</span>
              <span className="font-mono text-cyan-400">{scale.toFixed(2)}x</span>
            </div>
            <input
              type="range"
              min="0.3"
              max="3.0"
              step="0.05"
              value={scale}
              onChange={(e) => setScale(parseFloat(e.target.value))}
              className="w-full cursor-pointer accent-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-[11px]">
            <div>
              <span className="text-slate-400">Position X: </span>
              <span className="font-mono text-slate-200">{offsetX}px</span>
            </div>
            <div>
              <span className="text-slate-400">Position Y: </span>
              <span className="font-mono text-slate-200">{offsetY}px</span>
            </div>
          </div>

          <button
            onClick={() => {
              setOffsetX(0);
              setOffsetY(0);
              setScale(1.0);
            }}
            className="w-full text-center text-[10px] text-slate-400 hover:text-cyan-400 transition font-medium"
          >
            ↺ Reset Centering
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold transition"
          >
            Cancel
          </button>
          <button
            onClick={handleApplyCrop}
            className="px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-xl text-xs font-bold transition shadow-lg shadow-cyan-500/20"
          >
            Apply Crop & Frame
          </button>
        </div>
      </div>
    </div>
  );
}
