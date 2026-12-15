import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Copy, Download, Github, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { emitParticleBurst, playGoddessHeal } from '../utils/sound';

interface GoddessStatueProps {
  heartsFilled: number;
  onPraySuccess: () => void;
  onNotify: (msg: string) => void;
  korokSlot?: React.ReactNode;
}

/**
 * 海利亚女神像祈祷圣坛：
 * - 采用高精赛璐璐原画级苔藓石雕女神像 + 正宗 BotW 胶囊形半透明 NPC 对话框
 * - 点击祈祷触发圣光涌动、心之容器完全恢复，并支持直接下载脱敏 PDF 简历或一键复制邮箱
 */
export const GoddessStatue: React.FC<GoddessStatueProps> = ({
  heartsFilled,
  onPraySuccess,
  onNotify,
  korokSlot,
}) => {
  const [prayed, setPrayed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handlePray = (e: React.MouseEvent) => {
    playGoddessHeal();
    emitParticleBurst(e.clientX, e.clientY, 'heart');
    setPrayed(true);
    onPraySuccess();
    onNotify('向海利亚女神祈祷成功：心之容器与精力轮已完全恢复！');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      onNotify(`已复制邮箱：${PROFILE.email}`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify(`邮箱地址：${PROFILE.email}`);
    }
  };

  return (
    <section id="sanctuary" className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pb-20">
      <div className="hyrule-panel p-6 sm:p-8 relative overflow-hidden">
        {/* 圣殿柔和圣光 */}
        <div
          className={`absolute -left-20 top-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-opacity duration-700 ${
            prayed ? 'bg-[#FFE465]/22 opacity-100' : 'bg-[#4FE3B5]/12 opacity-60'
          }`}
        />

        <div className="relative grid grid-cols-1 md:grid-cols-12 gap-7 items-center">
          {/* 左侧：高精度赛璐璐石雕海利亚女神像原画 */}
          <div className="md:col-span-4 flex flex-col items-center">
            <motion.button
              type="button"
              onClick={handlePray}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative group w-full max-w-[260px] rounded-[4px] overflow-hidden border border-[#E8C468]/45 shadow-[0_18px_45px_rgba(0,0,0,0.7)] focus:outline-none"
              title="点击向海利亚女神祈祷恢复心之容器"
            >
              <img
                src="/art/goddess-statue.webp"
                alt="海利亚女神像"
                className={`w-full aspect-[3/4] object-cover transition-all duration-700 ${
                  prayed
                    ? 'brightness-115 saturate-115 scale-[1.03]'
                    : 'brightness-95 group-hover:brightness-110 group-hover:scale-[1.03]'
                }`}
              />
              {/* 祈祷圣光叠加 */}
              <div
                className={`absolute inset-0 pointer-events-none transition-opacity duration-700 ${
                  prayed ? 'opacity-100' : 'opacity-0 group-hover:opacity-70'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 50% 35%, rgba(255,228,101,0.34), transparent 68%)',
                }}
              />
              <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/92 via-black/65 to-transparent">
                <div className="hyrule-btn hyrule-btn-gold w-full justify-center py-1.5 px-3 text-xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#FFE465]" />
                  <span>{prayed ? '再次向女神祈祷' : '祈祷 · 恢复心之容器'}</span>
                  <span className="hyrule-keycap">A</span>
                </div>
              </div>
            </motion.button>
          </div>

          {/* 右侧：经典 BotW 胶囊形半透明 NPC 对话框 + 联系与下载 */}
          <div className="md:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="font-mono-tech text-[11px] tracking-[0.2em] text-[#FFE465] uppercase">
                  STATUE OF HYLIA · 圣坛祈祷与联络入口
                </div>
                <h3 className="font-hyrule text-2xl sm:text-3xl font-bold text-[#E9E1D1] mt-0.5">
                  海利亚女神像 · 冒险者圣坛
                </h3>
              </div>

              {/* 实时心之容器状态 */}
              <div className="hyrule-chip px-3 py-1.5">
                <span className="text-xs font-mono-tech text-[#F1362F] font-bold">
                  ♥ {heartsFilled}/5
                </span>
                <span className="text-[11px] italic text-[#E9E1D1]/75">
                  {heartsFilled >= 5 ? '体力已满' : '点击女神像回复'}
                </span>
              </div>
            </div>

            {/* 100% 致敬旷野之息 / 王国之泪的半透明胶囊 NPC 对话框 */}
            <div className="relative pt-3">
              {/* 顶部浮出说话人名称 */}
              <div className="inline-block ml-6 -mb-3 relative z-10 px-3 py-0.5 bg-[#12110E]/95 border border-[#E2DED3]/35 rounded-[3px] text-xs sm:text-sm font-semibold italic text-[#E9E1D1]">
                海利亚女神
              </div>

              <div className="hyrule-dialog px-6 py-5 sm:px-8 sm:py-6">
                <p className="text-sm sm:text-base italic font-medium text-[#E9E1D1] leading-relaxed">
                  {prayed ? (
                    <>
                      「远道而来的勇者与面试官，你的{' '}
                      <span className="text-[#F15050] font-bold">心之容器与精力</span>{' '}
                      已完全恢复。若你正寻找一位能将{' '}
                      <span className="text-[#4FE3B5] font-bold">
                        AI Agent、多云沙箱与 MCP 协议
                      </span>{' '}
                      锻造为三地零 P0 生产服务的工程师，请收下这份简历，与{' '}
                      <span className="text-[#FFE465] font-bold">王卓航</span> 展开对话吧。」
                    </>
                  ) : (
                    <>
                      「你已穿越空岛与海拉鲁大地……点击左侧的{' '}
                      <span className="text-[#FFE465] font-bold">海利亚女神像</span>{' '}
                      祈祷即可恢复全部红心，也可直接带走{' '}
                      <span className="text-[#6BDECC] font-bold">
                        王卓航（Wang Zhuohang）
                      </span>{' '}
                      的脱敏版 PDF 简历或一键复制联络邮箱。」
                    </>
                  )}
                </p>

                {/* 对话框底部经典闪烁黄色继续倒三角 */}
                <div className="flex justify-center mt-3">
                  <span className="inline-block w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[8px] border-t-[#FFE465] animate-dialog-blink" />
                </div>
              </div>
            </div>

            {/* 行动按钮组 */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={PROFILE.resumePdfUrl}
                download="王卓航_Agent应用开发工程师_简历.pdf"
                className="hyrule-btn hyrule-btn-gold px-5 py-2.5 text-sm font-semibold"
              >
                <Download className="w-4 h-4 text-[#FFE465]" />
                <span>下载脱敏版 PDF 简历</span>
                <span className="hyrule-keycap">A</span>
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="hyrule-btn px-4 py-2.5 text-sm font-mono-tech not-italic"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-[#4FE3B5]" />
                ) : (
                  <Copy className="w-4 h-4 text-[#FFE465]" />
                )}
                <span>{PROFILE.email}</span>
              </button>

              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="hyrule-btn px-4 py-2.5 text-sm"
              >
                <Github className="w-4 h-4" />
                <span>@{PROFILE.githubUsername}</span>
              </a>

              <div className="ml-auto">{korokSlot}</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
