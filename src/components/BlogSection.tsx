import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  Github,
  Sparkles,
} from 'lucide-react';
import { BLOG_POSTS, BlogPost } from '../data/blogs';
import { PROFILE } from '../data/profile';
import { playTabSwitch } from '../utils/sound';

const ALL_CATEGORY = '全部';

export type BlogSectionVariant = 'jojo' | 'zelda' | 'clean' | 'pinboard';

interface BlogSectionProps {
  variant?: BlogSectionVariant;
  /** JOJO 主页纸立绘模式（默认 true） */
  paperMode?: boolean;
  /** 塞尔达时代主题 */
  era?: 'totk' | 'botw';
  sectionId?: string;
}

function isExternalUrl(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

const BlogCover: React.FC<{
  post: BlogPost;
  variant: BlogSectionVariant;
  paperMode?: boolean;
}> = ({ post, variant, paperMode }) => {
  const [imgFailed, setImgFailed] = useState(false);

  const borderBottom =
    variant === 'jojo'
      ? 'border-b-2 border-[#1A1310]'
      : variant === 'zelda'
      ? 'border-b border-[#E2DED3]/20'
      : variant === 'pinboard'
      ? 'border-b border-[#E4DCCB]'
      : 'border-b border-slate-200/80';

  const badgeClass =
    variant === 'jojo'
      ? 'bg-[#E62958] text-white border-2 border-[#1A1310] shadow-[2px_2px_0_#1A1310]'
      : variant === 'zelda'
      ? 'bg-[#12110E]/85 text-[#FFE465] border border-[#FFE465]/60 backdrop-blur-md'
      : variant === 'pinboard'
      ? 'bg-[#FFFDF8]/92 text-stone-900 border border-[#D8CCB7] shadow-xs backdrop-blur-xs'
      : 'bg-slate-900/85 text-amber-200 border border-white/15 backdrop-blur-md';

  const featuredClass =
    variant === 'jojo'
      ? 'bg-[#FFD23F] text-[#1A1310] border-2 border-[#1A1310]'
      : variant === 'pinboard'
      ? 'bg-[#FEF08A]/95 text-stone-900 border border-amber-400/70'
      : 'bg-[#12110E]/80 text-[#4FE3B5] border border-[#4FE3B5]/50 backdrop-blur-md';

  return (
    <div
      className={`relative aspect-video w-full overflow-hidden ${borderBottom}`}
      style={{ background: post.fallbackGradient }}
    >
      {!imgFailed ? (
        <img
          src={post.cover}
          alt={post.title}
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
          <div className="w-11 h-11 rounded-full bg-white/10 border border-white/25 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-amber-300" />
          </div>
          <span className="font-mono-tech text-[10px] tracking-[0.22em] text-white/75 uppercase">
            INTERACTIVE HTML BLOG
          </span>
        </div>
      )}

      {/* 轻柔底部渐变，不遮挡清新插画亮度，同时保证底部微标清晰可读 */}
      <div
        className={`pointer-events-none absolute inset-0 ${
          variant === 'jojo' && paperMode
            ? 'bg-gradient-to-t from-[#1A1310]/32 via-transparent to-transparent'
            : 'bg-gradient-to-t from-black/40 via-transparent to-transparent'
        }`}
      />

      {/* 左上分类徽章 */}
      <span
        className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 text-[11px] font-black tracking-wide ${
          variant === 'jojo' ? '' : 'rounded-md'
        } ${badgeClass}`}
      >
        {post.category}
      </span>

      {/* 右上精选标记 */}
      {post.featured && (
        <span
          className={`absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono-tech font-bold ${
            variant === 'jojo' ? '' : 'rounded-md'
          } ${featuredClass}`}
        >
          <Sparkles className="w-3 h-3" />
          <span>交互图解</span>
        </span>
      )}

      {/* 左下阅读时长与日期微标 */}
      <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono-tech text-white/90">
        <span className="inline-flex items-center gap-1 bg-black/55 backdrop-blur-xs px-2 py-0.5 rounded-xs">
          <Calendar className="w-3 h-3 text-amber-300" />
          {post.date}
        </span>
        <span className="inline-flex items-center gap-1 bg-black/55 backdrop-blur-xs px-2 py-0.5 rounded-xs">
          <Clock className="w-3 h-3 text-cyan-300" />
          {post.readTime}
        </span>
      </div>
    </div>
  );
};

export const BlogSection: React.FC<BlogSectionProps> = ({
  variant = 'jojo',
  paperMode = true,
  era = 'totk',
  sectionId = 'blog',
}) => {
  const [activeCategory, setActiveCategory] = useState<string>(ALL_CATEGORY);

  useEffect(() => {
    if (window.location.hash === `#${sectionId}`) {
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  }, [sectionId]);

  const categories = useMemo(() => {
    const uniq = Array.from(new Set(BLOG_POSTS.map((p) => p.category)));
    return uniq.length > 1 ? [ALL_CATEGORY, ...uniq] : [];
  }, []);

  const visiblePosts = useMemo(() => {
    if (activeCategory === ALL_CATEGORY) return BLOG_POSTS;
    return BLOG_POSTS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const gridColsClass =
    visiblePosts.length <= 2
      ? 'grid-cols-1 md:grid-cols-2'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

  // ==================== 0) 专业简历 · 便签墙明信片版 ====================
  if (variant === 'pinboard') {
    const tapeColors = [
      'rgba(56, 189, 248, 0.55)',
      'rgba(251, 191, 36, 0.6)',
      'rgba(52, 211, 153, 0.55)',
      'rgba(244, 114, 182, 0.5)',
    ];
    const cardTilts = ['-rotate-[0.6deg]', 'rotate-[0.6deg]', 'rotate-[0.4deg]', '-rotate-[0.5deg]'];

    return (
      <section id={sectionId} className="space-y-4 scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-widest text-amber-800/80">
              <BookOpen className="w-3.5 h-3.5" />
              <span>TECH BLOG POSTCARDS · 原创交互图解博客</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 mt-0.5">
              技术博客手札（点击封面卡片即可打开独立 HTML 交互图解）
            </h2>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 print:hidden">
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setActiveCategory(cat);
                    }}
                    className={`px-3 py-1 rounded-md text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-[#FEF08A] text-stone-950 border-amber-400 shadow-[0_2px_0_rgba(180,130,20,0.25)]'
                        : 'bg-[#FFFDF8] text-stone-600 border-[#DED5C3] hover:bg-stone-100'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className={`grid ${gridColsClass} gap-6`}>
          {visiblePosts.map((post, idx) => {
            const external = isExternalUrl(post.url);
            return (
              <a
                key={post.id}
                href={post.url}
                target={external ? '_blank' : '_self'}
                rel={external ? 'noopener noreferrer' : undefined}
                className={`group relative flex flex-col bg-[#FFFDF8] border border-[#DED5C3] rounded-xs shadow-[0_8px_22px_rgba(68,54,36,0.12)] hover:shadow-[0_16px_32px_rgba(68,54,36,0.18)] transition-all duration-300 hover:rotate-0 hover:-translate-y-1 ${
                  cardTilts[idx % cardTilts.length]
                }`}
              >
                {/* 手帐和纸胶带装饰 */}
                <div
                  className={`pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-24 h-5 z-20 shadow-xs backdrop-blur-[1px] ${
                    idx % 2 === 0 ? '-rotate-2' : 'rotate-2'
                  }`}
                  style={{
                    backgroundColor: tapeColors[idx % tapeColors.length],
                    borderLeft: '1px dashed rgba(255,255,255,0.65)',
                    borderRight: '1px dashed rgba(255,255,255,0.65)',
                  }}
                />

                {/* 明信片白边装裱的 16:9 封面 */}
                <div className="p-2.5 pb-0">
                  <div className="overflow-hidden border border-[#E6DEC9] rounded-[2px]">
                    <BlogCover post={post} variant="pinboard" />
                  </div>
                </div>

                {/* 标题 + 简介缩写 + 标签底栏 */}
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-stone-900 group-hover:text-amber-700 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-stone-600 leading-relaxed mt-1.5 line-clamp-3">
                      {post.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-dashed border-[#DFD6C5] flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-xs bg-[#F4EFE6] border border-[#DED5C3] text-[10px] font-mono-tech font-semibold text-stone-700"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xs bg-stone-900 group-hover:bg-amber-600 text-amber-100 group-hover:text-white text-xs font-bold shrink-0 transition-colors">
                      <span>阅读全文</span>
                      {external ? (
                        <ExternalLink className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      )}
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    );
  }

  // ==================== 1) 专业技术简历洁净版 ====================
  if (variant === 'clean') {
    return (
      <section
        id={sectionId}
        className="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-5 scroll-mt-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-bold uppercase tracking-widest text-amber-700">
              <BookOpen className="w-3.5 h-3.5" />
              <span>TECHNICAL BLOG · 交互式技术手札</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-950 mt-1">
              原创图解博客与底层原理沉淀
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              每篇均为独立交互式 HTML 图解页面，点击封面卡片即可直接阅读体验。
            </p>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 print:hidden">
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setActiveCategory(cat);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-amber-200 border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className={`grid ${gridColsClass} gap-5`}>
          {visiblePosts.map((post) => {
            const external = isExternalUrl(post.url);
            return (
              <a
                key={post.id}
                href={post.url}
                target={external ? '_blank' : '_self'}
                rel={external ? 'noopener noreferrer' : undefined}
                className="group flex flex-col rounded-xl overflow-hidden bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-slate-400 shadow-xs hover:shadow-md transition-all duration-300"
              >
                <BlogCover post={post} variant="clean" />
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-950 group-hover:text-amber-700 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed mt-1.5 line-clamp-3">
                      {post.summary}
                    </p>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-mono-tech text-slate-600"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 group-hover:text-amber-700 shrink-0">
                      <span>阅读全文</span>
                      {external ? (
                        <ExternalLink className="w-3.5 h-3.5" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      )}
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    );
  }

  // ==================== 2) 塞尔达 · 海拉鲁石板版 ====================
  if (variant === 'zelda') {
    const eraAccent = era === 'totk' ? '#4FE3B5' : '#3CD3FC';
    return (
      <section
        id={sectionId}
        className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6 scroll-mt-20"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div
              className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-[0.22em]"
              style={{ color: eraAccent }}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>SHEIKAH SLATE CODEX · 希卡技术手札</span>
            </div>
            <h2 className="font-hyrule text-2xl sm:text-3xl font-bold text-[#F5EFE2] mt-1">
              原创交互图解博客
            </h2>
            <p className="text-xs sm:text-sm italic text-[#E9E1D1]/75 mt-1">
              把计算机网络、AI Agent 与大模型底层原理做成可点击交互的独立 HTML 图解页面。
            </p>
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {categories.map((cat) => {
                const active = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      playTabSwitch();
                      setActiveCategory(cat);
                    }}
                    className={`px-3 py-1 rounded-[3px] text-xs font-semibold italic border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FFE465]/18 border-[#FFE465] text-[#FFE465]'
                        : 'bg-black/45 border-[#E2DED3]/20 text-[#E9E1D1]/75 hover:border-[#FFE465]/50'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className={`grid ${gridColsClass} gap-5`}>
          {visiblePosts.map((post) => {
            const external = isExternalUrl(post.url);
            return (
              <a
                key={post.id}
                href={post.url}
                target={external ? '_blank' : '_self'}
                rel={external ? 'noopener noreferrer' : undefined}
                className="group hyrule-panel hyrule-panel-hover overflow-hidden flex flex-col"
              >
                <BlogCover post={post} variant="zelda" />
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <h3 className="font-hyrule text-lg font-bold text-[#F5EFE2] group-hover:text-[#FFE465] transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#E9E1D1]/80 leading-relaxed mt-2 line-clamp-3">
                      {post.summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#E2DED3]/15 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-0.5 rounded-[2px] bg-black/45 border border-[#E2DED3]/20 text-[10px] font-mono-tech text-[#E9E1D1]/80"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#FFE465] shrink-0">
                      <span>阅读全文</span>
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </div>
              </a>
            );
          })}
        </div>
      </section>
    );
  }

  // ==================== 3) 默认 JOJO 纸立绘主主页版 ====================
  const panelClass = paperMode ? 'jojo-paper-panel' : 'jojo-panel bg-[#150A24]/95 text-white';
  const mutedText = paperMode ? 'text-[#4A3B31]' : 'text-white/75';
  const bodyText = paperMode ? 'text-[#241B16]' : 'text-white/90';

  return (
    <section id={sectionId} className="space-y-5 scroll-mt-20">
      {/* 区块标题栏 + 分类筛选 */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-1.5 font-mono-tech text-xs tracking-[0.26em] text-[#E62958] uppercase font-black">
            <BookOpen className="w-3.5 h-3.5" />
            <span>ROHAN'S TECH NOTES · 岸边露伴技术手札 / 博客栏</span>
          </div>
          <h2
            className="font-jojo text-3xl sm:text-4xl tracking-wider mt-1"
            style={
              paperMode
                ? { color: '#1A1310', textShadow: '3px 3px 0 #FFD23F' }
                : { color: '#FFD23F', textShadow: '4px 4px 0 #000' }
            }
          >
            技术博客 · INTERACTIVE HTML BLOGS
          </h2>
          <p className={`text-xs sm:text-sm mt-1 ${mutedText}`}>
            每篇博客均为独立可交互 HTML 图解页（含封面背景、原理动画与大白话复盘），点击卡片即刻阅读。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  playTabSwitch();
                  setActiveCategory(cat);
                }}
                className={`px-3 py-1 font-black text-xs border-2 border-[#1A1310] transition-all cursor-pointer ${
                  active
                    ? 'bg-[#FFD23F] text-[#1A1310] shadow-[3px_3px_0_#E62958]'
                    : paperMode
                    ? 'bg-[#FAF5E8] text-[#1A1310] hover:bg-[#FFD23F]/60 shadow-[2px_2px_0_#1A1310]'
                    : 'bg-black/75 text-white/85 hover:bg-white/15 shadow-[2px_2px_0_#000]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 博客卡片网格：封面 + 标题 + 简介缩写 */}
      <div className={`grid ${gridColsClass} gap-5`}>
        {visiblePosts.map((post, idx) => {
          const external = isExternalUrl(post.url);
          return (
            <motion.a
              key={post.id}
              href={post.url}
              target={external ? '_blank' : '_self'}
              rel={external ? 'noopener noreferrer' : undefined}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.35, delay: idx * 0.06 }}
              className={`group flex flex-col overflow-hidden border-[3px] border-[#1A1310] transition-transform duration-300 hover:-translate-y-1 ${
                paperMode
                  ? 'bg-[#FFFDF6] shadow-[6px_6px_0_#1A1310] hover:shadow-[8px_8px_0_#E62958]'
                  : 'bg-[#170B28]/95 shadow-[6px_6px_0_#FFD23F] hover:shadow-[8px_8px_0_#E62958]'
              }`}
            >
              {/* 1. 封面图 */}
              <BlogCover post={post} variant="jojo" paperMode={paperMode} />

              {/* 2. 标题 + 简介缩写 + 标签底栏 */}
              <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3.5">
                <div>
                  <h3
                    className={`text-lg sm:text-xl font-black leading-snug line-clamp-2 transition-colors ${
                      paperMode
                        ? 'text-[#1A1310] group-hover:text-[#E62958]'
                        : 'text-white group-hover:text-[#FFD23F]'
                    }`}
                  >
                    {post.title}
                  </h3>
                  <p className={`text-xs sm:text-sm leading-relaxed mt-2 line-clamp-3 ${bodyText}`}>
                    {post.summary}
                  </p>
                </div>

                <div className="pt-3 border-t-2 border-[#1A1310]/15 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className={`px-2 py-0.5 text-[10px] font-mono-tech font-bold border border-[#1A1310] ${
                          paperMode
                            ? 'bg-[#F4ECD8] text-[#1A1310]'
                            : 'bg-black/70 text-[#FFD23F]'
                        }`}
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-black border-2 border-[#1A1310] shrink-0 transition-colors ${
                      paperMode
                        ? 'bg-[#1A1310] text-[#FFD23F] group-hover:bg-[#E62958] group-hover:text-white'
                        : 'bg-[#FFD23F] text-[#1A1310] group-hover:bg-[#E62958] group-hover:text-white'
                    }`}
                  >
                    <span>阅读全文</span>
                    {external ? (
                      <ExternalLink className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    )}
                  </span>
                </div>
              </div>
            </motion.a>
          );
        })}
      </div>

      {/* 底部提示条：关联 GitHub 主页仓库 */}
      <div
        className={`${panelClass} px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs`}
      >
        <span className={mutedText}>
          ✦ 共收录 <strong className="text-[#E62958]">{BLOG_POSTS.length}</strong> 篇独立交互式 HTML 技术手札 · 支持无缝外链至独立博客仓或个人域名
        </span>
        <a
          href={`${PROFILE.githubUrl}/${PROFILE.githubUsername}.github.io`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-mono-tech font-bold text-[#0FA3B1] hover:text-[#E62958] transition-colors"
        >
          <Github className="w-3.5 h-3.5" />
          <span>{PROFILE.githubUsername}.github.io</span>
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
};
