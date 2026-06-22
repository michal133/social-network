import { useEffect, useRef } from 'react';

export default function AvatarCanvas({ name = '?' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    const hash = name.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const hue = hash % 360;

    ctx.fillStyle = `hsl(${hue}, 65%, 55%)`;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, w / 2 - 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px Segoe UI, Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(name.charAt(0).toUpperCase(), w / 2, h / 2);
  }, [name]);

  return (
    <canvas
      ref={canvasRef}
      width={64}
      height={64}
      style={{ borderRadius: '50%', display: 'block' }}
      aria-label={`אווטאר ${name}`}
    />
  );
}
