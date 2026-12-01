import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Captions,
  Download,
  Film,
  Flame,
  Gauge,
  Music,
  Pause,
  Play,
  Plus,
  Scissors,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
  Zap,
} from 'lucide-react';
import { useStudioStore } from '../store/useStudioStore';

type ReelsAspect = '9:16' | '1:1' | '16:9';
type CaptionStyleId = 'hormozi' | 'neon' | 'punch' | 'minimal';
type ReelsFxId = 'none' | 'zoom-whip' | 'beat-shake' | 'glitch' | 'vhs' | 'bloom' | 'teal-orange' | 'noir';
type BeatGenreId = 'none' | 'phonk' | 'synthwave' | 'lofi' | 'custom';
type SpeedModeId = '0.5x' | '1x' | '1.5x' | '2x' | 'hero-ramp';
type DockTab = 'clips' | 'captions' | 'speed' | 'fx' | 'audio' | 'templates';

interface ReelsClip {
  id: string;
  title: string;
  kind: 'procedural' | 'image' | 'video';
  srcUrl?: string;
  durationSec: number;
  speedMode: SpeedModeId;
  fx: ReelsFxId;
  caption: string;
  captionStyle: CaptionStyleId;
  accentColor: string;
  bgStart: string;
  bgEnd: string;
}

const CAPTION_STYLES: Record<CaptionStyleId, { label: string; highlight: string; base: string }> = {
  hormozi: { label: 'Hormozi Pop', highlight: '#facc15', base: '#ffffff' },
  neon: { label: 'Siber Neon', highlight: '#38bdf8', base: '#e2e8f0' },
  punch: { label: 'Kırmızı Punch', highlight: '#fb7185', base: '#ffffff' },
  minimal: { label: 'Temiz Beyaz', highlight: '#a7f3d0', base: '#ffffff' },
};

const FX_OPTIONS: Array<{ id: ReelsFxId; label: string }> = [
  { id: 'none', label: 'Normal' },
  { id: 'zoom-whip', label: 'Zoom Whip' },
  { id: 'beat-shake', label: 'Beat Shake' },
  { id: 'glitch', label: 'Glitch Flash' },
  { id: 'vhs', label: 'VHS Retro' },
  { id: 'bloom', label: 'Sinematik Bloom' },
  { id: 'teal-orange', label: 'Teal & Orange' },
  { id: 'noir', label: 'Noir S/B' },
];

const HOOK_SUGGESTIONS = [
  'Kimsenin bilmediği 3 saniyede viral kurgu sırrı!',
  'Tek tuşla sıradan videonu sinematik Reels’e çevir',
  'Yapay zeka ile sıfırdan 10 saniyede montaj yap',
  'Bu hız eğrisi geçişi izlenmeleri ikiye katlıyor!',
];

function makeInitialClips(template: 'motivation' | 'product' | 'gaming' = 'motivation'): ReelsClip[] {
  if (template === 'product') {
    return [
      {
        id: 'rc_1',
        title: 'Açılış Kancası (Hook)',
        kind: 'procedural',
        durationSec: 2.2,
        speedMode: 'hero-ramp',
        fx: 'zoom-whip',
        caption: 'HÂLÂ SAATLERCE KURGU MU YAPIYORSUN?',
        captionStyle: 'hormozi',
        accentColor: '#38bdf8',
        bgStart: '#0f172a',
        bgEnd: '#1e1b4b',
      },
      {
        id: 'rc_2',
        title: 'Hızlı Özellik Gösterimi',
        kind: 'procedural',
        durationSec: 2.4,
        speedMode: '1.5x',
        fx: 'bloom',
        caption: 'TEK DOKUNUŞLA DİKEY REELS MODU',
        captionStyle: 'neon',
        accentColor: '#a855f7',
        bgStart: '#1e1b4b',
        bgEnd: '#3b0764',
      },
      {
        id: 'rc_3',
        title: 'Aksiyon / CTA',
        kind: 'procedural',
        durationSec: 2.4,
        speedMode: '1x',
        fx: 'beat-shake',
        caption: 'HEMEN DENEYİP VİDEONU İNDİR!',
        captionStyle: 'punch',
        accentColor: '#10b981',
        bgStart: '#064e3b',
        bgEnd: '#0f172a',
      },
    ];
  }

  if (template === 'gaming') {
    return [
      {
        id: 'rc_g1',
        title: 'Oyun Başlangıcı',
        kind: 'procedural',
        durationSec: 1.8,
        speedMode: '1.5x',
        fx: 'glitch',
        caption: 'SON SANİYE CLUTCH ANI BAŞLIYOR',
        captionStyle: 'neon',
        accentColor: '#f43f5e',
        bgStart: '#090d16',
        bgEnd: '#4c0519',
      },
      {
        id: 'rc_g2',
        title: 'Slow-Mo Vuruş',
        kind: 'procedural',
        durationSec: 2.4,
        speedMode: 'hero-ramp',
        fx: 'beat-shake',
        caption: 'MÜKEMMEL ZAMANLAMA VE HIZ EĞRİSİ',
        captionStyle: 'hormozi',
        accentColor: '#facc15',
        bgStart: '#1e1b4b',
        bgEnd: '#090d16',
      },
      {
        id: 'rc_g3',
        title: 'Zafer Ekranı',
        kind: 'procedural',
        durationSec: 2.0,
        speedMode: '1x',
        fx: 'zoom-whip',
        caption: 'TAKİP ET VE DEVAMINI KAÇIRMA',
        captionStyle: 'punch',
        accentColor: '#2dd4bf',
        bgStart: '#042f2e',
        bgEnd: '#0f172a',
      },
    ];
  }

  return [
    {
      id: 'rc_m1',
      title: 'Kanca Sahnesi',
      kind: 'procedural',
      durationSec: 2.2,
      speedMode: 'hero-ramp',
      fx: 'zoom-whip',
      caption: 'İZLEYENLERİ İLK 2 SANİYEDE YAKALA',
      captionStyle: 'hormozi',
      accentColor: '#facc15',
      bgStart: '#090d16',
      bgEnd: '#1e293b',
    },
    {
      id: 'rc_m2',
      title: 'Tempo & Ritim',
      kind: 'procedural',
      durationSec: 2.4,
      speedMode: '1.5x',
      fx: 'teal-orange',
      caption: 'OTOMATİK RİTİM VE KELİME VURGUSU',
      captionStyle: 'neon',
      accentColor: '#38bdf8',
      bgStart: '#0c4a6e',
      bgEnd: '#0f172a',
    },
    {
      id: 'rc_m3',
      title: 'Kapanış',
      kind: 'procedural',
      durationSec: 2.2,
      speedMode: '1x',
      fx: 'bloom',
      caption: 'MOBİLDE SANİYELER İÇİNDE PAYLAŞ',
      captionStyle: 'minimal',
      accentColor: '#10b981',
      bgStart: '#064e3b',
      bgEnd: '#090d16',
    },
  ];
}

