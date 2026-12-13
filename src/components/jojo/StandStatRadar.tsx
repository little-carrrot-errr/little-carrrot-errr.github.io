import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { playTabSwitch } from '../../utils/sound';

export interface StandAxis {
  id: string;
  label: string;
  jp: string;
  rank: 'A' | 'S' | '∞';
  value: number; // 0..1
  proof: string;
}

const STAND_AXES: StandAxis[] = [
  {
    id: 'power',
    label: '破坏力 · 架构攻坚',
    jp: '破壊力',
    rank: 'A',
    value: 0.96,
    proof: '主导云端 Agent 平台“多云沙箱化”与“多副本网关”两次核心升级，攻克跨云空闲销毁连接反转与活跃升级死锁。',
  },
  {
    id: 'speed',
    label: '速度 · 极致响应',
    jp: 'スピード',
    rank: 'A',
    value: 0.94,
    proof: '多云沙箱按需唤醒 P50 1.6–3.5s；20 万+ DAU 社区推荐接口 P99 由 1187ms 压降至 460ms（降幅 61%）。',
  },
  {
    id: 'range',
    label: '射程 · 三地覆盖',
    jp: '射程距離',
    rank: 'A',
    value: 0.95,
    proof: '国内/海外三区域合规部署（K8s / 阿里云 FC / AWS AgentCore），覆盖 Web、飞书群、Wave 硬件与 Cursor MCP。',
  },
  {
    id: 'durability',
    label: '持续力 · 生产稳态',
    jp: '持続力',
    rank: 'A',
    value: 0.98,
    proof: '日均万级 AI 流水线端到端成功率 99.9%，社区二级缓存命中率近 100%，国内/海外三地生产零 P0 事故。',
  },
  {
    id: 'precision',
    label: '精密动作 · 零误差',
    jp: '精密動作性',
    rank: 'A',
    value: 0.95,
    proof: '重构消息排序窗口收敛跨节点丢消息、重复调度与串话；跨会议三路 RAG 原文溯源；支付幂等与对账保障一致。',
  },
  {
    id: 'potential',
    label: '成长性 · AI 原生',
    jp: '成長性',
    rank: '∞',
    value: 1.0,
    proof: '从社区后端快速跃迁至云端 Agent 架构与 Agent-Native SDLC 共建者，获 2025 年度“影石英雄”与百万 AI 基金优秀项目。',
  },
];

interface StandStatRadarProps {
  accent: string;
  secondary: string;
  paperMode?: boolean;
}

/**
 * 100% 还原《JOJO 的奇妙冒险》正宗六维替身参数圆盘（Stand Stat Wheel）
 * - 点击任意维度点，下方实时展开王卓航对应的真实生产级工程证据
 * - 支持「纸本漫画立绘风」与「暗夜撞色风」双样式适配
 */
