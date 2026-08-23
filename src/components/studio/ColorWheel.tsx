import { useEffect, useRef } from "react";

function hsvToHex(h: number, s: number, v: number) {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(Math.min(k, 4 - k, 1), 0);
  };
  const r = Math.round(f(5) * 255);
  const g = Math.round(f(3) * 255);
  const b = Math.round(f(1) * 255);
  return (
    "#" +
    [r, g, b]
      .map((x) => x.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function hexToHsv(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  const d = max - min;
  let hue = 0;
  if (d) {
    if (max === r) hue = ((g - b) / d) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  const s = max === 0 ? 0 : d / max;
  return [hue, s, max];
}

export function ColorWheel({
  color,
  onChange,
}: {
  color: string;
  onChange: (hex: string) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [h, s, v] = hexToHsv(color.length === 7 ? color : "#1A1814");

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(devicePixelRatio, 2);
    const size = 168;
    cv.width = size * dpr;
    cv.height = size * dpr;
    cv.style.width = size + "px";
    cv.style.height = size + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = size / 2,
      cy = size / 2,
      r = 74;
    ctx.clearRect(0, 0, size, size);
    for (let a = 0; a < 360; a++) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, ((a - 90) * Math.PI) / 180, ((a - 89) * Math.PI) / 180);
      ctx.closePath();
      ctx.fillStyle = hsvToHex(a, 1, 1);
      ctx.fill();
    }
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    // SV square
    const sq = 56;
    const img = ctx.createImageData(sq, sq);
    for (let y = 0; y < sq; y++) {
      for (let x = 0; x < sq; x++) {
        const ss = x / (sq - 1);
        const vv = 1 - y / (sq - 1);
        const hex = hsvToHex(h, ss, vv);
        const i = (y * sq + x) * 4;
        img.data[i] = parseInt(hex.slice(1, 3), 16);
        img.data[i + 1] = parseInt(hex.slice(3, 5), 16);
        img.data[i + 2] = parseInt(hex.slice(5, 7), 16);
        img.data[i + 3] = 255;
      }
    }
    const off = document.createElement("canvas");
    off.width = sq;
    off.height = sq;
    off.getContext("2d")!.putImageData(img, 0, 0);
    ctx.drawImage(off, cx - sq / 2, cy - sq / 2, sq, sq);
    // hue marker
    const ang = ((h - 90) * Math.PI) / 180;
    const rr = (48 + r) / 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr, 6, 0, Math.PI * 2);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - sq / 2 + s * sq, cy - sq / 2 + (1 - v) * sq, 5, 0, Math.PI * 2);
    ctx.strokeStyle = v > 0.5 ? "#111" : "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();
  }, [h, s, v]);

  function pick(e: React.PointerEvent<HTMLCanvasElement>) {
    const cv = ref.current!;
    const b = cv.getBoundingClientRect();
    const x = e.clientX - b.left;
    const y = e.clientY - b.top;
    const cx = 84,
      cy = 84;
    const dx = x - cx,
      dy = y - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > 48 && dist < 78) {
      let ang = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
      if (ang < 0) ang += 360;
      onChange(hsvToHex(ang, s, v));
      return;
    }
    const sq = 56;
    const sx = x - (cx - sq / 2);
    const sy = y - (cy - sq / 2);
    if (sx >= 0 && sy >= 0 && sx <= sq && sy <= sq) {
      onChange(hsvToHex(h, sx / sq, 1 - sy / sq));
    }
  }

  return (
    <canvas
      ref={ref}
      className="mx-auto block touch-none"
      onPointerDown={pick}
      onPointerMove={(e) => {
        if (e.buttons) pick(e);
      }}
    />
  );
}
