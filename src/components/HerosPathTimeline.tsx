import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Award, Briefcase, GraduationCap, MapPin, Play } from 'lucide-react';
import { HEROS_PATH_NODES, PROFILE } from '../data/profile';
import { playShrineDiscover } from '../utils/sound';
import { HyruleEra } from './ThreeHyruleHero';

interface HerosPathTimelineProps {
  era: HyruleEra;
  korokSlot?: React.ReactNode;
}

/**
 * 创意模块：致敬 BotW / TotK「英雄的足迹（Hero's Path）」模式
 * - 用海拉鲁绿色足迹轨迹线串联本科 → 硕士 → 社区后端 → Insight AI → 云端 Agent 平台
 * - 支持一键重放探索足迹动画，点击各神庙坐标展开里程碑
 */
export const HerosPathTimeline: React.FC<HerosPathTimelineProps> = ({
  era,
  korokSlot,
}) => {
  const [activeIdx, setActiveIdx] = useState(HEROS_PATH_NODES.length - 1);
  const [replayKey, setReplayKey] = useState(0);

  const eraAccent = era === 'totk' ? '#4FE3B5' : '#3CD3FC';
  const activeNode = HEROS_PATH_NODES[activeIdx] ?? HEROS_PATH_NODES[0];

  const handleReplay = () => {
    playShrineDiscover();
    setReplayKey((k) => k + 1);
    HEROS_PATH_NODES.forEach((_, idx) => {
      window.setTimeout(() => {
        setActiveIdx(idx);
      }, idx * 360);
    });
  };

  // 构建平滑 SVG 折线坐标
  const polylinePoints = HEROS_PATH_NODES.map((n) => `${n.x * 10},${n.y * 3}`).join(' ');

  return (
    <section id="chronicle" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-16">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <div
            className="font-mono-tech text-xs tracking-[0.2em] uppercase"
            style={{ color: eraAccent }}
          >
            HERO&apos;S PATH MODE · 英雄的足迹与荣誉
          </div>
          <h2 className="font-hyrule text-2xl sm:text-3xl font-bold text-[#E9E1D1] mt-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]">
            海拉鲁探索轨迹 · 成长履历
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {korokSlot}
          <button
            type="button"
            onClick={handleReplay}
            className="hyrule-btn hyrule-btn-accent px-3.5 py-1.5 text-xs"
          >
            <Play className="w-3.5 h-3.5" style={{ color: eraAccent }} />
            <span>重放英雄的足迹</span>
            <span className="hyrule-keycap">X</span>
          </button>
        </div>
      </div>

      {/* ==================== 英雄的足迹交互等高线地图 ==================== */}
      <div className="hyrule-panel p-4 sm:p-6 mb-5 overflow-hidden">
        <div className="relative w-full h-[250px] sm:h-[290px] rounded-[3px] bg-[#161511] border border-[#E2DED3]/22 overflow-hidden">
          {/* 古地图等高线与经纬网纹 */}
          <svg
            viewBox="0 0 1000 300"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            fill="none"
          >
            {/* 地图经纬虚线 */}
            {[200, 400, 600, 800].map((x) => (
              <line key={x} x1={x} y1={0} x2={x} y2={300} stroke="#E2DED3" strokeOpacity="0.08" strokeDasharray="4 6" />
            ))}
            {[75, 150, 225].map((y) => (
              <line key={y} x1={0} y1={y} x2={1000} y2={y} stroke="#E2DED3" strokeOpacity="0.08" strokeDasharray="4 6" />
            ))}

            {/* 地形等高线轮廓 */}
            <path
              d="M-20 260 Q180 185 360 220 T740 120 T1030 65"
              stroke="#E8C468"
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />
            <path
              d="M-20 220 Q200 140 390 175 T760 85 T1030 35"
              stroke="#E8C468"
              strokeOpacity="0.12"
              strokeWidth="1.2"
            />
            <path
              d="M40 295 Q280 230 510 250 T870 165 T1040 120"
              stroke="#4FE3B5"
              strokeOpacity="0.12"
              strokeWidth="1.2"
            />

            {/* 英雄的足迹：经典高亮翡翠绿动态轨迹线 */}
            <motion.polyline
              key={replayKey}
              points={polylinePoints}
              stroke="#13FF59"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeOpacity="0.88"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.55, ease: 'easeInOut' }}
              style={{ filter: 'drop-shadow(0 0 8px rgba(19,255,89,0.75))' }}
            />
          </svg>

          {/* 5 个可点击神庙/鸟望台节点 */}
          {HEROS_PATH_NODES.map((node, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={node.id}
                type="button"
                onClick={() => {
                  playShrineDiscover();
                  setActiveIdx(idx);
                }}
                style={{ left: `${node.x}%`, top: `${node.y}%` }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none z-10"
              >
                {/* 外围脉冲圈 */}
                {isActive && (
                  <span
                    className="absolute -inset-3 rounded-full border animate-sensor-ripple pointer-events-none"
                    style={{ borderColor: eraAccent }}
                  />
                )}
                {/* 神庙菱形图腾图标 */}
                <div
                  className={`w-7 h-7 sm:w-8 sm:h-8 rotate-45 flex items-center justify-center border-2 transition-all ${
                    isActive
                      ? 'bg-[#1D1B14] border-[#FFE465] scale-115 shadow-[0_0_16px_rgba(255,228,101,0.7)]'
                      : 'bg-black/80 border-[#4FE3B5]/70 group-hover:border-[#FFE465] group-hover:scale-110'
                  }`}
                >
                  <span
                    className="-rotate-45 font-mono-tech text-[10px] font-bold"
                    style={{ color: isActive ? '#FFE465' : '#4FE3B5' }}
                  >
                    0{idx + 1}
                  </span>
                </div>

                {/* 节点短标签 */}
                <div
                  className={`mt-2.5 whitespace-nowrap px-2 py-0.5 rounded-[2px] text-[10px] font-medium italic border transition-colors ${
                    isActive
                      ? 'bg-black/90 border-[#FFE465]/80 text-[#FFE465]'
                      : 'bg-black/75 border-[#E2DED3]/20 text-[#E9E1D1]/78 group-hover:text-white'
                  }`}
                >
                  {node.region.split(' · ')[0]}
                </div>
              </button>
            );
          })}
        </div>

        {/* 选中神庙节点的详细冒险记录 */}
        <motion.div
          key={activeNode.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 rounded-[3px] p-4 bg-black/55 border border-[#E2DED3]/22 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech">
              <span className="inline-flex items-center gap-1 text-[#4FE3B5]">
                <MapPin className="w-3.5 h-3.5" />
                {activeNode.region}（高度 {activeNode.altitude}）
              </span>
              <span className="text-[#E9E1D1]/45">·</span>
              <span className="text-[#FFE465]">{activeNode.period}</span>
            </div>
            <h3 className="font-hyrule text-lg font-bold text-[#E9E1D1]">
              {activeNode.title}
            </h3>
            <p className="text-xs sm:text-sm text-[#E9E1D1]/82 leading-relaxed">
              {activeNode.summary}
            </p>
          </div>

          <div className="md:w-72 shrink-0 rounded-[3px] p-3 bg-[#FFE465]/[0.08] border border-[#FFE465]/35">
            <div className="font-mono-tech text-[10px] text-[#FFE465] uppercase mb-1">
              ✦ 阶段解锁里程碑
            </div>
            <div className="text-xs italic font-medium text-[#FFF6DC]">
              {activeNode.milestone}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ==================== 下方：工作履历 + 教育 + 荣誉 ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* 工作经历 */}
        <div className="lg:col-span-7 hyrule-panel p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2DED3]/18 pb-2.5">
            <div className="flex items-center gap-2 font-semibold italic text-[#FFE465]">
              <Briefcase className="w-4 h-4" style={{ color: eraAccent }} />
              <span>{PROFILE.experience.company}</span>
            </div>
            <span className="font-mono-tech text-xs text-[#E9E1D1]/75">
              {PROFILE.experience.title} · {PROFILE.experience.period}
            </span>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm text-[#E9E1D1]/86 leading-relaxed">
            {PROFILE.experience.bullets.map((b) => (
              <li key={b} className="flex items-start gap-2">
                <span style={{ color: eraAccent }} className="mt-0.5">
                  ✦
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 教育 + 荣誉 */}
        <div className="lg:col-span-5 space-y-4">
          <div className="hyrule-panel p-5 space-y-2.5">
            <div className="flex items-center gap-2 font-semibold italic text-sm text-[#FFE465]">
              <GraduationCap className="w-4 h-4" />
              <span>教育背景</span>
            </div>
            {PROFILE.education.map((edu) => (
              <div
                key={edu.school}
                className="flex items-center justify-between gap-2 text-xs sm:text-sm"
              >
                <div>
                  <span className="font-semibold text-[#F5EFE2]">{edu.school}</span> · {edu.major}（{edu.degree}）
                </div>
                <span className="font-mono-tech text-xs text-[#E9E1D1]/65 shrink-0">
                  {edu.period}
                </span>
              </div>
            ))}
          </div>

          <div className="hyrule-panel p-5 space-y-2.5">
            <div className="flex items-center gap-2 font-semibold italic text-sm text-[#FFE465]">
              <Award className="w-4 h-4" />
              <span>荣誉勋章与学术</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PROFILE.honors.map((h) => (
                <span
                  key={h}
                  className="text-xs italic px-2.5 py-1 rounded-[3px] bg-black/55 border border-[#E8C468]/30 text-[#E9E1D1]"
                >
                  {h}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