export const StandStatRadar: React.FC<StandStatRadarProps> = ({
  accent,
  secondary,
  paperMode = false,
}) => {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const selected = STAND_AXES[selectedIdx];

  const cx = 160;
  const cy = 160;
  const maxR = 104;

  const getPoint = (index: number, ratio: number) => {
    const angle = ((index * 60 - 90) * Math.PI) / 180;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio,
    };
  };

  const statPolygon = STAND_AXES.map((axis, i) => {
    const pt = getPoint(i, axis.value);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  return (
    <div className="space-y-3">
      <div className="relative flex flex-col items-center">
        <svg viewBox="0 0 320 320" className="w-full max-w-[295px] h-auto select-none">
          {/* 外圈经典 JOJO 双刻度圆盘 */}
          <circle
            cx={cx}
            cy={cy}
            r={maxR + 26}
            fill={paperMode ? '#FAF5E8' : 'rgba(10,6,18,0.88)'}
            stroke={paperMode ? '#1A1310' : secondary}
            strokeWidth="3"
          />
          <circle
            cx={cx}
            cy={cy}
            r={maxR + 18}
            fill="none"
            stroke={accent}
            strokeWidth="1.2"
            strokeDasharray="5 4"
          />

          {/* 五级同心参考环（E/D/C/B/A） */}
          {[0.2, 0.4, 0.6, 0.8, 1.0].map((r, idx) => (
            <circle
              key={r}
              cx={cx}
              cy={cy}
              r={maxR * r}
              fill="none"
              stroke={paperMode ? 'rgba(26,19,16,0.25)' : 'rgba(255,255,255,0.18)'}
              strokeWidth={idx === 4 ? '1.6' : '0.9'}
              strokeDasharray={idx === 4 ? '' : '3 3'}
            />
          ))}

          {/* 六方位放射轴 */}
          {STAND_AXES.map((axis, i) => {
            const outer = getPoint(i, 1.02);
            return (
              <line
                key={axis.id}
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke={paperMode ? 'rgba(26,19,16,0.28)' : 'rgba(255,255,255,0.22)'}
                strokeWidth="1"
              />
            );
          })}

          {/* 替身六维发光能力多边形 */}
          <motion.polygon
            points={statPolygon}
            fill={accent}
            fillOpacity="0.34"
            stroke={secondary}
            strokeWidth="2.8"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            style={{
              transformOrigin: `${cx}px ${cy}px`,
              filter: `drop-shadow(0 0 12px ${accent})`,
            }}
          />

          {/* 六个可点击顶点 + 字母评级圆标 */}
          {STAND_AXES.map((axis, i) => {
            const pt = getPoint(i, axis.value);
            const labelPt = getPoint(i, 1.24);
            const isSel = i === selectedIdx;

            return (
              <g
                key={axis.id}
                onClick={() => {
                  playTabSwitch();
                  setSelectedIdx(i);
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSel ? 7 : 4.5}
                  fill={isSel ? '#FFF' : secondary}
                  stroke="#0A0612"
                  strokeWidth="2"
                />
                <circle
                  cx={labelPt.x}
                  cy={labelPt.y}
                  r="14"
                  fill={isSel ? accent : '#130B22'}
                  stroke={isSel ? '#FFF' : secondary}
                  strokeWidth="2"
                />
                <text
                  x={labelPt.x}
                  y={labelPt.y + 4.5}
                  textAnchor="middle"
                  fill={isSel ? '#FFF' : secondary}
                  fontSize="13"
                  fontWeight="900"
                  fontFamily="Bangers, sans-serif"
                >
                  {axis.rank}
                </text>
              </g>
            );
          })}

          {/* 中心替身星印 */}
          <polygon
            points="160,148 164,156 173,157 166,163 168,172 160,167 152,172 154,163 147,157 156,156"
            fill={secondary}
          />
        </svg>

        {/* 维度快捷按钮网格 */}
        <div className="grid grid-cols-3 gap-1.5 w-full mt-1">
          {STAND_AXES.map((axis, i) => {
            const isSel = i === selectedIdx;
            return (
              <button
                key={axis.id}
                type="button"
                onClick={() => {
                  playTabSwitch();
                  setSelectedIdx(i);
                }}
                className={`px-2 py-1 text-[11px] font-bold border-2 transition-all flex items-center justify-between ${
                  isSel
                    ? 'bg-[#FFD23F] text-[#1A1310] border-[#1A1310] shadow-[3px_3px_0_#1A1310]'
                    : paperMode
                    ? 'bg-[#F4ECD8] text-[#1A1310] border-[#1A1310]/60 hover:bg-[#FFD23F]/40'
                    : 'bg-black/65 text-white/85 border-white/25 hover:border-[#FFD23F]'
                }`}
              >
                <span className="truncate">{axis.jp}</span>
                <span className="font-mono-tech font-black ml-1">{axis.rank}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 选中维度的真实工程战绩 */}
      <motion.div
        key={selected.id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className={`p-3 border-2 shadow-[4px_4px_0_#1A1310] ${
          paperMode
            ? 'bg-[#FFFDF6] border-[#1A1310] text-[#1A1310]'
            : 'bg-black/75 border-[#FFD23F] text-white'
        }`}
      >
        <div className="flex items-center justify-between text-xs font-black mb-1">
          <span style={{ color: paperMode ? '#E62958' : secondary }}>
            ★ {selected.label}（{selected.jp}）
          </span>
          <span
            className="px-1.5 py-0.5 text-[11px] font-mono-tech text-black border border-[#1A1310]"
            style={{ backgroundColor: secondary }}
          >
            RANK {selected.rank}
          </span>
        </div>
        <p className={`text-xs leading-relaxed ${paperMode ? 'text-[#2B221D]' : 'text-white/90'}`}>
          {selected.proof}
        </p>
      </motion.div>
    </div>
  );
};
