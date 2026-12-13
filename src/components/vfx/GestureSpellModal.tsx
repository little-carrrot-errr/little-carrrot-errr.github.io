import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, CameraOff, Hand, ShieldCheck, Sparkles, X } from 'lucide-react';

export type GestureSpellKey = 'peace' | 'pray' | 'ok' | 'fist' | 'palm';

export interface GestureSpellMapping {
  key: GestureSpellKey;
  icon: string;
  gestureName: string;
  spellName: string;
  accent: string;
}

interface GestureSpellModalProps {
  open: boolean;
  worldTitle: string;
  accent: string;
  mappings: GestureSpellMapping[];
  onClose: () => void;
  onTriggerSpell: (key: GestureSpellKey) => void;
}

interface Landmark {
  x: number;
  y: number;
  z: number;
}

const HAND_CONNECTIONS: Array<[number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

/** 基于 21 个手部关键点实时分类五大结印手势 */
function classifyHandSign(hands: Landmark[][]): GestureSpellKey | null {
  if (!hands || hands.length === 0) return null;

  // 双手合十（两只手掌中心靠近）→ 伏魔御厨子 / 炎之呼吸
  if (hands.length >= 2) {
    const p1 = hands[0][9];
    const p2 = hands[1][9];
    if (Math.hypot(p1.x - p2.x, p1.y - p2.y) < 0.22) {
      return 'pray';
    }
  }

  const lm = hands[0];
  const dist = (a: number, b: number) => Math.hypot(lm[a].x - lm[b].x, lm[a].y - lm[b].y);

  const indexUp = lm[8].y < lm[6].y - 0.025;
  const middleUp = lm[12].y < lm[10].y - 0.025;
  const ringUp = lm[16].y < lm[14].y - 0.02;
  const pinkyUp = lm[20].y < lm[18].y - 0.02;
  const thumbIndexPinch = dist(4, 8) < 0.065;

  // 👌 OK 圈手势（拇指食指捏合，中指无名指小指张开）→ 秤金次坐杀搏徒 / 雷之呼吸
  if (thumbIndexPinch && middleUp && (ringUp || pinkyUp)) {
    return 'ok';
  }
  // ✌️ 剪刀手 / 交叉双指（食指+中指伸直，无名指+小指弯曲）→ 无量空处 / 火之神神乐
  if (indexUp && middleUp && !ringUp && !pinkyUp) {
    return 'peace';
  }
  // ✊ 握拳（四指全部弯曲）→ 黑闪 / 欧拉连打
  if (!indexUp && !middleUp && !ringUp && !pinkyUp) {
    return 'fist';
  }
  // 🖐️ 五指全张 → 虚式茈 / 时停 / 水柱凪
  if (indexUp && middleUp && ringUp && pinkyUp) {
    return 'palm';
  }
  return null;
}

/**
 * 浏览器纯本地摄像头手势结印施法（MediaPipe HandLandmarker + 咒力霓虹手部骨架）
 * - 100% 本地 WebAssembly/WebGL 推理，绝不上传任何画面
 * - 支持迷你画中画（PiP）悬浮边逛主页边结印，同时为无摄像头设备提供一键结印模拟台
 */
export const GestureSpellModal: React.FC<GestureSpellModalProps> = ({
  open,
  worldTitle,
  accent,
  mappings,
  onClose,
  onTriggerSpell,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const onTriggerRef = useRef(onTriggerSpell);
  onTriggerRef.current = onTriggerSpell;

  const [camState, setCamState] = useState<'idle' | 'loading' | 'active' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [detected, setDetected] = useState<GestureSpellKey | null>(null);
  const [holdPct, setHoldPct] = useState(0);
  const [minimized, setMinimized] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCamState('idle');
    setDetected(null);
    setHoldPct(0);
  }, []);

  useEffect(() => {
    if (!open) {
      stopCamera();
      setMinimized(false);
    }
  }, [open, stopCamera]);

  useEffect(() => {
    return () => stopCamera();
  }, [stopCamera]);

  const startCamera = async () => {
    setCamState('loading');
    setErrorMsg('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 480, height: 360, facingMode: 'user' },
        audio: false,
      });
      streamRef.current = stream;

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
      }

      // 动态加载本地安装的 @mediapipe/tasks-vision
      const vision = await import('@mediapipe/tasks-vision');
      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );
      const landmarker = await vision.HandLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 2,
      });

      setCamState('active');

      let animId = 0;
      let lastKey: GestureSpellKey | null = null;
      let holdStart = 0;
      let lastTriggerTime = 0;

      const loop = () => {
        if (!streamRef.current || !videoRef.current || !canvasRef.current) return;
        const vid = videoRef.current;
        const cvs = canvasRef.current;
        const ctx = cvs.getContext('2d');

        if (vid.readyState >= 2 && ctx) {
          if (cvs.width !== vid.videoWidth || cvs.height !== vid.videoHeight) {
            cvs.width = vid.videoWidth || 480;
            cvs.height = vid.videoHeight || 360;
          }
          ctx.clearRect(0, 0, cvs.width, cvs.height);

          const res = landmarker.detectForVideo(vid, performance.now());
          const hands = (res.landmarks ?? []) as Landmark[][];

          // 绘制发光咒力手部骨架（镜像坐标）
          ctx.save();
          ctx.strokeStyle = accent;
          ctx.lineWidth = 3;
          ctx.shadowBlur = 14;
          ctx.shadowColor = accent;
          for (const hand of hands) {
            for (const [a, b] of HAND_CONNECTIONS) {
              const pa = hand[a];
              const pb = hand[b];
              ctx.beginPath();
              ctx.moveTo((1 - pa.x) * cvs.width, pa.y * cvs.height);
              ctx.lineTo((1 - pb.x) * cvs.width, pb.y * cvs.height);
              ctx.stroke();
            }
            ctx.fillStyle = '#FFFFFF';
            for (const pt of hand) {
              ctx.beginPath();
              ctx.arc((1 - pt.x) * cvs.width, pt.y * cvs.height, 4, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();

          const now = performance.now();
          const key = classifyHandSign(hands);
          setDetected(key);

          if (key && now - lastTriggerTime > 2600) {
            if (key !== lastKey) {
              lastKey = key;
              holdStart = now;
              setHoldPct(0);
            } else {
              const pct = Math.min(100, ((now - holdStart) / 520) * 100);
              setHoldPct(pct);
              if (pct >= 100) {
                lastTriggerTime = now;
                lastKey = null;
                setHoldPct(0);
                onTriggerRef.current(key);
              }
            }
          } else {
            lastKey = null;
            setHoldPct(0);
          }
        }

        animId = window.requestAnimationFrame(loop);
      };

      animId = window.requestAnimationFrame(loop);

      // 停止流时清理检测循环与模型
      stream.getTracks()[0].addEventListener('ended', () => {
        window.cancelAnimationFrame(animId);
        landmarker.close();
      });
    } catch (err) {
      stopCamera();
      setCamState('error');
      setErrorMsg(
        err instanceof Error
          ? `未检测到摄像头或已拒绝权限（${err.message}），你也可以直接点击下方结印手势按钮体验！`
          : '无法开启摄像头，你可以直接点击下方结印按钮模拟施法！'
      );
    }
  };

  if (!open) return null;

  const activeMapping = mappings.find((m) => m.key === detected);

  // 迷你画中画模式：悬浮在左上角，边浏览页面边对着摄像头结印！
  if (minimized) {
    return (
      <div
        className="fixed top-18 left-4 z-[195] w-52 rounded-lg overflow-hidden bg-[#080912]/95 border-2 shadow-[0_12px_40px_rgba(0,0,0,0.85)]"
        style={{ borderColor: accent }}
      >
        <div className="flex items-center justify-between px-2.5 py-1.5 bg-black/80 text-[10px] font-mono-tech text-white">
          <span className="inline-flex items-center gap-1" style={{ color: accent }}>
            <Hand className="w-3 h-3" /> 结印识别中
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMinimized(false)}
              className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px]"
            >
              展开
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-0.5 rounded hover:bg-white/20"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </div>
        <div className="relative aspect-[4/3] bg-black">
          <video
            ref={videoRef}
            playsInline
            muted
            className="w-full h-full object-cover scale-x-[-1] opacity-85"
          />
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
          {activeMapping && (
            <div className="absolute bottom-1.5 inset-x-1.5 px-2 py-1 rounded bg-black/85 text-[10px] font-bold text-center text-white">
              {activeMapping.icon} {activeMapping.spellName} ({Math.round(holdPct)}%)
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/78 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="relative w-full max-w-2xl rounded-xl bg-[#0B0C16] border-2 shadow-[0_24px_80px_rgba(0,0,0,0.92)] overflow-hidden text-slate-100"
        style={{ borderColor: `${accent}AA` }}
      >
        {/* 顶栏 */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-black/45">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center border"
              style={{ borderColor: accent, color: accent, background: `${accent}18` }}
            >
              <Hand className="w-4 h-4" />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base text-white">
                摄像头体感结印施法 · {worldTitle}
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>MediaPipe 100% 浏览器本地识别 · 画面绝不上传云端</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {camState === 'active' && (
              <button
                type="button"
                onClick={() => setMinimized(true)}
                className="px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-white"
              >
                悬浮窗
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 主体：左侧摄像头画面 + 右侧 5 大结印招式表 */}
        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6 flex flex-col gap-3">
            <div className="relative aspect-[4/3] rounded-lg overflow-hidden bg-black border border-white/15 flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                className={`w-full h-full object-cover scale-x-[-1] ${
                  camState === 'active' ? 'opacity-90' : 'opacity-0'
                }`}
              />
              <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

              {camState !== 'active' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center gap-2.5">
                  <Camera className="w-9 h-9 opacity-60" style={{ color: accent }} />
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {camState === 'loading'
                      ? '正在加载本地 MediaPipe 手部模型（首次约 2 秒）…'
                      : errorMsg || '开启摄像头后对着镜头比出右侧手势保持 0.5 秒，即可隔空展开领域！'}
                  </p>
                </div>
              )}

              {activeMapping && camState === 'active' && (
                <div className="absolute bottom-2 inset-x-2 p-2 rounded bg-black/85 border border-white/20">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>
                      {activeMapping.icon} 识别到：{activeMapping.gestureName}
                    </span>
                    <span style={{ color: activeMapping.accent }}>
                      {activeMapping.spellName}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full transition-all duration-75"
                      style={{ width: `${holdPct}%`, backgroundColor: activeMapping.accent }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              {camState !== 'active' ? (
                <button
                  type="button"
                  disabled={camState === 'loading'}
                  onClick={startCamera}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-black font-bold text-xs sm:text-sm transition-transform hover:brightness-110 disabled:opacity-60"
                  style={{ backgroundColor: accent }}
                >
                  <Camera className="w-4 h-4" />
                  <span>{camState === 'loading' ? '模型加载中…' : '开启摄像头结印'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs sm:text-sm"
                >
                  <CameraOff className="w-4 h-4" />
                  <span>关闭摄像头</span>
                </button>
              )}
            </div>
          </div>

          <div className="md:col-span-6 space-y-2">
            <div className="text-xs font-mono-tech text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" style={{ color: accent }} />
              <span>结印对照表（也可直接点击模拟释放）</span>
            </div>
            <div className="space-y-2">
              {mappings.map((m) => {
                const isHit = detected === m.key;
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => {
                      onTriggerSpell(m.key);
                      if (camState !== 'active') onClose();
                    }}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all flex items-center justify-between gap-2 ${
                      isHit
                        ? 'bg-white/15 scale-[1.02]'
                        : 'bg-white/[0.04] border-white/10 hover:bg-white/10 hover:border-white/30'
                    }`}
                    style={isHit ? { borderColor: m.accent } : undefined}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="text-xl shrink-0">{m.icon}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">
                          {m.gestureName}
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: m.accent }}>
                          → {m.spellName}
                        </div>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-black/50 border border-white/15 text-[10px] font-mono-tech text-slate-300 shrink-0">
                      点击测试
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
