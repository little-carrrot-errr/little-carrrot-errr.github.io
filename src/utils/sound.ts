// 轻量 Web Audio API 合成器：零音频文件依赖，模拟海拉鲁清音、普尔亚平板、大师剑觉醒与余料建造音效
// 默认静音，用户点击右上角开关后开启

let audioCtx: AudioContext | null = null;
let soundEnabled = false;

export function setSoundEnabled(enabled: boolean) {
  soundEnabled = enabled;
  if (enabled && typeof window !== 'undefined') {
    ensureContext();
  }
}

export function isSoundEnabled() {
  return soundEnabled;
}

function ensureContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delay = 0,
  endFreq?: number
) {
  if (!soundEnabled) return;
  const ctx = ensureContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/** 大师剑点击轻盈剑气微音 */
export function playClickSlash() {
  playTone(740, 0.11, 'triangle', 0.045, 0, 1280);
  playTone(1174.66, 0.14, 'sine', 0.03, 0.02, 1568);
}

/** 拔出大师剑 · 觉醒圣光和弦 */
export function playSwordPull() {
  const notes = [392.0, 493.88, 587.33, 783.99, 987.77, 1174.66, 1567.98];
  notes.forEach((n, i) => {
    playTone(n, 0.55, i % 2 === 0 ? 'sine' : 'triangle', 0.055, i * 0.055);
  });
}

/** Switch 标志性 "Click-Clack" 卡带插入声 + 普尔亚平板确认音 */
export function playCartridgeInsert() {
  playTone(250, 0.045, 'square', 0.055, 0, 130);
  playTone(430, 0.055, 'triangle', 0.07, 0.075, 210);
  playTone(587.33, 0.16, 'sine', 0.05, 0.14);
  playTone(880, 0.22, 'sine', 0.05, 0.21);
  playTone(1174.66, 0.32, 'sine', 0.045, 0.28);
}

/** 普尔亚平板 / 希卡之石菜单轻触音 */
export function playTabSwitch() {
  playTone(698.46, 0.07, 'sine', 0.04, 0, 932.33);
}

/** 余料建造（Fuse）佐纳乌神秘融合音 */
export function playFuseChime() {
  playTone(329.63, 0.22, 'triangle', 0.055, 0, 659.25);
  playTone(493.88, 0.26, 'sine', 0.05, 0.08, 987.77);
  playTone(739.99, 0.35, 'sine', 0.055, 0.16);
  playTone(1108.73, 0.45, 'triangle', 0.045, 0.24);
}

/** 神庙/节点激活钢琴琶音 */
export function playShrineDiscover() {
  const notes = [440, 554.37, 659.25, 880, 1108.73];
  notes.forEach((n, idx) => {
    playTone(n, 0.32, 'sine', 0.045, idx * 0.06);
  });
}

/** 希卡感应器双脉冲提示音 */
export function playSensorPulse() {
  playTone(1046.5, 0.07, 'sine', 0.032, 0);
  playTone(1318.5, 0.09, 'sine', 0.038, 0.09);
}

/** 呀哈哈被发现时的俏皮上行铃音 */
export function playKorokFound() {
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((n, idx) => {
    playTone(n, 0.16, 'triangle', 0.055, idx * 0.065);
  });
}

/** 海利亚女神像祈祷恢复的柔和竖琴琶音 */
export function playGoddessHeal() {
  const chord = [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66];
  chord.forEach((n, idx) => {
    playTone(n, 0.45, 'sine', 0.045, idx * 0.075);
  });
}

/** 通天术（Ascend）：空间上升嗡鸣 + 穿顶破土清音 */
export function playAscendTunnel() {
  playTone(180, 1.15, 'sine', 0.06, 0, 740);
  playTone(270, 1.15, 'triangle', 0.04, 0.08, 1110);
  // 破顶跃出脆响
  playTone(880, 0.28, 'sine', 0.07, 1.25, 1318.5);
  playTone(1318.5, 0.36, 'triangle', 0.055, 1.32);
}

/** 倒转乾坤（Recall）：时间凝固 + 逆向金色钟表滴答回溯 */
export function playRecallRewind() {
  playTone(987.77, 0.35, 'sine', 0.06, 0, 392.0);
  const ticks = [1046.5, 880, 783.99, 659.25, 587.33, 523.25];
  ticks.forEach((freq, idx) => {
    playTone(freq, 0.14, 'triangle', 0.05, 0.18 + idx * 0.16);
  });
}

/** 究极手（Ultrahand）：抓取锁定与释放佐纳乌磁力音 */
export function playUltrahandGrab(grabbing: boolean) {
  if (grabbing) {
    playTone(320, 0.14, 'triangle', 0.06, 0, 620);
    playTone(620, 0.18, 'sine', 0.045, 0.06);
  } else {
    playTone(540, 0.14, 'triangle', 0.055, 0, 260);
  }
}

/** 血月降临：不祥低频震动 + 诡异不和谐弦音 */
export function playBloodMoonRumble() {
  playTone(73.42, 1.6, 'sawtooth', 0.055, 0, 55.0);
  playTone(110.0, 1.4, 'triangle', 0.045, 0.1, 103.83);
  playTone(311.13, 0.9, 'sine', 0.04, 0.45, 293.66);
  playTone(466.16, 1.1, 'sine', 0.035, 0.75, 440.0);
}

/** JOJO · ZA WARUDO（时停）：招牌重低音下潜 + 齿轮停摆滴答 */
export function playZaWarudo(stopping: boolean) {
  if (stopping) {
    // 标志性空间扭曲重低音下潜 BWWWWVVVMM
    playTone(220, 0.85, 'sawtooth', 0.085, 0, 38);
    playTone(440, 0.65, 'square', 0.045, 0.02, 52);
    playTone(880, 0.4, 'sine', 0.05, 0, 120);
    // 时钟停摆滴答
    playTone(1200, 0.05, 'triangle', 0.06, 0.75, 800);
    playTone(950, 0.06, 'triangle', 0.05, 0.95, 600);
  } else {
    // 时间恢复流动上冲音
    playTone(55, 0.45, 'sawtooth', 0.075, 0, 320);
    playTone(330, 0.35, 'sine', 0.055, 0.15, 880);
  }
}

/** JOJO · 欧拉连打重拳冲击音 */
export function playOraPunch(pitchBoost = 0) {
  const base = 150 + (pitchBoost % 6) * 28;
  playTone(base, 0.085, 'sawtooth', 0.075, 0, 48);
  playTone(base * 2.4, 0.06, 'square', 0.035, 0.01, base * 0.7);
}

/** JOJO · 荒木变色 / 漫画「ドーン」重低音冲击 */
export function playJojoSlam() {
  playTone(130.81, 0.32, 'sawtooth', 0.075, 0, 55);
  playTone(523.25, 0.22, 'triangle', 0.055, 0.04, 261.63);
}

/** JOJO · To Be Continued 标志性吉他分解和弦致敬 */
export function playToBeContinued() {
  const riff = [
    { f: 329.63, t: 0.0 },
    { f: 392.0, t: 0.11 },
    { f: 493.88, t: 0.22 },
    { f: 659.25, t: 0.33 },
    { f: 587.33, t: 0.46 },
    { f: 493.88, t: 0.58 },
    { f: 392.0, t: 0.7 },
    { f: 329.63, t: 0.84 },
  ];
  riff.forEach((n) => {
    playTone(n.f, 0.28, 'triangle', 0.065, n.t);
  });
}

/** 咒术回战 · 领域展开：深空共振低频 + 玻璃碎裂高频展开 */
export function playDomainExpansion() {
  playTone(65.41, 1.5, 'sawtooth', 0.065, 0, 130.81);
  playTone(130.81, 1.3, 'sine', 0.06, 0.08, 65.41);
  [523.25, 783.99, 1046.5, 1567.98].forEach((f, i) => {
    playTone(f, 0.45, 'triangle', 0.045, 0.35 + i * 0.08);
  });
}

/** 咒术回战 · 黑闪（BLACK FLASH）：0.000001秒瞬爆雷击 */
export function playBlackFlash() {
  playTone(92, 0.42, 'sawtooth', 0.095, 0, 36);
  playTone(1480, 0.12, 'square', 0.065, 0.02, 220);
  playTone(1980, 0.16, 'triangle', 0.055, 0.06, 160);
}

/** 咒术回战 · 虚式「茈」：苍赫共鸣撞击 + 湮灭冲击波 */
export function playHollowPurple() {
  playTone(392, 0.45, 'sine', 0.055, 0, 587.33);
  playTone(293.66, 0.45, 'triangle', 0.055, 0, 440);
  playTone(110, 0.95, 'sawtooth', 0.085, 0.52, 42);
  playTone(880, 0.65, 'sine', 0.06, 0.54, 180);
}

/** 鬼灭之刃 · 水之呼吸：清冽水流波纹拔刀声 */
export function playWaterSlash() {
  [587.33, 659.25, 880, 1174.66, 1318.5].forEach((f, i) => {
    playTone(f, 0.32, 'sine', 0.05, i * 0.055, f * 1.18);
  });
}

/** 鬼灭之刃 · 雷之呼吸 霹雳一闪：超瞬发金雷居合斩 */
export function playThunderFlash() {
  playTone(1760, 0.09, 'sawtooth', 0.075, 0, 240);
  playTone(88, 0.45, 'sawtooth', 0.09, 0.05, 42);
  playTone(1318.5, 0.18, 'square', 0.045, 0.08, 659.25);
}

/** 鬼灭之刃 · 火之神神乐：炽烈鼓点与烈焰横扫 */
export function playHinokamiFlame() {
  playTone(110, 0.22, 'triangle', 0.085, 0, 58);
  playTone(110, 0.22, 'triangle', 0.085, 0.18, 58);
  playTone(220, 0.75, 'sawtooth', 0.065, 0.3, 440);
  playTone(587.33, 0.55, 'sine', 0.05, 0.36, 880);
}

/** 秤金次 · 坐杀搏徒 777 JACKPOT（柏青哥电子大赏 + 不死身律动鼓点） */
export function playHakariJackpot() {
  const bellNotes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
  bellNotes.forEach((f, idx) => {
    playTone(f, 0.18, 'triangle', 0.065, idx * 0.075);
  });
  // Phonk / Disco bass pulse
  const groove = [130.81, 130.81, 155.56, 174.61, 196.0, 155.56, 130.81, 196.0];
  groove.forEach((f, idx) => {
    playTone(f, 0.14, 'sawtooth', 0.055, 0.52 + idx * 0.16, f * 0.92);
  });
}

/** 秤金次摇 · 单拍 Phonk 律动牛铃与底鼓（供 4 分 11 秒 Fever 节拍器调用） */
export function playHakariBeatStep(step: number) {
  const bassLine = [130.81, 130.81, 155.56, 146.83, 174.61, 155.56, 130.81, 196.0];
  const cowbellLine = [587.33, 0, 783.99, 587.33, 698.46, 0, 880.0, 783.99];
  const idx = step % 8;
  // Punchy kick on even beats
  if (idx % 2 === 0) {
    playTone(115, 0.11, 'sine', 0.08, 0, 38);
  }
  playTone(bassLine[idx], 0.12, 'sawtooth', 0.032, 0.01, bassLine[idx] * 0.96);
  const cb = cowbellLine[idx];
  if (cb > 0) {
    playTone(cb, 0.08, 'triangle', 0.035, 0.01);
  }
}

/** 领域对撞 · 玻璃碎裂爆破音效 */
export function playDomainShatter() {
  playTone(65, 0.65, 'sawtooth', 0.1, 0, 32);
  [1480, 1960, 2349, 2793, 1760, 3136].forEach((freq, i) => {
    playTone(freq, 0.18, 'triangle', 0.04, 0.03 + i * 0.045, freq * 0.72);
  });
}

/** 两面宿傩 · 伏魔御厨子（暗黑梵钟 + 高速解捌斩击） */
export function playMalevolentShrine() {
  playTone(65.41, 0.95, 'sawtooth', 0.09, 0, 42);
  playTone(196, 0.75, 'triangle', 0.06, 0.04, 146.83);
  for (let i = 0; i < 7; i++) {
    playTone(1200 + i * 240, 0.08, 'sawtooth', 0.045, 0.35 + i * 0.11, 260);
  }
}

/** 伏黑惠 · 嵌合暗翳庭 / 魔虚罗法轮转动（重金属 CLANK） */
export function playMahoragaWheel() {
  playTone(98, 0.65, 'sine', 0.09, 0, 52);
  playTone(740, 0.28, 'square', 0.05, 0.18, 520);
  playTone(1110, 0.32, 'triangle', 0.045, 0.22, 880);
  playTone(740, 0.28, 'square', 0.05, 0.78, 520);
}

/** 鬼灭之刃 · 鸣女琵琶拨弦（ベンッ!! 无限城空间切换标志音效） */
export function playBiwaStrum(delay = 0) {
  // 琵琶金属感拨弦（低频共鸣 + 尖锐瞬态泛音 + 微微滑音）
  playTone(146.83, 0.55, 'sawtooth', 0.095, delay, 138.59);
  playTone(293.66, 0.42, 'triangle', 0.075, delay, 286);
  playTone(587.33, 0.22, 'sawtooth', 0.055, delay, 554.37);
  playTone(1174.66, 0.11, 'square', 0.032, delay, 880);
}

/** 各次元专属入场动画音效 */
export function playWorldIntro(world: 'jojo' | 'jjk' | 'kimetsu') {
  if (world === 'jojo') {
    // 荒木漫画重低音 + 铜管爆发
    playTone(110, 0.38, 'sawtooth', 0.08, 0, 82.4);
    playTone(220, 0.3, 'square', 0.05, 0.14, 330);
    playTone(440, 0.45, 'sawtooth', 0.055, 0.32, 659.25);
  } else if (world === 'jjk') {
    // 帐降临深沉回响 + 六眼高频共鸣
    playTone(73.42, 0.85, 'sine', 0.09, 0, 49);
    playTone(293.66, 0.55, 'triangle', 0.045, 0.28, 587.33);
    playTone(1174.66, 0.4, 'sine', 0.035, 0.55, 880);
  } else {
    // 无限城：鸣女双连琵琶拨弦「ベンッ!!」+ 空间坠落深沉低频
    playBiwaStrum(0.05);
    playTone(65.41, 1.15, 'sine', 0.085, 0.18, 42);
    playBiwaStrum(0.82);
  }
}

/** 触发全屏 Canvas 粒子爆发自定义事件 */
export function emitParticleBurst(
  x: number,
  y: number,
  style: 'slash' | 'zonai' | 'korok' | 'heart' | 'dragon' = 'slash'
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('hyrule:burst', { detail: { x, y, style } }));
}
