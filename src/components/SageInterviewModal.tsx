import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquareQuote, Sparkles, X } from 'lucide-react';
import { playTabSwitch } from '../utils/sound';

interface SageInterviewModalProps {
  open: boolean;
  onClose: () => void;
}

interface QaItem {
  id: string;
  tag: string;
  question: string;
  answer: string;
  metric: string;
}

const QA_ITEMS: QaItem[] = [
  {
    id: 'pitch',
    tag: '30 秒定位',
    question: '如果用 30 秒介绍你自己，最核心的竞争力是什么？',
    answer:
      '我是王卓航，影石创新高级后端工程师（2023.04 至今），主力 Java / Python 线上服务，专注把 AI Agent、MCP 与 RAG 工程化为三地零 P0 的生产级云服务。既负责过 20 万+ DAU 社区高并发调优，又主导了云端 Agent 多云 microVM 沙箱、多副本长连接网关与 22 个无状态 MCP 工具的从 0 到 1 落地。',
    metric: '三地生产零 P0 · 2025 影石英雄',
  },
  {
    id: 'sandbox',
    tag: '多云沙箱',
    question: '为什么要给用户独享 microVM 沙箱？海外云踩过什么致命坑？',
    answer:
      '云端 Agent 需要隔离执行环境，通过统一抽象 K8s / 阿里云 FC / AWS AgentCore 三类运行时，计算与存储解耦实现 microVM 强隔离与按需唤醒。推进过程中攻克了跨云空闲销毁连接反转与活跃升级死锁，最终实现零改动灰度迁移、唤醒 P50 1.6–3.5s 且升级不丢数据。',
    metric: '唤醒 P50 1.6–3.5s · 零改动灰度迁移',
  },
  {
    id: 'gateway',
    tag: '多副本网关',
    question: 'WebSocket 网关多副本改造后，怎么防止跨 Pod 丢消息与串话？',
    answer:
      '我将连接路由外置到 Redis，由 RabbitMQ 承担跨节点投递，配合选主、沙箱抢占式认领与优雅下线，并重构消息排序窗口，收敛了跨节点丢消息、重复调度与串话问题，最终实现水平扩容与滚动发布不断连。',
    metric: '多副本水平扩容 · 滚动发布不断连',
  },
  {
    id: 'atp',
    tag: 'Agent-Native SDLC',
    question: '为什么不直接用 Apifox / Postman，而要共建 ATP 测试平台？',
    answer:
      'AI Coding 让研发代码产出翻倍，但传统测试工具缺少 AI 原生操作接口与可执行反馈环，回归卡在 120 分钟人工点击。我们把 AI 当一等用户来建 ATP：20+ MCP 工具给能力、Skill 规范约束 DSL 与断言、本地 CLI 在内网真实跑通才允许入库，彻底消灭 AI 生成的幻觉用例。',
    metric: '回归 120 → 10m · 97.4% 无人值守 · 1.6 万+ 次执行',
  },
  {
    id: 'litellm',
    tag: 'AI Gateway & RAG',
    question: 'LiteLLM 统一网关和跨会议三路 RAG 是如何协同落地的？',
    answer:
      '基于 LiteLLM 用 Virtual Key 做服务隔离、Redis 热路径控 RPM/TPM 与预算，异常 429/5xx 触发 Cooldown 自动切备用链；跨会议 RAG 按章节时间轴语义切分入库国内 PolarDB / 海外 Aurora pgvector，前置 userId 与时间/发言人过滤，三路召回并强校验原文时间戳溯源，同一底座直接复用给 22 个 MCP 工具。',
    metric: '99.9% 日均万级流水线 · 6 万+ 场转写',
  },
];

/**
 * 创意模块：塞尔达 RPG 风格「海拉鲁贤者 · 面试官快问快答」对话框
 * - 逐字打字机浮现效果 + 经典 BotW 胶囊半透明对话框 + 高亮指标徽章
 */
