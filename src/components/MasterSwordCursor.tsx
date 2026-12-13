import React, { useEffect, useRef, useState } from 'react';
import { playClickSlash } from '../utils/sound';

export type FusedCursorMode = 'none' | 'dragon-horn' | 'zonai-gear' | 'star-crystal';

interface MasterSwordCursorProps {
  enabled: boolean;
  minimalMode: boolean;
  fusedMode?: FusedCursorMode;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  decay: number;
  color: string;
  shape: 'diamond' | 'circle' | 'leaf' | 'ring';
  rotation: number;
  vRot: number;
}

interface SlashArc {
  x: number;
  y: number;
  angle: number;
  radius: number;
  alpha: number;
  color: string;
}

/**
 * 大师剑自定义光标 + 全屏 60fps 塞尔达特效粒子层
 * - 悬停可交互元素时：大师剑觉醒，剑身泛起希卡蓝圣光
 * - 点击任意处：大师剑剑气弧光 + 希卡菱形星屑
 * - 支持监听 hyrule:burst 触发卡带/呀哈哈/女神像/白龙专属特效
 */
export const MasterSwordCursor: React.FC<MasterSwordCursorProps> = ({
  enabled,
  minimalMode,
  fusedMode = 'none',
}) => {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fusedModeRef = useRef<FusedCursorMode>(fusedMode);
  const [isHovering, setIsHovering] = useState(false);
  const [isClicking, setIsClicking] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(true);

  useEffect(() => {
    fusedModeRef.current = fusedMode;
  }, [fusedMode]);

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine)');
    setIsFinePointer(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // 控制 body 光标类（仅在自定义大师剑可见时隐藏系统指针，杜绝任何情况下的鼠标消失）
  useEffect(() => {
    const active = enabled && !minimalMode && isFinePointer && isVisible;
    document.body.classList.toggle('master-sword-active', active);
    return () => {
      document.body.classList.remove('master-sword-active');
    };
  }, [enabled, minimalMode, isFinePointer, isVisible]);

  // 粒子与剑气 Canvas 引擎
  useEffect(() => {
    if (minimalMode) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const particles: Particle[] = [];
    const slashes: SlashArc[] = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (
      x: number,
      y: number,
      style: 'slash' | 'zonai' | 'korok' | 'heart' | 'dragon'
    ) => {
      if (style === 'slash') {
        const mode = fusedModeRef.current;
        if (mode === 'dragon-horn') {
          // 神级龙角余料：双倍金绿十字剑气斩 + 冲击波光环
          slashes.push(
            { x, y, angle: -Math.PI / 4, radius: 28, alpha: 1, color: '#FFE465' },
            { x, y, angle: Math.PI / 4, radius: 26, alpha: 0.95, color: '#4FE3B5' }
          );
          particles.push({
            x,
            y,
            vx: 0,
            vy: 0,
            size: 16,
            alpha: 0.9,
            decay: 0.028,
            color: '#FFE465',
            shape: 'ring',
            rotation: 0,
            vRot: 0,
          });
        } else if (mode === 'zonai-gear') {
          slashes.push({ x, y, angle: -Math.PI / 4, radius: 24, alpha: 0.96, color: '#4FE3B5' });
          particles.push({
            x,
            y,
            vx: 0,
            vy: 0,
            size: 12,
            alpha: 0.85,
            decay: 0.03,
            color: '#4FE3B5',
            shape: 'ring',
            rotation: 0,
            vRot: 0,
          });
        } else if (mode === 'star-crystal') {
          slashes.push(
            { x, y, angle: -Math.PI / 3, radius: 24, alpha: 0.95, color: '#3CD3FC' },
            { x, y, angle: Math.PI / 6, radius: 20, alpha: 0.85, color: '#FFE465' }
          );
        } else {
          slashes.push({
            x,
            y,
            angle: -Math.PI / 4 + (Math.random() - 0.5) * 0.5,
            radius: 16,
            alpha: 0.92,
            color: '#38E8FF',
          });
        }

        const count = mode === 'none' ? 12 : 22;
        for (let i = 0; i < count; i++) {
          const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
          const speed = (mode === 'none' ? 1.6 : 2.3) + Math.random() * 3.4;
          const color =
            mode === 'dragon-horn'
              ? i % 2 === 0
                ? '#FFE465'
                : '#4FE3B5'
              : mode === 'zonai-gear'
              ? i % 3 === 0
                ? '#FFE465'
                : '#4FE3B5'
              : i % 3 === 0
              ? '#E6C26E'
              : '#38E8FF';
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            size: (mode === 'none' ? 2.2 : 3.0) + Math.random() * 2.8,
            alpha: 0.95,
            decay: 0.028 + Math.random() * 0.016,
            color,
            shape: 'diamond',
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.16,
          });
        }
      } else if (style === 'zonai') {
        particles.push({
          x,
          y,
          vx: 0,
          vy: 0,
          size: 14,
          alpha: 0.9,
          decay: 0.025,
          color: '#E6C26E',
          shape: 'ring',
          rotation: 0,
          vRot: 0,
        });
        for (let i = 0; i < 20; i++) {
          const ang = Math.random() * Math.PI * 2;
          const speed = 2.0 + Math.random() * 3.8;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed,
            size: 2.5 + Math.random() * 3.2,
            alpha: 1,
            decay: 0.022 + Math.random() * 0.015,
            color: i % 2 === 0 ? '#E6C26E' : '#4ADE80',
            shape: 'diamond',
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.14,
          });
        }
      } else if (style === 'korok') {
        for (let i = 0; i < 22; i++) {
          const ang = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
          const speed = 1.8 + Math.random() * 3.4;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed - 0.8,
            size: 4 + Math.random() * 4,
            alpha: 1,
            decay: 0.018 + Math.random() * 0.012,
            color: i % 3 === 0 ? '#F7D980' : '#4ADE80',
            shape: 'leaf',
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.12,
          });
        }
      } else if (style === 'heart' || style === 'dragon') {
        const palette =
          style === 'heart'
            ? ['#FB7185', '#FDE68A', '#FFF1F2']
            : ['#FFF7E2', '#E6C26E', '#38E8FF'];
        particles.push({
          x,
          y,
          vx: 0,
          vy: 0,
          size: 18,
          alpha: 0.9,
          decay: 0.02,
          color: palette[1],
          shape: 'ring',
          rotation: 0,
          vRot: 0,
        });
        for (let i = 0; i < 24; i++) {
          const ang = Math.random() * Math.PI * 2;
          const speed = 1.5 + Math.random() * 3.2;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * speed,
            vy: Math.sin(ang) * speed - 0.6,
            size: 2.5 + Math.random() * 3.2,
            alpha: 1,
            decay: 0.018 + Math.random() * 0.012,
            color: palette[i % palette.length],
            shape: 'diamond',
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 0.1,
          });
        }
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      }
      setIsVisible(true);
      const target = e.target as HTMLElement | null;
      const interactive = Boolean(
        target?.closest('a, button, [role="button"], [data-interactive="true"]')
      );
      setIsHovering(interactive);
    };

    const onMouseLeave = () => setIsVisible(false);

    const onMouseDown = (e: MouseEvent) => {
      setIsClicking(true);
      spawnBurst(e.clientX, e.clientY, 'slash');
      playClickSlash();
      setTimeout(() => setIsClicking(false), 140);
    };

    const onCustomBurst = (e: Event) => {
      const { x, y, style } = (e as CustomEvent).detail || {};
      if (typeof x === 'number' && typeof y === 'number') {
        spawnBurst(x, y, style || 'zonai');
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('pointermove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('hyrule:burst', onCustomBurst);

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 绘制大师剑剑气斩击弧光
      for (let i = slashes.length - 1; i >= 0; i--) {
        const s = slashes[i];
        s.radius += 2.6;
        s.alpha -= 0.065;
        if (s.alpha <= 0) {
          slashes.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.strokeStyle = s.color;
        ctx.shadowBlur = 14;
        ctx.shadowColor = s.color;
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, s.angle - 0.85, s.angle + 0.85);
        ctx.stroke();
        ctx.restore();
      }

      // 绘制粒子
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        p.alpha -= p.decay;

        if (p.shape === 'ring') {
          p.size += 3.2;
        } else if (p.shape === 'leaf') {
          p.vy += 0.045;
          p.vx *= 0.985;
        } else {
          p.vx *= 0.96;
          p.vy *= 0.96;
        }

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;

        if (p.shape === 'ring') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.stroke();
        } else if (p.shape === 'diamond') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -p.size);
          ctx.lineTo(p.size * 0.65, 0);
          ctx.lineTo(0, p.size);
          ctx.lineTo(-p.size * 0.65, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'leaf') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('pointermove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('hyrule:burst', onCustomBurst);
    };
  }, [minimalMode]);

  if (minimalMode) return null;

  return (
    <>
      {/* 全屏粒子画布（置于所有弹窗与能力轮盘之上） */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 z-[9998] pointer-events-none"
      />

      {/* 自定义大师剑 SVG 光标（始终置顶，绝不被弹窗/能力轮盘遮挡） */}
      {enabled && isFinePointer && (
        <div
          ref={cursorRef}
          className="fixed top-0 left-0 z-[9999] pointer-events-none will-change-transform"
          style={{ opacity: isVisible ? 1 : 0, transition: 'opacity 140ms ease' }}
        >
          <div
            className="origin-top-left transition-transform duration-100"
            style={{
              transform: `translate(-3px, -3px) rotate(${isClicking ? '-16deg' : '0deg'}) scale(${isHovering ? 1.12 : 1})`,
            }}
          >
            <svg
              width={fusedMode !== 'none' ? '44' : '38'}
              height={fusedMode !== 'none' ? '44' : '38'}
              viewBox="0 0 40 40"
              fill="none"
              className={
                fusedMode === 'dragon-horn'
                  ? 'drop-shadow-[0_0_12px_rgba(255,228,101,0.95)]'
                  : fusedMode === 'zonai-gear'
                  ? 'drop-shadow-[0_0_12px_rgba(79,227,181,0.95)]'
                  : isHovering
                  ? 'drop-shadow-[0_0_10px_rgba(56,232,255,0.95)]'
                  : 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]'
              }
            >
              {/* 余料建造实时附魔在大师剑剑尖的佐纳乌核心 */}
              {fusedMode === 'dragon-horn' && (
                <>
                  <path
                    d="M1 1 L13 3.5 L8.5 8.5 L3.5 13 Z"
                    fill="#FFE465"
                    stroke="#4FE3B5"
                    strokeWidth="1.2"
                  />
                  <circle cx="8" cy="8" r="6" stroke="#4FE3B5" strokeWidth="1" strokeDasharray="3 2" opacity="0.85" />
                </>
              )}
              {fusedMode === 'zonai-gear' && (
                <circle
                  cx="8"
                  cy="8"
                  r="6.2"
                  fill="rgba(79,227,181,0.22)"
                  stroke="#4FE3B5"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
              )}
              {fusedMode === 'star-crystal' && (
                <polygon
                  points="8,1 10,6 15,8 10,10 8,15 6,10 1,8 6,6"
                  fill="#FFE465"
                  stroke="#3CD3FC"
                  strokeWidth="0.9"
                />
              )}

              {/* 剑尖位于左上角 (2,2)，保证点击热区精准 */}
              {/* 剑刃（附魔或觉醒悬停时泛起专属圣光） */}
              <path
                d="M2.5 2.5 L10 5.5 L26 21.5 L21.5 26 L5.5 10 Z"
                fill={
                  fusedMode === 'dragon-horn'
                    ? '#FFF2B2'
                    : fusedMode === 'zonai-gear'
                    ? '#A8FFE4'
                    : isHovering
                    ? '#B8F6FF'
                    : '#E2EDF8'
                }
                stroke={
                  fusedMode === 'dragon-horn'
                    ? '#FFE465'
                    : fusedMode === 'zonai-gear'
                    ? '#4FE3B5'
                    : isHovering
                    ? '#38E8FF'
                    : '#7FA3C9'
                }
                strokeWidth="1.2"
              />
              {/* 剑脊中线 */}
              <path
                d="M4 4 L23 23"
                stroke={isHovering ? '#38E8FF' : '#FFFFFF'}
                strokeWidth="1.1"
                opacity="0.9"
              />
              {/* 翼状剑格（经典大师剑深蓝/靛紫翼形护手） */}
              <path
                d="M17 28 L20 22 L22 20 L28 17 L31 20 L25 25 L20 31 Z"
                fill="#2E4A8F"
                stroke="#85B8FF"
                strokeWidth="1.1"
              />
              {/* 剑格中心金色菱晶 */}
              <polygon points="23.5,20.5 26,23.5 23.5,26 20.5,23.5" fill="#E6C26E" />
              {/* 剑柄 */}
              <path
                d="M26 26 L34 34"
                stroke="#225B4A"
                strokeWidth="3.6"
                strokeLinecap="round"
              />
              <path
                d="M27.5 27.5 L32.5 32.5"
                stroke="#E6C26E"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
              {/* 剑首金球 */}
              <circle cx="35.5" cy="35.5" r="2.4" fill="#E6C26E" stroke="#FFF4CC" strokeWidth="0.8" />
            </svg>
          </div>
        </div>
      )}
    </>
  );
};
