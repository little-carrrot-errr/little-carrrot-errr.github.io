// 真实原声音频 BGM 播放引擎（彻底告别 8-bit 像素电子合成音！）
// - 优先播放 public/audio/{jojo,kimetsu,zelda,jjk}.mp3 原声曲目
// - 支持通过网页按钮直接选择本地 MP3/M4A/WAV 文件即时试听（无需重启）
// - 切世界自动 0.45s 平滑音量淡入淡出，切入专业简历自动静音暂停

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

type PlayStatus = 'idle' | 'playing' | 'missing';

class RealOstBgmEngine {
  private audioEl: HTMLAudioElement | null = null;
  private enabled = false;
  private volume = 0.55;
  private currentWorld: BgmWorldId = 'none';
  private status: PlayStatus = 'idle';
  private customUrls: Partial<Record<Exclude<BgmWorldId, 'none'>, { url: string; name: string }>> = {};
  private fadeTimer: number | null = null;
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

  public getStatus(): PlayStatus {
    return this.status;
  }

  public getVolume() {
    return this.volume;
  }

  public getCustomTrackName(world: Exclude<BgmWorldId, 'none'>): string | null {
    return this.customUrls[world]?.name ?? null;
  }

  private getAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioEl) {
      const el = new Audio();
      el.loop = true;
      el.preload = 'auto';
      el.volume = 0;
      el.addEventListener('error', () => {
        if (this.enabled && this.currentWorld !== 'none') {
          this.status = 'missing';
          this.enabled = false;
          this.emit();
        }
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
    const src = this.customUrls[world]?.url ?? BGM_TRACKS[world].filePath;

    const startPlayback = () => {
      el.src = src;
      el.volume = 0;
      const playPromise = el.play();
      if (playPromise) {
        playPromise
          .then(() => {
            this.status = 'playing';
            this.fadeVolume(this.volume, 450);
            this.emit();
          })
          .catch((err: unknown) => {
            const name = err instanceof DOMException ? err.name : '';
            this.status = name === 'NotAllowedError' ? 'idle' : 'missing';
            this.enabled = false;
            this.emit();
          });
      }
    };

    if (!el.paused && el.volume > 0.02) {
      this.fadeVolume(0, 260, () => {
        el.pause();
        startPlayback();
      });
    } else {
      startPlayback();
    }
  }

  public setWorld(world: BgmWorldId) {
    if (this.currentWorld === world) return;
    this.currentWorld = world;
    if (world === 'none') {
      if (this.audioEl && !this.audioEl.paused) {
        this.fadeVolume(0, 320, () => this.audioEl?.pause());
      }
      if (this.status === 'playing') this.status = 'idle';
      this.emit();
      return;
    }
    if (this.enabled) {
      this.loadAndPlay(world);
    } else {
      if (this.status === 'missing') this.status = 'idle';
      this.emit();
    }
  }

  public toggle(): boolean {
    if (this.currentWorld === 'none') return false;
    if (this.enabled && this.status === 'playing') {
      this.enabled = false;
      this.status = 'idle';
      this.fadeVolume(0, 280, () => this.audioEl?.pause());
      this.emit();
      return false;
    }
    this.enabled = true;
    this.loadAndPlay(this.currentWorld);
    this.emit();
    return true;
  }
}

export const animeBgm = new RealOstBgmEngine();