export const SageInterviewModal: React.FC<SageInterviewModalProps> = ({
  open,
  onClose,
}) => {
  const [activeId, setActiveId] = useState<string>(QA_ITEMS[0].id);
  const [typedLength, setTypedLength] = useState(0);

  const current = QA_ITEMS.find((q) => q.id === activeId) ?? QA_ITEMS[0];

  useEffect(() => {
    if (!open) return;
    setTypedLength(0);
    const timer = window.setInterval(() => {
      setTypedLength((len) => {
        if (len >= current.answer.length) {
          window.clearInterval(timer);
          return len;
        }
        return len + 3;
      });
    }, 20);
    return () => window.clearInterval(timer);
  }, [open, current.id, current.answer.length]);

  const isTyping = typedLength < current.answer.length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[110] bg-black/78 backdrop-blur-md p-4 sm:p-6 flex items-center justify-center"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="hyrule-panel w-full max-w-4xl p-5 sm:p-7 space-y-5"
          >
            {/* 头部 */}
            <div className="flex items-start justify-between gap-3 border-b border-[#E2DED3]/20 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-[3px] bg-[#FFE465]/15 border border-[#FFE465]/65 flex items-center justify-center text-[#FFE465]">
                  <MessageSquareQuote className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-mono-tech text-[10px] tracking-[0.22em] text-[#4FE3B5] uppercase">
                    SAGE OF CLOUD ARCHITECTURE · RPG 面试快问快答
                  </div>
                  <h3 className="font-hyrule text-xl sm:text-2xl font-bold text-[#FFE465]">
                    向海拉鲁贤者提问 · 深度架构直答
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="hyrule-btn p-2"
                title="关闭对话框"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 5 道面试官高频问题选项 */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {QA_ITEMS.map((item) => {
                const selected = item.id === current.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setActiveId(item.id);
                    }}
                    className={`text-left p-3 rounded-[3px] border transition-all ${
                      selected
                        ? 'hyrule-corners bg-[#221F18] border-[#FFE465] shadow-[inset_0_0_10px_rgba(255,228,101,0.3)]'
                        : 'bg-black/50 border-[#E2DED3]/20 hover:border-[#E2DED3]/55'
                    }`}
                  >
                    {selected && (
                      <>
                        <span className="hc-tl" />
                        <span className="hc-tr" />
                        <span className="hc-bl" />
                        <span className="hc-br" />
                      </>
                    )}
                    <div className="font-mono-tech text-[10px] text-[#4FE3B5] mb-1">
                      ✦ {item.tag}
                    </div>
                    <div className="text-xs italic font-medium text-[#E9E1D1] leading-snug">
                      {item.question}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* 经典 BotW 胶囊形 NPC 回答对话框 */}
            <div
              className="relative pt-3 cursor-pointer"
              onClick={() => setTypedLength(current.answer.length)}
              title="点击可立即显示完整回答"
            >
              <div className="inline-flex items-center gap-2 ml-6 -mb-3 relative z-10 px-3.5 py-0.5 bg-[#12110E] border border-[#FFE465]/65 rounded-[3px] text-xs font-semibold italic text-[#FFE465]">
                <Sparkles className="w-3.5 h-3.5 text-[#4FE3B5]" />
                <span>云端贤者 · 王卓航</span>
              </div>

              <div className="hyrule-dialog px-6 py-5 sm:px-8 sm:py-6">
                <p className="text-sm sm:text-base italic font-medium text-[#E9E1D1] leading-relaxed min-h-[84px]">
                  「{current.answer.slice(0, typedLength)}
                  {isTyping && (
                    <span className="inline-block w-2 h-4 ml-1 bg-[#4FE3B5] animate-pulse align-middle" />
                  )}
                  {!isTyping && '」'}
                </p>

                <div className="mt-4 pt-3 border-t border-[#E2DED3]/15 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono-tech text-xs text-[#4FE3B5]">
                    ✦ 关键战绩：{current.metric}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] italic text-[#E9E1D1]/65">
                    {isTyping ? '点击对话框瞬间跳过打字' : '选择上方其他问题继续追问'}
                    <span className="inline-block w-0 h-0 border-l-[5px] border-l-transparent border-r-[5px] border-r-transparent border-t-[7px] border-t-[#FFE465] animate-dialog-blink" />
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
