// 真实原声音频 BGM 播放引擎（流式按需加载 + 真实缓冲/重试状态，杜绝弱网误报缺文件）
// - 优先播放 public/audio/{jojo,kimetsu,zelda,jjk}.mp3 原声曲目
// - 默认 preload="none"，不抢占首屏图片与 JS 带宽；点击播放才流式拉取
// - 区分 loading（缓冲中）/ network-error（弱网超时可重试）/ missing（真正 404 缺文件）

export type BgmWorldId = 'jojo' | 'zelda' | 'jjk' | 'kimetsu' | 'none';

export interface BgmTrackMeta {
  world: Exclude<BgmWorldId, 'none'>;
  title: string;
  suggestedOst: string;
  filePath: string;
  fileName: string;
}

export const BGM_TRACKS: Record<Exclude<BgmWorldId, 'none'>, BgmTrackMeta> = {
  jojo: {
    world: 'jojo',
    title: 'JOJO 1–5部处刑曲',
    suggestedOst: 'JOJO 第 1–5 部经典处刑曲原声串烧（7:02）',
    filePath: '/audio/jojo.mp3',
    fileName: 'jojo.mp3',
  },
  kimetsu: {
    world: 'kimetsu',
    title: 'Kengeki · 和风剑戟',
    suggestedOst: 'PeriTune《Kengeki》（三味线 / 筝 / 和太鼓 / 笛音摇滚 · CC BY 4.0）',
    filePath: '/audio/kimetsu.mp3',
    fileName: 'kimetsu.mp3',
  },
  zelda: {
    world: 'zelda',
    title: 'Breeze3 · 旷野清风',
    suggestedOst: 'PeriTune《Breeze3》（凯尔特原声吉他 / 哨笛 / 幻想草原 · CC BY 4.0）',
    filePath: '/audio/zelda.mp3',
    fileName: 'zelda.mp3',
  },
  jjk: {
    world: 'jjk',
    title: 'Gothic Dark · 涉谷暗夜',
    suggestedOst: 'PeriTune《Gothic Dark》（暗黑哥特摇滚 / 管弦张力 · CC BY 4.0）',
    filePath: '/audio/jjk.mp3',
    fileName: 'jjk.mp3',
  },
};

export type BgmPlayStatus = 'idle' | 'loading' | 'playing' | 'network-error' | 'missing';

class RealOstBgmEngine {
  private audioEl: HTMLAudioElement | null = null;
  private enabled = false;
  private volume = 0.55;
  private currentWorld: BgmWorldId = 'none';
  private status: BgmPlayStatus = 'idle';
  private customUrls: Partial<Record<Exclude<BgmWorldId, 'none'>, { url: string; name: string }>> = {};
  private fadeTimer: number | null = null;
  private loadSeq = 0;
  private listeners = new Set<() => void>();

