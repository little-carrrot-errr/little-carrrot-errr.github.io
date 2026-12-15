import React, { useEffect, useRef } from 'react';
import { HyruleEra } from './ThreeHyruleHero';

interface HyruleBackgroundProps {
  minimalMode: boolean;
  era: HyruleEra;
}

/**
 * 真实《王国之泪 · 初始空岛晨曦》×《旷野之息 · 海拉鲁平原暮空》全景背景层
 * - 使用本地赛璐璐原画级风景图，切换时代时无缝交叉淡入
 * - 叠加温暖丁达尔日光滤镜、柔和暗角与 60fps 飘浮金色光尘/蒲公英粒子
 */
export const HyruleBackground: React.FC<HyruleBackgroundProps> = ({
  minimalMode,
  era,
}) => {
  const particleCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (minimalMode) return;
    const canvas = particleCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    // 飘浮蒲公英棉絮 / 佐纳乌微光 / 希卡星尘
    const motes = Array.from({ length: 42 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.18 + Math.random() * 0.35,
      vy: -(0.12 + Math.random() * 0.32),
      r: 1.2 + Math.random() * 2.4,
      phase: Math.random() * Math.PI * 2,
      kind: Math.random() > 0.35 ? 'gold' : 'accent',
    }));

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const accentColor = era === 'totk' ? '#4FE3B5' : '#3CD3FC';

      for (const m of motes) {
        m.x += m.vx + Math.sin(time * 0.0008 + m.phase) * 0.25;
        m.y += m.vy;
        if (m.x > width + 12) m.x = -12;
        if (m.y < -12) {
          m.y = height + 12;
          m.x = Math.random() * width;
        }

        const alpha = 0.22 + 0.36 * (0.5 + 0.5 * Math.sin(time * 0.002 + m.phase));
        const color = m.kind === 'gold' ? '#FFE9A8' : accentColor;

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', onResize);
    };
  }, [minimalMode, era]);

  if (minimalMode) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {/* 王国之泪 · 初始空岛晨曦全景 */}
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 scale-[1.03] ${
          era === 'totk' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundImage: "url('/art/hyrule-sky-totk.webp')" }}
      />

      {/* 旷野之息 · 海拉鲁平原与希卡之塔暮空全景 */}
      <div
        className={`absolute inset-0 bg-cover bg-center bg-no-repeat transition-opacity duration-1000 scale-[1.03] ${
          era === 'botw' ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ backgroundImage: "url('/art/hyrule-wild-botw.webp')" }}
      />

      {/* 大气层次遮罩：保留上部明亮通透的赛璐璐天空感，同时确保文字高可读性 */}
      <div
        className="absolute inset-0 transition-all duration-700"
        style={{
          background:
            era === 'totk'
              ? 'linear-gradient(180deg, rgba(14,19,20,0.56) 0%, rgba(14,16,15,0.74) 48%, rgba(12,12,11,0.92) 100%)'
              : 'linear-gradient(180deg, rgba(13,18,24,0.58) 0%, rgba(14,16,20,0.76) 48%, rgba(12,12,14,0.92) 100%)',
        }}
      />

      {/* 温暖晨曦 / 暮光丁达尔柔光 */}
      <div
        className="absolute -top-24 right-[10%] w-[520px] h-[520px] rounded-full blur-3xl opacity-30 transition-colors duration-700"
        style={{
          background:
            era === 'totk'
              ? 'radial-gradient(circle, rgba(255,228,132,0.55) 0%, rgba(79,227,181,0.12) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(255,198,108,0.5) 0%, rgba(60,211,252,0.16) 55%, transparent 75%)',
        }}
      />

      {/* 60fps 飘浮光尘粒子层 */}
      <canvas ref={particleCanvasRef} className="absolute inset-0 w-full h-full" />
    </div>
  );
};
