import React, { useEffect, useState } from 'react';
import { Compass, Radio } from 'lucide-react';
import { KOROKS } from '../data/profile';
import { HyruleEra } from './ThreeHyruleHero';
import { playSensorPulse, playTabSwitch } from '../utils/sound';

interface HyruleHudProps {
  era: HyruleEra;
  heartsFilled: number;
  bonusHearts: number;
  stamina: number; // 0..100
  foundKoroks: number[];
  rupees: number;
  achievementCount: number;
  totalAchievements: number;
}

type WorldLayer = 'sky' | 'surface' | 'depths';

const LAYER_META: Record<
  WorldLayer,
  { name: string; label: string; altitude: number; color: string; anchor: string }
> = {
  sky: {
    name: '初始空岛',
    label: 'SKY',
    altitude: 1480,
    color: '#FFE465',
    anchor: '#top',
  },
  surface: {
    name: '海拉鲁地面',
    label: 'SURFACE',
    altitude: 240,
    color: '#4FE3B5',
    anchor: '#projects',
  },
  depths: {
    name: '圣坛与足迹',
    label: 'SANCTUARY',
    altitude: -45,
    color: '#3CD3FC',
    anchor: '#chronicle',
  },
};

/**
 * 100% 致敬 BotW / TotK 游戏内 HUD：
 * 1. 左上角：红心容器 + 金色临时心 + 绿色圆环精力轮（滚动/拔剑消耗，静置自动回满）
 * 2. 右下角：王国之泪三层世界坐标小地图 + 希卡感应器（靠近未发现呀哈哈时发出波纹脉冲！）
 */
