import React, { useEffect, useRef, useState } from 'react';
import { FolderOpen, Loader2, Music, RefreshCw, Volume2, VolumeX, X } from 'lucide-react';
import { animeBgm, BGM_TRACKS, type BgmWorldId } from '../utils/bgm';
import { setSoundEnabled } from '../utils/sound';

interface BgmButtonProps {
  world: Exclude<BgmWorldId, 'none'>;
  variant?: 'jojo' | 'zelda' | 'jjk' | 'kimetsu';
}

/**
 * 真实原声 OST 播放控制器：
 * - 按需流式加载 public/audio/{jojo,kimetsu,zelda,jjk}.mp3
 * - 清晰区分「缓冲中」「弱网断流可重试」与「真正缺少文件」
 */
export const BgmButton: React.FC<BgmButtonProps> = ({ world, variant = world }) => {
  const [playing, setPlaying] = useState(
    () => animeBgm.isEnabled() && animeBgm.getStatus() === 'playing'
  );
  const [status, setStatus] = useState(() => animeBgm.getStatus());
  const [volume, setVolume] = useState(() => animeBgm.getVolume());
  const [customName, setCustomName] = useState<string | null>(() =>
    animeBgm.getCustomTrackName(world)
  );
  const [panelOpen, setPanelOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const track = BGM_TRACKS[world];

  useEffect(() => {
    const sync = () => {
      const st = animeBgm.getStatus();
      setPlaying(animeBgm.isEnabled() && st === 'playing');
      setStatus(st);
      setVolume(animeBgm.getVolume());
      setCustomName(animeBgm.getCustomTrackName(world));
      if (st === 'missing' || st === 'network-error') {
        setPanelOpen(true);
      }
    };
    sync();
    return animeBgm.subscribe(sync);
  }, [world]);

  const handleToggle = () => {
    const next = animeBgm.toggle();
    setSoundEnabled(next);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    animeBgm.setLocalFile(world, file);
    setSoundEnabled(true);
    setPanelOpen(false);
    e.target.value = '';
  };

  const loading = status === 'loading';
  const isActive = playing || loading;

  const styles: Record<typeof variant, string> = {
    jojo: isActive
      ? 'bg-[#0FA3B1] text-white border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310]'
      : 'bg-[#FAF5E8] hover:bg-[#FFD23F] text-[#1A1310] border-2 border-[#1A1310] shadow-[3px_3px_0_#1A1310]',
    zelda: isActive
      ? 'bg-[#4FE3B5]/20 border border-[#4FE3B5] text-[#4FE3B5] rounded-[3px]'
      : 'bg-black/55 hover:bg-black/80 border border-[#E2DED3]/25 text-[#E9E1D1]/80 rounded-[3px]',
    jjk: isActive
      ? 'bg-[#38BDF8]/20 border border-[#38BDF8] text-[#7DD3FC] rounded'
      : 'bg-white/5 hover:bg-white/15 border border-white/15 text-slate-300 rounded',
    kimetsu: isActive
      ? 'bg-[#E8C47A]/25 border border-[#E8C47A] text-[#FDE68A] rounded'
      : 'bg-black/45 hover:bg-black/70 border border-white/15 text-slate-300 rounded',
  };

  const displayTitle = customName ?? track.title;

  return (
    <div className="relative shrink-0">
      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleFileChange}
        className="hidden"
      />

      <div className="inline-flex items-center">
        <button
          type="button"
          onClick={handleToggle}
          title={
            loading
              ? `正在缓冲原声：${displayTitle}（点击可取消）`
              : playing
              ? `暂停原声：${displayTitle}`
              : `播放原声：${displayTitle}`
          }
          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${styles[variant]}`}
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 shrink-0 animate-spin" />
              <span>缓冲中…</span>
            </>
          ) : playing ? (
            <>
              <Volume2 className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xl:inline max-w-[130px] truncate">{displayTitle}</span>
              <span className="xl:hidden">原声开</span>
              <span className="inline-flex items-end gap-[2px] h-3">
                <span className="w-[2px] h-2 bg-current animate-pulse" />
                <span className="w-[2px] h-3 bg-current animate-bounce" />
                <span className="w-[2px] h-1.5 bg-current animate-pulse" />
              </span>
            </>
          ) : (
            <>
              <Music className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">原声 BGM</span>
              <VolumeX className="w-3 h-3 opacity-60 hidden lg:inline" />
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setPanelOpen((v) => !v)}
          title="选择本地原声 MP3 或调节音量"
          className={`ml-1 px-1.5 py-1.5 text-xs font-bold transition-all cursor-pointer ${styles[variant]}`}
        >
          <FolderOpen className="w-3.5 h-3.5" />
        </button>
      </div>

      {panelOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setPanelOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 z-50 rounded-xl bg-[#14151D] text-slate-100 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.7)] p-3.5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-amber-300">🎵 动漫原声 OST 播放器</div>
                <div className="text-[11px] text-slate-300 mt-0.5">{track.suggestedOst}</div>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {status === 'network-error' && (
              <div className="p-2.5 rounded-lg bg-sky-500/15 border border-sky-400/35 text-[11px] text-sky-100 leading-relaxed space-y-2">
                <div>
                  跨境网络波动导致原声音频暂时缓冲中断（文件本身存在，并非丢失）。
                </div>
                <button
                  type="button"
                  onClick={() => {
                    animeBgm.retry();
                    setPanelOpen(false);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-sky-400 hover:bg-sky-300 text-slate-950 font-bold text-[11px] cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>重新缓冲播放</span>
                </button>
              </div>
            )}

            {status === 'missing' && !customName && (
              <div className="p-2.5 rounded-lg bg-amber-500/12 border border-amber-400/35 text-[11px] text-amber-100 leading-relaxed">
                未检测到默认原声文件 <code className="text-amber-300">public/audio/{track.fileName}</code>。
                你可以直接点击下方选本地 MP3 试听！
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition-colors cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              <span>
                {customName
                  ? `更换本地原声（当前：${customName}）`
                  : '选择本地原声 MP3 / M4A 立即播放'}
              </span>
            </button>

            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>音量</span>
                <span>{Math.round(volume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => animeBgm.setVolume(Number(e.target.value))}
                className="w-full accent-amber-400 cursor-pointer"
              />
            </div>

            <div className="text-[10px] text-slate-400 leading-relaxed border-t border-white/10 pt-2">
              已启用按需流式加载（不拖慢首屏）。若弱网加载较慢，可随时点击重连或选择本地音频试听。
            </div>
          </div>
        </>
      )}
    </div>
  );
};
