import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, RefreshCw, Sparkles, X } from 'lucide-react';
import { playJojoSlam } from '../../utils/sound';

interface VisitorStandCardModalProps {
  open: boolean;
  interactionCount: number;
  onClose: () => void;
}

const STAND_PRESETS = [
  { name: 'OFFER EXPERIENCE', jp: 'オファー・エクスペリエンス', ability: '一眼锁定顶配 AI Agent 架构师，面试直通终面！' },
  { name: 'STAR REVIEWER', jp: 'スター・レビュアー', ability: '0.1 秒精密看穿微虚拟机沙箱与高并发系统本质！' },
  { name: 'GOLDEN ARCHITECT', jp: 'ゴールデン・アーキテクト', ability: '将任何分布式难题化作黄金比例的零 P0 架构！' },
  { name: 'CRAZY DEPLOY', jp: 'クレイジー・デプロイ', ability: '修复一切线上 Bug 并令系统瞬间恢复至最佳状态！' },
];

const GRADES = ['A', 'A', 'S', 'A', '∞', 'B'] as const;

/**
 * JOJO「访客专属替身档案卡生成器」（900×1200 高清荒木线漫画风 PNG 一键导出！）
 */
export const VisitorStandCardModal: React.FC<VisitorStandCardModalProps> = ({
  open,
  interactionCount,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [visitorName, setVisitorName] = useState('特邀面试官');
  const [presetIdx, setPresetIdx] = useState(0);
  const [seed, setSeed] = useState(1);

  const preset = STAND_PRESETS[presetIdx];

  useEffect(() => {
    if (!open || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 900;
    const H = 1200;
    canvas.width = W;
    canvas.height = H;

    // 1. 复古漫画卡纸底色 + 网点纹理
    ctx.fillStyle = '#F6EDD9';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(230, 41, 88, 0.08)';
    for (let y = 16; y < H; y += 22) {
      for (let x = 16; x < W; x += 22) {
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. 斜向黄金之风撞色条
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 250);
    ctx.lineTo(0, 310);
    ctx.closePath();
    ctx.fillStyle = '#1A0A2E';
    ctx.fill();
    ctx.restore();

    // 粗墨线漫画外框
    ctx.strokeStyle = '#120D0A';
    ctx.lineWidth = 18;
    ctx.strokeRect(24, 24, W - 48, H - 48);

    // 顶部角标
    ctx.fillStyle = '#FFD23F';
    ctx.fillRect(58, 56, 360, 44);
    ctx.strokeStyle = '#120D0A';
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 56, 360, 44);
    ctx.fillStyle = '#120D0A';
    ctx.font = '900 22px monospace';
    ctx.fillText('STAND USER PROFILE · ARAKI ED.', 74, 86);

    // 巨大ゴゴゴ装饰
    ctx.save();
    ctx.fillStyle = '#E62958';
    ctx.font = '900 84px sans-serif';
    ctx.fillText('ゴゴ', 670, 145);
    ctx.fillStyle = '#FFD23F';
    ctx.fillText('ゴゴ', 662, 138);
    ctx.restore();

    // 访客姓名与替身名
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px "Noto Sans SC", sans-serif';
    ctx.fillText(`替身使者：${visitorName || '神秘访客'}`, 60, 175);

    ctx.fillStyle = '#FFD23F';
    ctx.font = '900 44px Impact, sans-serif';
    ctx.fillText(`『 ${preset.name} 』`, 60, 238);

    // 3. 中央六维替身参数大圆盘
    const cx = W / 2;
    const cy = 620;
    const maxR = 230;

    // 外圈双环
    ctx.save();
    ctx.strokeStyle = '#120D0A';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR + 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 3;
    for (let ring = 1; ring <= 4; ring++) {
      ctx.strokeStyle = 'rgba(18, 13, 10, 0.25)';
      ctx.beginPath();
      ctx.arc(cx, cy, (maxR / 4) * ring, 0, Math.PI * 2);
      ctx.stroke();
    }

    const labels = ['破坏力', '速度', '射程距离', '持续力', '精密动作性', '成长性'];
    const baseBonus = Math.min(0.18, interactionCount * 0.02);
    const values = labels.map((_, i) => {
      const v = 0.68 + (((seed * 17 + i * 29 + presetIdx * 13) % 28) / 100) + baseBonus;
      return Math.min(0.98, v);
    });

    // 六轴线与标签
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const ex = cx + Math.cos(ang) * maxR;
      const ey = cy + Math.sin(ang) * maxR;
      ctx.strokeStyle = 'rgba(18,13,10,0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const lx = cx + Math.cos(ang) * (maxR + 68);
      const ly = cy + Math.sin(ang) * (maxR + 68);
      ctx.fillStyle = '#120D0A';
      ctx.font = '900 24px "Noto Sans SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], lx, ly - 4);

      const grade = values[i] > 0.92 ? '∞' : values[i] > 0.84 ? 'S' : GRADES[i % GRADES.length];
      ctx.fillStyle = '#E62958';
      ctx.font = '900 32px Impact, sans-serif';
      ctx.fillText(grade, lx, ly + 30);
    }

    // 能力填充六边形
    ctx.beginPath();
    values.forEach((v, i) => {
      const ang = -Math.PI / 2 + (i * Math.PI * 2) / 6;
      const px = cx + Math.cos(ang) * maxR * v;
      const py = cy + Math.sin(ang) * maxR * v;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(230, 41, 88, 0.34)';
    ctx.fill();
    ctx.strokeStyle = '#E62958';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();

    // 4. 底部能力说明漫画框
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(62, 935, W - 124, 150);
    ctx.strokeStyle = '#120D0A';
    ctx.lineWidth = 6;
    ctx.strokeRect(62, 935, W - 124, 150);

    ctx.fillStyle = '#E62958';
    ctx.font = '900 24px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`STAND ABILITY · ${preset.jp}`, 88, 978);

    ctx.fillStyle = '#120D0A';
    ctx.font = 'bold 26px "Noto Sans SC", sans-serif';
    ctx.fillText(preset.ability, 88, 1024);

    ctx.fillStyle = '#4A3B31';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(
      `协同契合度：99.9% · 本次站内探索能量：${Math.max(1, interactionCount)} 次 · 王卓航奇妙简历签发`,
      88,
      1064
    );

    // 底栏签章
    ctx.fillStyle = '#120D0A';
    ctx.font = '900 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('★ TO BE CONTINUED · LITTLE-CARRROT-ERRR.GITHUB.IO ★', W / 2, 1138);
  }, [open, visitorName, presetIdx, seed, interactionCount, preset]);

  if (!open) return null;

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    playJojoSlam();
    const link = document.createElement('a');
    link.download = `JOJO替身卡_${visitorName || '访客'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="fixed inset-0 z-[210] flex items-center justify-center p-4 bg-black/82 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-3xl bg-[#FAF5E8] text-[#120D0A] border-[4px] border-[#120D0A] shadow-[12px_12px_0_#E62958] overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-3 bg-[#1A0A2E] text-[#FFD23F] border-b-[4px] border-[#120D0A]">
          <div className="font-jojo text-xl tracking-wider flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            <span>VISITOR STAND CARD · 访客专属替身卡生成器</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 bg-[#E62958] text-white border-2 border-[#120D0A] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-5 overflow-y-auto items-center">
          <div className="md:col-span-6 flex justify-center">
            <canvas
              ref={canvasRef}
              className="w-full max-w-[300px] aspect-[3/4] border-2 border-[#120D0A] shadow-[6px_6px_0_#120D0A]"
            />
          </div>

          <div className="md:col-span-6 space-y-4">
            <div>
              <label className="block text-xs font-black uppercase tracking-wider mb-1.5">
                替身使者署名（支持自定义）
              </label>
              <input
                type="text"
                value={visitorName}
                maxLength={14}
                onChange={(e) => setVisitorName(e.target.value)}
                className="w-full px-3 py-2 bg-white border-[3px] border-[#120D0A] font-bold text-sm focus:outline-none focus:bg-[#FFFDF2]"
              />
            </div>

            <div>
              <div className="text-xs font-black uppercase tracking-wider mb-1.5">
                选择替身形态
              </div>
              <div className="grid grid-cols-2 gap-2">
                {STAND_PRESETS.map((st, idx) => (
                  <button
                    key={st.name}
                    type="button"
                    onClick={() => {
                      playJojoSlam();
                      setPresetIdx(idx);
                    }}
                    className={`p-2 text-left border-2 border-[#120D0A] text-xs font-black transition-all ${
                      presetIdx === idx
                        ? 'bg-[#FFD23F] shadow-[3px_3px_0_#E62958] -translate-y-0.5'
                        : 'bg-white hover:bg-[#FFF3C4]'
                    }`}
                  >
                    {st.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  playJojoSlam();
                  setSeed((s) => s + 1);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white hover:bg-[#FFD23F] border-[3px] border-[#120D0A] font-black text-xs shadow-[4px_4px_0_#120D0A]"
              >
                <RefreshCw className="w-4 h-4" />
                <span>重骰六维</span>
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#E62958] hover:bg-[#FF3D71] text-white border-[3px] border-[#120D0A] font-black text-xs shadow-[4px_4px_0_#120D0A]"
              >
                <Download className="w-4 h-4" />
                <span>保存高清替身卡 PNG</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