export const HyruleHud: React.FC<HyruleHudProps> = ({
  era,
  heartsFilled,
  bonusHearts,
  stamina,
  foundKoroks,
  rupees,
  achievementCount,
  totalAchievements,
}) => {
  const [layer, setLayer] = useState<WorldLayer>('sky');
  const [coords, setCoords] = useState({ x: 422, y: -168, z: 1480 });
  const [sensorActive, setSensorActive] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, scrollY / docH));

      let nextLayer: WorldLayer = 'sky';
      if (ratio < 0.26) nextLayer = 'sky';
      else if (ratio < 0.72) nextLayer = 'surface';
      else nextLayer = 'depths';

      setLayer(nextLayer);
      setCoords({
        x: Math.round(422 + ratio * 1860),
        y: Math.round(-168 - ratio * 940),
        z: Math.round(1480 - ratio * 1525),
      });
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 当前层级是否有未找到的呀哈哈？若有，希卡感应器亮起脉冲
  const unfoundInLayer = KOROKS.filter(
    (k) => k.zone === layer && !foundKoroks.includes(k.id)
  );
  const sensorDetecting = sensorActive && unfoundInLayer.length > 0;

  const isLowStamina = stamina < 25;
  const staminaColor = isLowStamina ? '#F15050' : '#13FF59';
  const showStamina = stamina < 99.5;

  const jumpToLayer = (target: WorldLayer) => {
    playTabSwitch();
    const el = document.querySelector(LAYER_META[target].anchor);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* ==================== 左上角：红心容器 + 卢比 + 动态精力轮 ==================== */}
      <div className="fixed top-15 left-2 sm:left-5 z-40 pointer-events-none flex flex-col gap-1.5 scale-90 sm:scale-100 origin-top-left">
        <div className="flex items-center gap-2 bg-black/55 backdrop-blur-md px-3 py-1.5 rounded-[4px] border border-[#E2DED3]/25 shadow-lg">
          {/* 5 颗基础红心 */}
          <div className="flex items-center gap-1" title="心之容器（向海利亚女神像祈祷可完全恢复）">
            {[1, 2, 3, 4, 5].map((i) => {
              const filled = i <= heartsFilled;
              return (
                <svg key={i} viewBox="0 0 24 22" className="w-4 h-3.5 drop-shadow-[0_1px_4px_rgba(0,0,0,0.8)]">
                  <path
                    d="M12 20.5 C12 20.5 2 14.2 2 7.2 C2 3.8 4.6 1.5 7.6 1.5 C9.5 1.5 11.2 2.5 12 4.1 C12.8 2.5 14.5 1.5 16.4 1.5 C19.4 1.5 22 3.8 22 7.2 C22 14.2 12 20.5 12 20.5 Z"
                    fill={filled ? '#F1362F' : '#363930'}
                    stroke="#E9E1D1"
                    strokeWidth="1.4"
                  />
                  {filled && (
                    <circle cx="7.5" cy="6.2" r="1.6" fill="#FF9E9A" opacity="0.85" />
                  )}
                </svg>
              );
            })}
            {/* 金色临时心之容器（全收集呀哈哈解锁） */}
            {Array.from({ length: bonusHearts }).map((_, idx) => (
              <svg
                key={`bonus-${idx}`}
                viewBox="0 0 24 22"
                className="w-4 h-3.5 drop-shadow-[0_0_6px_rgba(255,228,101,0.85)]"
              >
                <path
                  d="M12 20.5 C12 20.5 2 14.2 2 7.2 C2 3.8 4.6 1.5 7.6 1.5 C9.5 1.5 11.2 2.5 12 4.1 C12.8 2.5 14.5 1.5 16.4 1.5 C19.4 1.5 22 3.8 22 7.2 C22 14.2 12 20.5 12 20.5 Z"
                  fill="#FFE465"
                  stroke="#FFF8D6"
                  strokeWidth="1.4"
                />
              </svg>
            ))}
          </div>

          <span className="w-[1px] h-3.5 bg-[#E2DED3]/25" />

          {/* 绿色卢比计数 + 成就数 */}
          <div className="flex items-center gap-1.5 font-mono-tech text-[11px] text-[#E9E1D1]">
            <svg viewBox="0 0 14 20" className="w-3 h-4">
              <polygon
                points="7,1 13,6 13,14 7,19 1,14 1,6"
                fill="#4FE3B5"
                stroke="#E9E1D1"
                strokeWidth="1.1"
              />
            </svg>
            <span className="font-bold text-[#FFE465]">{rupees}</span>
            <span className="hidden sm:inline text-[#E9E1D1]/55">
              · 成就 {achievementCount}/{totalAchievements}
            </span>
          </div>
        </div>

        {/* 动态绿色精力轮（仅在消耗/恢复期间优雅显现，与游戏一致） */}
        <div
          className={`transition-all duration-300 flex items-center gap-2 ${
            showStamina ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
          }`}
        >
          <div className="relative w-10 h-10 flex items-center justify-center bg-black/55 rounded-full border border-[#E2DED3]/30 shadow-lg">
            <div
              className="w-7 h-7 rounded-full transition-all duration-75"
              style={{
                background: `conic-gradient(${staminaColor} ${stamina * 3.6}deg, rgba(54,57,48,0.75) 0deg)`,
                WebkitMask: 'radial-gradient(farthest-side, transparent 54%, #000 56%)',
                mask: 'radial-gradient(farthest-side, transparent 54%, #000 56%)',
                filter: `drop-shadow(0 0 6px ${staminaColor})`,
              }}
            />
          </div>
          <span
            className="text-[11px] font-mono-tech font-semibold px-2 py-0.5 bg-black/60 rounded-[3px] border border-[#E2DED3]/20"
            style={{ color: staminaColor }}
          >
            {isLowStamina ? '精力不足!' : `精力 ${Math.round(stamina)}%`}
          </span>
        </div>
      </div>

      {/* ==================== 右下角：三层世界小地图 + 希卡感应器 ==================== */}
      <div className="fixed bottom-4 right-4 z-40 hidden lg:flex items-end gap-2.5">
        {/* 希卡 / 普尔亚感应器（探测本层隐藏呀哈哈） */}
        <button
          type="button"
          onClick={() => {
            const next = !sensorActive;
            setSensorActive(next);
            if (next) playSensorPulse();
          }}
          title={
            sensorDetecting
              ? `感应到本层附近有 ${unfoundInLayer.length} 只隐藏呀哈哈！(${unfoundInLayer[0]?.clue})`
              : '希卡感应器：当前区域已无隐藏呀哈哈'
          }
          className="relative flex flex-col items-center gap-1 px-2.5 py-2 rounded-[4px] bg-black/72 border border-[#E2DED3]/30 backdrop-blur-md hover:border-[#FFE465] transition-colors"
        >
          <div className="relative flex items-center justify-center w-8 h-8">
            {sensorDetecting && (
              <span
                className="absolute inset-0 rounded-full border animate-sensor-ripple"
                style={{ borderColor: era === 'totk' ? '#4FE3B5' : '#3CD3FC' }}
              />
            )}
            <Radio
              className="w-4 h-4"
              style={{
                color: sensorDetecting
                  ? era === 'totk'
                    ? '#4FE3B5'
                    : '#3CD3FC'
                  : 'rgba(233,225,209,0.4)',
              }}
            />
          </div>
          <span className="font-mono-tech text-[9px] text-[#E9E1D1]/75">
            {sensorDetecting ? `感应:${unfoundInLayer.length}` : '已静默'}
          </span>
        </button>

        {/* 三层高度切换小地图罗盘 */}
        <div className="hyrule-panel px-3.5 py-2.5 w-48">
          <div className="flex items-center justify-between text-[10px] font-mono-tech text-[#E9E1D1]/75 mb-2">
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3 h-3" style={{ color: LAYER_META[layer].color }} />
              <span style={{ color: LAYER_META[layer].color }}>{LAYER_META[layer].name}</span>
            </span>
            <span className="text-[#FFE465]">{LAYER_META[layer].label}</span>
          </div>

          {/* 王国之泪经典三层切换按钮（空岛 / 地面 / 圣坛） */}
          <div className="grid grid-cols-3 gap-1 mb-2">
            {(['sky', 'surface', 'depths'] as WorldLayer[]).map((lv) => {
              const active = layer === lv;
              return (
                <button
                  key={lv}
                  type="button"
                  onClick={() => jumpToLayer(lv)}
                  className={`py-1 text-[10px] font-medium italic rounded-[2px] border transition-all ${
                    active
                      ? 'bg-[#FFE465]/20 border-[#FFE465] text-[#FFE465]'
                      : 'bg-white/[0.03] border-[#E2DED3]/20 text-[#E9E1D1]/65 hover:text-[#E9E1D1]'
                  }`}
                >
                  {lv === 'sky' ? '空岛' : lv === 'surface' ? '地面' : '圣坛'}
                </button>
              );
            })}
          </div>

          {/* 实时海拉鲁 X / Y / Z 坐标读数 */}
          <div className="font-mono-tech text-[10px] text-center tracking-wider text-[#E9E1D1]/80 bg-black/55 py-1 rounded-[2px] border border-[#E2DED3]/15">
            {coords.x} · {coords.y} ·{' '}
            <span style={{ color: LAYER_META[layer].color }}>
              {coords.z >= 0 ? `+${coords.z}` : coords.z}
            </span>
          </div>
        </div>
      </div>
    </>
  );
};