  public subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }

  public isEnabled() {
    return this.enabled;
  }

  public getStatus(): BgmPlayStatus {
    return this.status;
  }

  public getVolume() {
    return this.volume;
  }

  public getCustomTrackName(world: Exclude<BgmWorldId, 'none'>): string | null {
    return this.customUrls[world]?.name ?? null;
  }

  /** 判断音频失败是真正 404 缺少文件，还是海外跨境弱网/断流导致 */
  private async classifyFailure(src: string, seq: number) {
    if (src.startsWith('blob:')) {
      if (seq === this.loadSeq) {
        this.status = 'network-error';
        this.enabled = false;
        this.emit();
      }
      return;
    }
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 5000);
      const res = await fetch(src, { method: 'HEAD', signal: controller.signal });
      window.clearTimeout(timer);
      if (seq !== this.loadSeq) return;
      if (res.status === 404) {
        this.status = 'missing';
      } else {
        this.status = 'network-error';
      }
    } catch {
      if (seq !== this.loadSeq) return;
      this.status = 'network-error';
    }
    this.enabled = false;
    this.emit();
  }

  private getAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const el = new Audio();
      el.loop = true;
      el.preload = 'none';
      el.volume = 0;

      el.addEventListener('waiting', () => {
        if (this.enabled && this.currentWorld !== 'none' && this.status === 'playing') {
          this.status = 'loading';
          this.emit();
        }
      });

      el.addEventListener('playing', () => {
        if (this.enabled && this.currentWorld !== 'none') {
          this.status = 'playing';
          this.fadeVolume(this.volume, 420);
          this.emit();
        }
      });

      el.addEventListener('error', () => {
        if (!this.enabled || this.currentWorld === 'none') return;
        const seq = this.loadSeq;
        const src = this.customUrls[this.currentWorld]?.url ?? BGM_TRACKS[this.currentWorld].filePath;
        void this.classifyFailure(src, seq);
      });

      this.audioEl = el;
    }
    return this.audioEl;
  }

  private fadeVolume(target: number, durationMs = 420, onDone?: () => void) {
    const el = this.audioEl;
    if (!el) return;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    const startVol = el.volume;
    const steps = 14;
    const stepMs = Math.max(16, Math.round(durationMs / steps));
    let i = 0;
    this.fadeTimer = window.setInterval(() => {
      i += 1;
      const ratio = Math.min(1, i / steps);
      el.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * ratio));
      if (ratio >= 1) {
        if (this.fadeTimer !== null) {
          window.clearInterval(this.fadeTimer);
          this.fadeTimer = null;
        }
        onDone?.();
      }
    }, stepMs);
  }

  public setVolume(v: number) {
    this.volume = Math.max(0.05, Math.min(1, v));
    if (this.audioEl && this.enabled && this.status === 'playing') {
      this.audioEl.volume = this.volume;
    }
    this.emit();
  }

  /** 为某个动漫世界绑定本地上传的原声音频（即时播放生效！） */
  public setLocalFile(world: Exclude<BgmWorldId, 'none'>, file: File) {
    const prev = this.customUrls[world];
    if (prev) URL.revokeObjectURL(prev.url);
    const url = URL.createObjectURL(file);
    this.customUrls[world] = { url, name: file.name.replace(/\.[^.]+$/, '') };
    this.currentWorld = world;
    this.enabled = true;
    this.loadAndPlay(world);
    this.emit();
  }

  private loadAndPlay(world: Exclude<BgmWorldId, 'none'>) {
    const el = this.getAudioElement();
    if (!el) return;
    const seq = ++this.loadSeq;
    const src = this.customUrls[world]?.url ?? BGM_TRACKS[world].filePath;

    this.status = 'loading';
    this.emit();

    const startPlayback = () => {
      if (seq !== this.loadSeq) return;
      const currentAttr = el.getAttribute('data-track-src');
      if (currentAttr !== src) {
        el.src = src;
        el.setAttribute('data-track-src', src);
      }
      el.volume = 0;
      const playPromise = el.play();
      if (playPromise) {
        playPromise
          .then(() => {
            if (seq !== this.loadSeq) return;
            this.status = 'playing';
            this.fadeVolume(this.volume, 450);
            this.emit();
          })
          .catch((err: unknown) => {
            if (seq !== this.loadSeq) return;
            const name = err instanceof DOMException ? err.name : '';
            // 快速连点或切页引起的 AbortError 直接忽略，不误报缺文件
            if (name === 'AbortError') return;
            if (name === 'NotAllowedError') {
              this.status = 'idle';
              this.enabled = false;
              this.emit();
              return;
            }
            void this.classifyFailure(src, seq);
          });
      }
    };

    if (!el.paused && el.volume > 0.02) {
      this.fadeVolume(0, 240, () => {
        el.pause();
        startPlayback();
      });
    } else {
      startPlayback();
    }
  }

  public retry() {
    if (this.currentWorld === 'none') return;
    if (this.audioEl) {
      this.audioEl.removeAttribute('data-track-src');
    }
    this.enabled = true;
    this.loadAndPlay(this.currentWorld);
  }

  public setWorld(world: BgmWorldId) {
    if (this.currentWorld === world) return;
    this.currentWorld = world;
    if (world === 'none') {
      this.loadSeq += 1;
      if (this.audioEl && !this.audioEl.paused) {
        this.fadeVolume(0, 320, () => this.audioEl?.pause());
      }
      if (this.status === 'playing' || this.status === 'loading') {
        this.status = 'idle';
      }
      this.emit();
      return;
    }
    if (this.enabled) {
      this.loadAndPlay(world);
    } else {
      if (this.status === 'missing' || this.status === 'network-error') {
        this.status = 'idle';
      }
      this.emit();
    }
  }

  public toggle(): boolean {
    if (this.currentWorld === 'none') return false;
    if (this.enabled && (this.status === 'playing' || this.status === 'loading')) {
      this.loadSeq += 1;
      this.enabled = false;
      this.status = 'idle';
      this.fadeVolume(0, 260, () => this.audioEl?.pause());
      this.emit();
      return false;
    }
    this.enabled = true;
    this.loadAndPlay(this.currentWorld);
    return true;
  }
}

export const animeBgm = new RealOstBgmEngine();