class ReelsBeatSynth {
  private ctx: AudioContext | null = null;
  private timer: number | null = null;
  private step = 0;

  start(genre: BeatGenreId, bpm: number, extraDest?: MediaStreamAudioDestinationNode): void {
    this.stop();
    if (genre === 'none' || genre === 'custom') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;
    this.step = 0;
    const master = ctx.createGain();
    master.gain.value = 0.25;
    master.connect(ctx.destination);
    if (extraDest) master.connect(extraDest);

    const eighthMs = Math.max(110, Math.round((60 / bpm / 2) * 1000));
    const bassPattern =
      genre === 'phonk'
        ? [55, 55, 65.4, 55, 73.4, 55, 82.4, 65.4]
        : genre === 'lofi'
          ? [130.8, 0, 164.8, 196, 146.8, 0, 174.6, 164.8]
          : [110, 110, 146.8, 110, 164.8, 110, 130.8, 146.8];

    this.timer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state === 'closed') return;
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      const now = this.ctx.currentTime;
      const idx = this.step % 8;

      // Kick drum on even beats
      if (idx % 2 === 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(genre === 'phonk' ? 145 : 120, now);
        osc.frequency.exponentialRampToValueAtTime(36, now + 0.14);
        g.gain.setValueAtTime(0.75, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.18);
      }

      // Crispy hi-hat pulse
      if (idx % 2 === 1 || genre === 'phonk') {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(genre === 'lofi' ? 2800 : 5400, now);
        g.gain.setValueAtTime(0.06, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.05);
      }

      // Bass synth
      const note = bassPattern[idx];
      if (note > 0) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = genre === 'lofi' ? 'triangle' : 'sawtooth';
        osc.frequency.setValueAtTime(note, now);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.2);
      }

      this.step += 1;
    }, eighthMs);
  }

  stop(): void {
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const MobileReelsEditor: React.FC = () => {
  const setActivePage = useStudioStore((s) => s.setActivePage);
  const consumeCutsMediaQueue = useStudioStore((s) => s.consumeCutsMediaQueue);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const beatSynthRef = useRef<ReelsBeatSynth | null>(null);
  const customAudioElRef = useRef<HTMLAudioElement | null>(null);

  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const videoCacheRef = useRef<Map<string, HTMLVideoElement>>(new Map());

  const [aspect, setAspect] = useState<ReelsAspect>('9:16');
  const [clips, setClips] = useState<ReelsClip[]>(() => makeInitialClips('motivation'));
  const [selectedClipId, setSelectedClipId] = useState<string>('rc_m1');
  const [dockTab, setDockTab] = useState<DockTab>('clips');
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [beatGenre, setBeatGenre] = useState<BeatGenreId>('phonk');
  const [bpm, setBpm] = useState(128);
  const [showRetentionBar, setShowRetentionBar] = useState(true);
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2400);
  }, []);

  // Consume any image sent directly from Alpemox Photo ("Reels'e At")
  useEffect(() => {
    const queued = consumeCutsMediaQueue();
    if (queued.length > 0) {
      const imported: ReelsClip[] = queued.map((q, idx) => ({
        id: `rc_photo_${Date.now().toString(36)}_${idx}`,
        title: q.title.slice(0, 22),
        kind: 'image',
        srcUrl: q.dataUrl,
        durationSec: 2.2,
        speedMode: '1x',
        fx: 'zoom-whip',
        caption: 'ALPEMOX PHOTO İLE DÜZENLENDİ!',
        captionStyle: 'hormozi',
        accentColor: '#facc15',
        bgStart: '#090d16',
        bgEnd: '#1e293b',
      }));
      setClips((prev) => [...imported, ...prev]);
      setSelectedClipId(imported[0].id);
      setCurrentTime(0);
      showToast(`"${imported[0].title}" Reels zaman çizelgesine eklendi!`);
    }
  }, [consumeCutsMediaQueue, showToast]);

  const totalDuration = useMemo(
    () => Math.max(0.5, clips.reduce((acc, c) => acc + c.durationSec, 0)),
    [clips],
  );

  const selectedClip = useMemo(
    () => clips.find((c) => c.id === selectedClipId) ?? clips[0] ?? null,
    [clips, selectedClipId],
  );

  const canvasSize = useMemo(() => {
    if (aspect === '1:1') return { w: 640, h: 640 };
    if (aspect === '16:9') return { w: 854, h: 480 };
    return { w: 540, h: 960 };
  }, [aspect]);

  const activeClipInfo = useMemo(() => {
    let acc = 0;
    for (const c of clips) {
      if (currentTime >= acc && currentTime < acc + c.durationSec) {
        return { clip: c, localTime: currentTime - acc, progress: (currentTime - acc) / Math.max(0.1, c.durationSec) };
      }
      acc += c.durationSec;
    }
    const last = clips[clips.length - 1];
    return { clip: last, localTime: last?.durationSec ?? 0, progress: 1 };
  }, [clips, currentTime]);

  const updateSelectedClip = useCallback(
    (patch: Partial<ReelsClip>) => {
      if (!selectedClip) return;
      setClips((prev) => prev.map((c) => (c.id === selectedClip.id ? { ...c, ...patch } : c)));
    },
    [selectedClip],
  );

  // Sync audio playback with playing state
  useEffect(() => {
    if (!beatSynthRef.current) beatSynthRef.current = new ReelsBeatSynth();
    if (playing && !recording) {
      if (beatGenre === 'custom' && customAudioUrl) {
        const el = new Audio(customAudioUrl);
        el.loop = true;
        void el.play().catch(() => undefined);
        customAudioElRef.current = el;
      } else {
        beatSynthRef.current.start(beatGenre, bpm);
      }
    } else {
      beatSynthRef.current.stop();
      if (customAudioElRef.current) {
        customAudioElRef.current.pause();
        customAudioElRef.current = null;
      }
    }
    return () => {
      beatSynthRef.current?.stop();
      if (customAudioElRef.current) {
        customAudioElRef.current.pause();
        customAudioElRef.current = null;
      }
    };
  }, [playing, recording, beatGenre, bpm, customAudioUrl]);

  // Playback loop
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const rawDt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setCurrentTime((t) => {
        const spd =
          activeClipInfo.clip?.speedMode === '0.5x'
            ? 0.5
            : activeClipInfo.clip?.speedMode === '1.5x'
              ? 1.5
              : activeClipInfo.clip?.speedMode === '2x'
                ? 2.0
                : activeClipInfo.clip?.speedMode === 'hero-ramp'
                  ? activeClipInfo.progress < 0.25 || activeClipInfo.progress > 0.75
                    ? 1.8
                    : 0.65
                  : 1.0;
        const next = t + rawDt * spd;
        if (next >= totalDuration) {
          if (recording) {
            return totalDuration;
          }
          return 0;
        }
        return next;
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, totalDuration, activeClipInfo, recording]);

  // Render active frame + Viral Word-by-Word Captions onto Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = canvasSize;
    const { clip, localTime, progress } = activeClipInfo;
    if (!clip) return;

    ctx.save();
    ctx.clearRect(0, 0, w, h);

    // Beat pulse phase from BPM
    const beatPhase = (currentTime * (bpm / 60)) % 1;
    const beatBump = beatGenre !== 'none' ? Math.exp(-beatPhase * 6) * 0.045 : 0;

    // CSS-like Canvas Filters
    if (clip.fx === 'noir') ctx.filter = 'grayscale(100%) contrast(125%)';
    else if (clip.fx === 'teal-orange') ctx.filter = 'contrast(118%) saturate(135%) hue-rotate(-6deg)';
    else if (clip.fx === 'bloom') ctx.filter = 'brightness(112%) contrast(108%) saturate(122%)';
    else if (clip.fx === 'vhs') ctx.filter = 'contrast(110%) saturate(130%) sepia(15%)';
    else ctx.filter = 'none';

    // Camera zoom / beat shake transform
    let zoom = 1 + progress * 0.08 + beatBump;
    let shakeX = 0;
    let shakeY = 0;
    if (clip.fx === 'zoom-whip' && progress < 0.25) {
      zoom += (1 - progress / 0.25) * 0.24;
    }
    if (clip.fx === 'beat-shake') {
      shakeX = Math.sin(currentTime * 44) * beatBump * 160;
      shakeY = Math.cos(currentTime * 38) * beatBump * 160;
    }

    ctx.translate(w / 2 + shakeX, h / 2 + shakeY);
    ctx.scale(zoom, zoom);
    ctx.translate(-w / 2, -h / 2);

    // Background / Media Fill
    let drewMedia = false;
    if (clip.kind === 'image' && clip.srcUrl) {
      let img = imageCacheRef.current.get(clip.srcUrl);
      if (!img) {
        img = new Image();
        img.src = clip.srcUrl;
        imageCacheRef.current.set(clip.srcUrl, img);
      }
      if (img.complete && img.naturalWidth > 0) {
        const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
        drewMedia = true;
      }
    } else if (clip.kind === 'video' && clip.srcUrl) {
      let vid = videoCacheRef.current.get(clip.srcUrl);
      if (!vid) {
        vid = document.createElement('video');
        vid.src = clip.srcUrl;
        vid.muted = true;
        vid.playsInline = true;
        vid.loop = true;
        videoCacheRef.current.set(clip.srcUrl, vid);
      }
      if (playing && vid.paused) void vid.play().catch(() => undefined);
      if (!playing && !vid.paused) vid.pause();
      if (vid.readyState >= 2 && vid.videoWidth > 0) {
        const scale = Math.max(w / vid.videoWidth, h / vid.videoHeight);
        const dw = vid.videoWidth * scale;
        const dh = vid.videoHeight * scale;
        ctx.drawImage(vid, (w - dw) / 2, (h - dh) / 2, dw, dh);
        drewMedia = true;
      }
    }

    if (!drewMedia) {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, clip.bgStart);
      grad.addColorStop(1, clip.bgEnd);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Sleek kinetic geometric visual backdrop for template clips
      ctx.strokeStyle = clip.accentColor;
      ctx.globalAlpha = 0.28 + beatBump * 3;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.42, Math.min(w, h) * (0.22 + beatBump), 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(w / 2, h * 0.42, Math.min(w, h) * 0.34, progress * Math.PI * 2, progress * Math.PI * 2 + Math.PI * 1.2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }

    // Glitch / VHS overlays
    if (clip.fx === 'glitch' && Math.sin(currentTime * 36) > 0.72) {
      ctx.fillStyle = 'rgba(56,189,248,0.22)';
      ctx.fillRect(0, (Math.sin(currentTime * 90) * 0.5 + 0.5) * h, w, 28);
      ctx.fillStyle = 'rgba(244,63,94,0.22)';
      ctx.fillRect(0, (Math.cos(currentTime * 75) * 0.5 + 0.5) * h, w, 18);
    }
    if (clip.fx === 'vhs') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let y = 0; y < h; y += 8) ctx.fillRect(0, y, w, 2);
    }

    ctx.restore();

    // Dark gradient vignette bottom for crisp caption readability
    const vGrad = ctx.createLinearGradient(0, h * 0.55, 0, h);
    vGrad.addColorStop(0, 'rgba(0,0,0,0)');
    vGrad.addColorStop(1, 'rgba(0,0,0,0.68)');
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, h * 0.55, w, h * 0.45);

    // Render Hormozi-style Word-by-Word Highlighted Viral Captions
    const words = clip.caption.trim().split(/\s+/).filter(Boolean);
    if (words.length > 0) {
      const style = CAPTION_STYLES[clip.captionStyle];
      const activeWordIdx = Math.min(words.length - 1, Math.floor(progress * words.length));
      const fontSize = Math.round(w * 0.068);
      ctx.font = `900 ${fontSize}px Inter, system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Wrap into lines (~3 words per line)
      const lines: Array<Array<{ word: string; idx: number }>> = [];
      for (let i = 0; i < words.length; i += 3) {
        lines.push(words.slice(i, i + 3).map((word, j) => ({ word, idx: i + j })));
      }

      const startY = h * 0.72 - ((lines.length - 1) * (fontSize * 1.32)) / 2;
      lines.forEach((lineWords, lineIdx) => {
        const y = startY + lineIdx * (fontSize * 1.34);
        const totalLineWidth = lineWords.reduce(
          (acc, lw) => acc + ctx.measureText(lw.word + ' ').width,
          0,
        );
        let curX = w / 2 - totalLineWidth / 2;

        lineWords.forEach(({ word, idx }) => {
          const metrics = ctx.measureText(word + ' ');
          const wordCenterX = curX + metrics.width / 2;
          const isCurrent = idx === activeWordIdx;

          if (isCurrent && clip.captionStyle === 'punch') {
            ctx.fillStyle = '#e11d48';
            ctx.beginPath();
            ctx.roundRect(curX - 6, y - fontSize * 0.62, metrics.width + 6, fontSize * 1.24, 10);
            ctx.fill();
          }

          ctx.lineWidth = Math.max(4, fontSize * 0.18);
          ctx.strokeStyle = 'rgba(0,0,0,0.92)';
          ctx.strokeText(word, wordCenterX, y);

          ctx.fillStyle = isCurrent ? style.highlight : style.base;
          ctx.fillText(word, wordCenterX, y);
          curX += metrics.width;
        });
      });
    }

    // Viral Top Retention Progress Bar
    if (showRetentionBar) {
      const pct = Math.min(1, Math.max(0, currentTime / Math.max(0.1, totalDuration)));
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(0, 0, w, 6);
      const barGrad = ctx.createLinearGradient(0, 0, w, 0);
      barGrad.addColorStop(0, '#f43f5e');
      barGrad.addColorStop(1, '#facc15');
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, 0, w * pct, 6);
    }

    // Subtle top timecode stamp during preview only (or clip indicator)
    void localTime;
  }, [activeClipInfo, beatGenre, bpm, canvasSize, currentTime, playing, showRetentionBar, totalDuration]);

  const handleMediaImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const added: ReelsClip[] = files.map((file, idx) => {
      const url = URL.createObjectURL(file);
      const isVid = file.type.startsWith('video/');
      return {
        id: `rc_${Date.now().toString(36)}_${idx}`,
        title: file.name.replace(/\.[^/.]+$/, '').slice(0, 22),
        kind: isVid ? 'video' : 'image',
        srcUrl: url,
        durationSec: isVid ? 3.0 : 2.2,
        speedMode: '1x',
        fx: 'zoom-whip',
        caption: idx === 0 ? 'BU DETAYI KİMSE BİLMİYOR' : 'SONUNA KADAR İZLE!',
        captionStyle: 'hormozi',
        accentColor: '#38bdf8',
        bgStart: '#090d16',
        bgEnd: '#1e293b',
      };
    });
    setClips((prev) => [...prev, ...added]);
    setSelectedClipId(added[0].id);
    showToast(`${added.length} medya zaman çizelgesine eklendi!`);
    e.target.value = '';
  };

  const handleSplitSelected = () => {
    if (!selectedClip || selectedClip.durationSec <= 0.8) {
      showToast('Bölünecek klip çok kısa (en az 0.8 sn).');
      return;
    }
    const half = Number((selectedClip.durationSec / 2).toFixed(2));
    const clone: ReelsClip = {
      ...selectedClip,
      id: `rc_${Date.now().toString(36)}_b`,
      title: `${selectedClip.title} (2)`,
      durationSec: half,
    };
    setClips((prev) =>
      prev.flatMap((c) => (c.id === selectedClip.id ? [{ ...c, durationSec: half }, clone] : [c])),
    );
    showToast('Klip ikiye bölündü!');
  };

  const handleAiAutoCut = () => {
    setClips((prev) =>
      prev.map((c, idx) => ({
        ...c,
        durationSec: 1.5,
        speedMode: idx % 2 === 0 ? 'hero-ramp' : '1.5x',
        fx: idx % 2 === 0 ? 'zoom-whip' : 'beat-shake',
        captionStyle: 'hormozi',
      })),
    );
    setBpm(136);
    showToast('AI Hızlı Kes uygulandı: 1.5 sn tempolu kesimler + Zoom Whip + Hormozi Altyazı!');
  };

  const handleExportVideo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      showToast('Bu tarayıcı Video Recorder API desteklemiyor.');
      return;
    }

    setPlaying(true);
    setRecording(true);
    setCurrentTime(0);

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const exportCtx = AudioCtx ? new AudioCtx() : null;
    const audioDest = exportCtx ? exportCtx.createMediaStreamDestination() : undefined;
    const exportSynth = new ReelsBeatSynth();
    if (beatGenre !== 'none' && beatGenre !== 'custom' && audioDest) {
      exportSynth.start(beatGenre, bpm, audioDest);
    }

    const vStream = canvas.captureStream(30);
    const combinedTracks = [
      ...vStream.getVideoTracks(),
      ...(audioDest ? audioDest.stream.getAudioTracks() : []),
    ];
    const recorder = new MediaRecorder(new MediaStream(combinedTracks), {
      mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')
        ? 'video/webm;codecs=vp9,opus'
        : 'video/webm',
    });
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = () => {
      exportSynth.stop();
      void exportCtx?.close();
      setRecording(false);
      setPlaying(false);
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `alpemox-reels-${aspect.replace(':', 'x')}.webm`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Dikey Reels videosu (.WebM) indirildi!');
    };

    recorder.start();
    const ms = Math.min(20000, Math.max(1200, Math.round(totalDuration * 1000)));
    window.setTimeout(() => {
      if (recorder.state !== 'inactive') recorder.stop();
    }, ms);
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#06070b] text-slate-100 select-none overflow-hidden">
      {/* Compact CapCut-Style Mobile Top Header */}
      <header className="flex items-center justify-between border-b border-white/10 bg-[#0b0d14]/90 px-3 py-2.5 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="cuts-back-btn"
            onClick={() => setActivePage('launcher')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition active:scale-95 hover:bg-white/10"
            title="Ana Stüdyo Hub'a Dön"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-white">
              <Flame className="h-4 w-4 text-rose-400" />
              <span>Alpemox Cuts</span>
              <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[9px] font-bold text-rose-300">
                REELS
              </span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              {currentTime.toFixed(1)}s / {totalDuration.toFixed(1)}s
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="reels-aspect-select"
            onClick={() =>
              setAspect((prev) => (prev === '9:16' ? '1:1' : prev === '1:1' ? '16:9' : '9:16'))
            }
            className="flex h-9 items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 text-xs font-bold leading-none text-slate-100 transition active:scale-95 hover:bg-white/10"
            title="En-Boy Oranı Değiştir"
          >
            <span>{aspect}</span>
            <span className="text-[10px] text-slate-400">▾</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('studio', 'film')}
            className="hidden sm:flex h-9 items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs text-slate-300 hover:bg-white/10"
          >
            <Film className="h-3.5 w-3.5" /> Pro Stüdyo
          </button>

          <button
            type="button"
            data-testid="reels-export-btn"
            disabled={recording}
            onClick={handleExportVideo}
            className="flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 px-3.5 text-xs font-bold text-white shadow-lg shadow-rose-500/25 transition active:scale-95 hover:brightness-110 disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5" />
            {recording ? 'Kaydediliyor...' : 'İndir'}
          </button>
        </div>
      </header>

      {/* Center Vertical Video Preview Canvas */}
      <div className="relative flex flex-1 min-h-0 items-center justify-center bg-[#06070b] bg-[radial-gradient(ellipse_at_center,rgba(244,63,94,0.10)_0%,transparent_68%)] p-2 sm:p-4">
        <canvas
          ref={canvasRef}
          data-testid="reels-preview-canvas"
          width={canvasSize.w}
          height={canvasSize.h}
          onClick={() => setPlaying((p) => !p)}
          className="max-h-full max-w-full cursor-pointer rounded-2xl border border-white/15 shadow-2xl shadow-black/70"
        />

        {/* Floating Play/Pause Button & AI Auto-Cut Pill */}
        <div className="absolute bottom-3 left-1/2 flex w-max -translate-x-1/2 items-center gap-2 whitespace-nowrap">
          <button
            type="button"
            data-testid="reels-play-btn"
            onClick={() => setPlaying((p) => !p)}
            className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 bg-slate-950/85 px-4 text-xs font-bold text-white shadow-xl backdrop-blur hover:bg-slate-900"
          >
            {playing ? <Pause className="h-4 w-4 text-rose-400" /> : <Play className="h-4 w-4 text-emerald-400 fill-current" />}
            {playing ? 'Duraklat' : 'Oynat'}
          </button>

          <button
            type="button"
            data-testid="reels-autocut-btn"
            onClick={handleAiAutoCut}
            className="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-amber-400/40 bg-amber-500/20 px-3.5 text-xs font-bold text-amber-200 shadow-xl backdrop-blur hover:bg-amber-500/30"
          >
            <Wand2 className="h-3.5 w-3.5" /> AI Hızlı Kes
          </button>
        </div>

        {toast && (
          <div className="pointer-events-none absolute top-3 left-1/2 w-max max-w-[92%] -translate-x-1/2 rounded-2xl border border-emerald-400/40 bg-slate-950/92 px-3.5 py-1.5 text-center text-[11px] font-semibold leading-snug text-emerald-300 shadow-lg backdrop-blur">
            {toast}
          </div>
        )}
      </div>

      {/* Interactive Timeline Scrubber + Horizontal Touch Clip Strip */}
      <div className="border-t border-white/10 bg-[#0a0c13] px-3 pt-2 pb-2 shrink-0 space-y-2">
        <div className="flex items-center gap-2.5">
          <span className="font-mono text-[10px] font-semibold text-rose-300 w-8 shrink-0">
            {currentTime.toFixed(1)}s
          </span>
          <div
            role="slider"
            tabIndex={0}
            aria-label="Zaman Çizelgesi Playhead"
            aria-valuemin={0}
            aria-valuemax={Number(totalDuration.toFixed(1))}
            aria-valuenow={Number(currentTime.toFixed(1))}
            data-testid="reels-scrubber-bar"
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
              setCurrentTime(Number((ratio * totalDuration).toFixed(2)));
            }}
            className="relative flex-1 h-4 flex items-center cursor-pointer group touch-none"
          >
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-400 to-sky-400 transition-[width] duration-75"
                style={{ width: `${Math.min(100, (currentTime / Math.max(0.1, totalDuration)) * 100)}%` }}
              />
            </div>
            <div
              className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-rose-500 shadow-md shadow-rose-500/40 transition-[left] duration-75"
              style={{ left: `${Math.min(100, (currentTime / Math.max(0.1, totalDuration)) * 100)}%` }}
            />
          </div>
          <span className="font-mono text-[10px] text-slate-400 w-8 text-right shrink-0">
            {totalDuration.toFixed(1)}s
          </span>
        </div>

        <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5">
          {clips.map((c, idx) => {
            const active = selectedClip?.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedClipId(c.id);
                  const offset = clips.slice(0, idx).reduce((a, x) => a + x.durationSec, 0);
                  setCurrentTime(offset);
                }}
                className={`flex shrink-0 flex-col justify-between rounded-xl border px-3 py-2 text-left transition active:scale-[0.98] min-w-[126px] ${
                  active
                    ? 'border-rose-400 bg-rose-500/15 shadow-sm shadow-rose-500/10'
                    : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-white">
                  <span className="truncate">{idx + 1}. {c.title}</span>
                  <span className="font-mono text-[10px] text-slate-400">{c.durationSec}s</span>
                </div>
                <div className="mt-1 truncate text-[10px] text-amber-300/90">
                  {c.caption || 'Altyazı yok'}
                </div>
              </button>
            );
          })}

          <button
            type="button"
            data-testid="reels-add-media-btn"
            onClick={() => mediaInputRef.current?.click()}
            className="flex h-[52px] w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-dashed border-sky-400/50 bg-sky-500/10 text-sky-300 hover:bg-sky-500/20"
            title="Video veya Fotoğraf Ekle"
          >
            <Plus className="h-5 w-5" />
            <span className="text-[9px] font-semibold">Medya</span>
          </button>
          <input
            ref={mediaInputRef}
            type="file"
            accept="video/*,image/*"
            multiple
            className="hidden"
            onChange={handleMediaImport}
          />
        </div>
      </div>

      {/* Contextual Active Tool Drawer */}
      <div className="border-t border-white/10 bg-[#0d111a] px-3 py-2.5 shrink-0">
        {dockTab === 'clips' && selectedClip && (
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-testid="reels-split-btn"
                onClick={handleSplitSelected}
                className="flex h-9 items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 font-semibold hover:bg-white/10"
              >
                <Scissors className="h-3.5 w-3.5 text-sky-400" /> Böl
              </button>
              <button
                type="button"
                onClick={() => mediaInputRef.current?.click()}
                className="flex h-9 items-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 font-semibold hover:bg-white/10"
              >
                <Upload className="h-3.5 w-3.5 text-emerald-400" /> Medya
              </button>
              <button
                type="button"
                data-testid="reels-open-photo-btn"
                onClick={() => setActivePage('studio', 'photo')}
                className="flex h-9 items-center gap-1 rounded-xl border border-sky-400/35 bg-sky-500/15 px-2.5 font-semibold text-sky-200 hover:bg-sky-500/25"
                title="Fotoğraf / Kapak düzenlemek için Alpemox Photo'ya geç"
              >
                <Sparkles className="h-3.5 w-3.5" /> Foto Editör
              </button>
              {clips.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setClips((prev) => prev.filter((c) => c.id !== selectedClip.id));
                    showToast('Klip silindi.');
                  }}
                  className="flex h-9 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/15 px-2.5 text-rose-300 hover:bg-rose-500/25"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <label className="flex items-center gap-2 text-[11px] text-slate-300">
              <span>Süre: <strong className="font-mono text-white">{selectedClip.durationSec}s</strong></span>
              <input
                type="range"
                min="0.6"
                max="8"
                step="0.2"
                value={selectedClip.durationSec}
                onChange={(e) => updateSelectedClip({ durationSec: Number(e.target.value) })}
                className="w-28 accent-rose-400"
              />
            </label>
          </div>
        )}

        {dockTab === 'captions' && selectedClip && (
          <div className="mx-auto max-w-2xl space-y-2 text-xs">
            <div className="flex gap-1.5">
              <input
                type="text"
                data-testid="reels-caption-input"
                value={selectedClip.caption}
                onChange={(e) => updateSelectedClip({ caption: e.target.value })}
                placeholder="Viral kelimesi vurgulu altyazı yaz..."
                className="h-9 flex-1 rounded-xl border border-white/15 bg-slate-900 px-3 text-xs text-white"
              />
              <button
                type="button"
                data-testid="reels-hook-btn"
                onClick={() => {
                  const pick = HOOK_SUGGESTIONS[Math.floor(Math.random() * HOOK_SUGGESTIONS.length)];
                  updateSelectedClip({ caption: pick.toUpperCase() });
                }}
                className="h-9 shrink-0 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 font-semibold text-amber-200 hover:bg-amber-500/25"
              >
                AI Hook
              </button>
            </div>
            <div className="flex gap-1.5 overflow-x-auto">
              {(Object.entries(CAPTION_STYLES) as Array<[CaptionStyleId, { label: string }]>).map(([id, info]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateSelectedClip({ captionStyle: id })}
                  className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-medium ${
                    selectedClip.captionStyle === id
                      ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  {info.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {dockTab === 'speed' && selectedClip && (
          <div className="mx-auto flex max-w-2xl items-center gap-1.5 overflow-x-auto text-xs">
            {(
              [
                ['0.5x', '0.5x Yavaş'],
                ['1x', '1x Normal'],
                ['1.5x', '1.5x Hızlı'],
                ['2x', '2x Turbo'],
                ['hero-ramp', '⚡ Hero Ramp'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => updateSelectedClip({ speedMode: id })}
                className={`h-9 shrink-0 rounded-xl border px-3 font-semibold ${
                  selectedClip.speedMode === id
                    ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {dockTab === 'fx' && selectedClip && (
          <div className="mx-auto flex max-w-2xl items-center gap-1.5 overflow-x-auto text-xs">
            <button
              type="button"
              onClick={() => setShowRetentionBar((v) => !v)}
              className={`h-9 shrink-0 rounded-xl border px-3 font-semibold ${
                showRetentionBar
                  ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                  : 'border-white/10 bg-white/5 text-slate-300'
              }`}
            >
              İlerleme Çubuğu
            </button>
            {FX_OPTIONS.map((fx) => (
              <button
                key={fx.id}
                type="button"
                onClick={() => updateSelectedClip({ fx: fx.id })}
                className={`h-9 shrink-0 rounded-xl border px-3 font-semibold ${
                  selectedClip.fx === fx.id
                    ? 'border-purple-400 bg-purple-500/25 text-purple-200'
                    : 'border-white/10 bg-white/5 text-slate-300'
                }`}
              >
                {fx.label}
              </button>
            ))}
          </div>
        )}

        {dockTab === 'audio' && (
          <div className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {(
                [
                  ['phonk', 'Phonk Beat'],
                  ['synthwave', 'Synthwave'],
                  ['lofi', 'Lo-Fi Chill'],
                  ['none', 'Sessiz'],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setBeatGenre(id)}
                  className={`h-9 shrink-0 rounded-xl border px-3 font-semibold ${
                    beatGenre === id
                      ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => audioInputRef.current?.click()}
                className="h-9 shrink-0 rounded-xl border border-white/15 bg-white/5 px-3 text-slate-200"
              >
                + Müzik Yükle
              </button>
              <input
                ref={audioInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  setCustomAudioUrl(URL.createObjectURL(file));
                  setBeatGenre('custom');
                  showToast(`${file.name} müzik kanalı seçildi!`);
                }}
              />
            </div>

            <label className="flex items-center gap-2 text-[11px] text-slate-300">
              <span>BPM: <strong className="font-mono text-white">{bpm}</strong></span>
              <input
                type="range"
                min="90"
                max="165"
                step="2"
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-24 accent-emerald-400"
              />
            </label>
          </div>
        )}

        {dockTab === 'templates' && (
          <div className="mx-auto flex max-w-2xl items-center gap-2 overflow-x-auto text-xs">
            {(
              [
                ['motivation', '🔥 Motivasyon / Hook'],
                ['product', '🛍️ Ürün & E-Ticaret'],
                ['gaming', '🎮 Oyun / Clutch Montaj'],
              ] as const
            ).map(([tpl, label]) => (
              <button
                key={tpl}
                type="button"
                data-testid={`reels-tpl-${tpl}`}
                onClick={() => {
                  const next = makeInitialClips(tpl);
                  setClips(next);
                  setSelectedClipId(next[0].id);
                  setCurrentTime(0);
                  showToast(`${label} şablonu yüklendi!`);
                }}
                className="h-9 shrink-0 rounded-xl border border-rose-400/35 bg-rose-500/15 px-3.5 font-semibold text-rose-100 hover:bg-rose-500/25"
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom CapCut Thumb-Zone Icon Dock */}
      <nav className="grid grid-cols-6 border-t border-white/10 bg-[#090b12] pb-[env(safe-area-inset-bottom)] shrink-0">
        {(
          [
            ['clips', 'Klipler', Scissors],
            ['captions', 'Altyazı', Captions],
            ['speed', 'Hız', Gauge],
            ['fx', 'Efekt', Sparkles],
            ['audio', 'Müzik', Music],
            ['templates', 'Şablon', Zap],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = dockTab === id;
          return (
            <button
              key={id}
              type="button"
              data-testid={`reels-tab-${id}`}
              onClick={() => setDockTab(id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 text-[10px] font-semibold transition ${
                active ? 'text-rose-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
