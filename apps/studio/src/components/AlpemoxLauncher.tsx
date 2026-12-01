import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  Film,
  Flame,
  FolderOpen,
  Gamepad2,
  Home,
  Layers,
  Package,
  PenTool,
  Play,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Terminal,
  ThumbsUp,
  Wand2,
} from 'lucide-react';
import {
  ALPEMOX_SUITE_APPS,
  DOWNLOADABLE_PACKS,
  FEATURE_REQUEST_CATEGORIES,
  ViewportMode,
} from '@opencraft/shared';
import { useStudioStore } from '../store/useStudioStore';
import { AlpemoxAppLogo, AlpemoxBrandLogo } from './AlpemoxLogos';

type LauncherTab = 'apps' | 'projects' | 'packs' | 'engines';

const MCP_SNIPPET = `{
  "mcpServers": {
    "alpemox": {
      "command": "npx",
      "args": ["alpemox-mcp"]
    }
  }
}`;

const TRENDING_TEMPLATES = [
  {
    id: 'tpl-reels-hook',
    title: 'Motivasyon Hook',
    subtitle: '9:16 Reels · 136 BPM',
    badge: 'TREND',
    gradient: 'from-rose-600/35 via-rose-950/70 to-[#0d1018]',
    border: 'border-rose-500/35',
    target: 'cuts' as const,
  },
  {
    id: 'tpl-product',
    title: 'Ürün Vitrini',
    subtitle: 'Hızlı Kesim · Zoom Whip',
    badge: 'REELS',
    gradient: 'from-sky-500/30 via-slate-900/80 to-[#0d1018]',
    border: 'border-sky-400/35',
    target: 'cuts' as const,
  },
  {
    id: 'tpl-obby',
    title: '3D Parkur Oyunu',
    subtitle: 'Obby Sahne · MCP AI',
    badge: 'OYUN ★',
    gradient: 'from-amber-500/30 via-orange-950/70 to-[#0d1018]',
    border: 'border-amber-400/35',
    target: 'game' as const,
  },
  {
    id: 'tpl-poster',
    title: 'Kapak & Poster',
    subtitle: 'Katmanlı Foto Rötuş',
    badge: 'PHOTO',
    gradient: 'from-indigo-500/30 via-violet-950/70 to-[#0d1018]',
    border: 'border-indigo-400/35',
    target: 'photo' as const,
  },
];

export function AlpemoxLauncher() {
  const project = useStudioStore((s) => s.project);
  const projectsList = useStudioStore((s) => s.projectsList);
  const selectProject = useStudioStore((s) => s.selectProject);
  const createNewProject = useStudioStore((s) => s.createNewProject);
  const setActivePage = useStudioStore((s) => s.setActivePage);
  const setSettingsOpen = useStudioStore((s) => s.setSettingsOpen);
  const refreshHealth = useStudioStore((s) => s.refreshHealth);
  const comfyReachable = useStudioStore((s) => s.comfyReachable);
  const comfyCheckpoints = useStudioStore((s) => s.comfyCheckpoints);
  const a1111Reachable = useStudioStore((s) => s.a1111Reachable);
  const ollamaReachable = useStudioStore((s) => s.ollamaReachable);
  const ollamaModels = useStudioStore((s) => s.ollamaModels);
  const wsConnected = useStudioStore((s) => s.wsConnected);
  const locale = useStudioStore((s) => s.locale);
  const setLocale = useStudioStore((s) => s.setLocale);

  const [tab, setTab] = useState<LauncherTab>('apps');
  const [newProjName, setNewProjName] = useState('');
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [cloudEmail, setCloudEmail] = useState('');
  const [cloudNotice, setCloudNotice] = useState<string | null>(null);
  const [requests, setRequests] = useState<
    Array<{ id: string; category: string; title: string; description: string; votes: number }>
  >([]);
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState<string>(FEATURE_REQUEST_CATEGORIES[0]);
  const [reqDesc, setReqDesc] = useState('');
  const [reqNotice, setReqNotice] = useState<string | null>(null);

  useEffect(() => {
    void fetch('/api/requests')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.items)) setRequests(d.items);
      })
      .catch(() => {});
  }, []);

  const launchApp = (mode: ViewportMode) => {
    setActivePage('studio', mode);
  };

  const copyMcp = () => {
    void navigator.clipboard?.writeText(MCP_SNIPPET);
    setCopiedMcp(true);
    window.setTimeout(() => setCopiedMcp(false), 1800);
  };

  const submitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: reqCategory, title: reqTitle, description: reqDesc }),
    });
    const d = await res.json();
    if (res.ok && Array.isArray(d.items)) {
      setRequests(d.items);
      setReqTitle('');
      setReqDesc('');
      setReqNotice('Özellik isteğiniz kaydedildi!');
    } else {
      setReqNotice(d.error || 'İstek kaydedilemedi.');
    }
  };

  const voteRequest = async (id: string) => {
    const res = await fetch(`/api/requests/${id}/vote`, { method: 'POST' });
    const d = await res.json();
    if (res.ok && Array.isArray(d.items)) setRequests(d.items);
  };

  const submitCloudNotify = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/cloud/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: cloudEmail, role: 'Mobil Yaratıcı' }),
    });
    const d = await res.json();
    if (res.ok) {
      setCloudEmail('');
      setCloudNotice(d.message || 'Listeye eklendiniz!');
    } else {
      setCloudNotice(d.error || 'Kayıt başarısız.');
    }
  };

  const recentProjects =
    projectsList.length > 0
      ? projectsList
      : [{ id: project.id, name: project.name, updatedAt: project.updatedAt }];

  const secondaryModules = ALPEMOX_SUITE_APPS.filter((a) =>
    ['3d', 'film', 'moodboard', 'pipeline'].includes(a.mode),
  );

  return (
    <div className="flex h-[100dvh] w-full flex-col bg-[#06070b] text-slate-100 select-none overflow-hidden">
      {/* Compact OLED Top App Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 bg-[#0a0c12]/90 px-4 backdrop-blur-md">
        <div className="flex items-center gap-2.5 min-w-0">
          <AlpemoxBrandLogo size={26} />
          <span className="hidden xs:inline-block rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-300 truncate max-w-[130px]">
            {project.name}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setLocale(locale === 'tr' ? 'en' : 'tr')}
            className="h-8 rounded-xl border border-white/10 bg-white/5 px-2.5 text-[11px] font-bold text-slate-300 transition active:scale-95 hover:bg-white/10"
            title="Dil Değiştir"
          >
            {locale.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="flex h-8 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 text-xs font-semibold text-slate-200 transition active:scale-95 hover:bg-white/10"
            title="AI Anahtarları & Ayarlar"
          >
            <Settings className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">AI Ayarları</span>
          </button>

          <button
            type="button"
            onClick={() => setActivePage('cuts')}
            className="flex h-8 items-center gap-1 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 px-3 text-xs font-bold text-white shadow-lg shadow-rose-500/20 transition active:scale-95 hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Yeni</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Desktop Side Navigation Rail */}
        <aside className="hidden w-56 shrink-0 flex-col justify-between border-r border-white/10 bg-[#090b10] p-3 md:flex">
          <div className="space-y-1">
            {(
              [
                ['apps', 'Ana Sayfa', Home],
                ['projects', 'Projeler', FolderOpen],
                ['packs', 'Şablon & Paketler', Package],
                ['engines', 'AI Motor & MCP', Cpu],
              ] as const
            ).map(([id, label, Icon]) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-white/10 text-white shadow-inner'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? 'text-rose-400' : ''}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3 text-[11px] text-slate-400 space-y-1.5">
            <div className="flex items-center gap-1.5 font-semibold text-slate-200">
              <span className={`h-2 w-2 rounded-full ${wsConnected ? 'bg-emerald-400' : 'bg-amber-400'}`} />
              <span>{wsConnected ? 'Canlı Senkron Aktif' : 'Yerel Mod Hazır'}</span>
            </div>
            <p className="text-[10px] leading-relaxed text-slate-400">
              Mobil öncelikli PWA + MCP destekli yaratıcı stüdyo.
            </p>
          </div>
        </aside>

        {/* Scrollable Content Viewport */}
        <main className="flex-1 overflow-y-auto px-3.5 py-4 pb-24 sm:px-6 sm:py-6 md:pb-8">
          {tab === 'apps' && (
            <div className="mx-auto max-w-4xl space-y-5">
              {/* Hero Mobile Creator Card */}
              <section className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#1d1025] via-[#101526] to-[#0b101b] p-5 shadow-2xl shadow-black/60">
                <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-rose-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-12 left-8 h-36 w-36 rounded-full bg-sky-500/15 blur-3xl" />

                <div className="relative space-y-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-rose-200">
                    <Sparkles className="h-3 w-3 text-amber-300" />
                    Alpemox Mobil Stüdyo
                  </div>

                  <h1 className="font-display text-2xl font-black tracking-tight text-white sm:text-3xl">
                    Ne yaratmak istersin?
                  </h1>
                  <p className="max-w-lg text-xs leading-relaxed text-slate-300 sm:text-sm">
                    Reels videolarını ritme göre kes, dokunmatik katmanlarla fotoğraf düzenle ya da tek dokunuşla 3D oyun sahnesi kur.
                  </p>

                  <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => setActivePage('cuts')}
                      className="flex h-12 w-full shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-rose-500 via-rose-500 to-amber-500 px-5 text-sm font-extrabold text-white shadow-xl shadow-rose-500/25 transition active:scale-[0.98] hover:brightness-110 sm:flex-1"
                    >
                      <Flame className="h-4 w-4" />
                      <span>Yeni Reels Videosu Yap</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => launchApp('photo')}
                      className="flex h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-5 text-sm font-bold text-white backdrop-blur transition active:scale-[0.98] hover:bg-white/15"
                    >
                      <Layers className="h-4 w-4 text-sky-400" />
                      <span>Fotoğraf Rötuşla</span>
                    </button>
                  </div>
                </div>
              </section>

              {/* 4 Flagship Touch Super-App Tiles */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="font-display text-sm font-extrabold tracking-tight text-white">
                    Yaratıcı Araçlar
                  </h2>
                  <span className="text-[11px] font-medium text-slate-400">Tek dokunuşla aç</span>
                </div>

                <div data-testid="launcher-mobile-hub" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <button
                    type="button"
                    data-testid="hub-cuts-card"
                    onClick={() => setActivePage('cuts')}
                    className="group flex flex-col justify-between rounded-2xl border border-rose-500/30 bg-gradient-to-br from-[#1f101b] to-[#0f1119] p-3.5 text-left transition active:scale-[0.97] hover:border-rose-400/60"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-lg shadow-rose-500/25">
                        <Film className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[9px] font-bold text-rose-300">
                        REELS
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="font-display text-sm font-extrabold text-white">Alpemox Cuts</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">Hızlı kesim & beat sync</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="hub-photo-card"
                    onClick={() => launchApp('photo')}
                    className="group flex flex-col justify-between rounded-2xl border border-sky-500/30 bg-gradient-to-br from-[#101928] to-[#0f1119] p-3.5 text-left transition active:scale-[0.97] hover:border-sky-400/60"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-lg shadow-sky-500/25">
                        <Layers className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-sky-500/20 px-2 py-0.5 text-[9px] font-bold text-sky-300">
                        TOUCH
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="font-display text-sm font-extrabold text-white">Alpemox Photo</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">Katmanlar, fırça & AI</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="hub-game-card"
                    onClick={() => launchApp('game')}
                    className="group flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-gradient-to-br from-[#20160d] to-[#0f1119] p-3.5 text-left transition active:scale-[0.97] hover:border-amber-400/60"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25">
                        <Gamepad2 className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[9px] font-bold text-amber-300">
                        ★ MCP AI
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="font-display text-sm font-extrabold text-white">Alpemox Game</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">3D mini oyun motoru</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    data-testid="hub-vector-card"
                    onClick={() => launchApp('vector')}
                    className="group flex flex-col justify-between rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-[#0e1f1a] to-[#0f1119] p-3.5 text-left transition active:scale-[0.97] hover:border-emerald-400/60"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/25">
                        <PenTool className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                        SVG
                      </span>
                    </div>
                    <div className="mt-3">
                      <div className="font-display text-sm font-extrabold text-white">Alpemox Vector</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">Logo, ikon & spline</div>
                    </div>
                  </button>
                </div>

                {/* Secondary Studio Modules Quick Pills */}
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-1">
                  {secondaryModules.map((mod) => (
                    <button
                      key={mod.id}
                      type="button"
                      onClick={() => launchApp(mod.mode)}
                      className="flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition active:scale-95 hover:border-white/25 hover:bg-white/[0.08]"
                    >
                      <AlpemoxAppLogo appId={mod.id} size={20} />
                      <span>{mod.name.replace('Alpemox ', '')}</span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Swipeable Trend Templates Carousel */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-1.5">
                    <Wand2 className="h-4 w-4 text-amber-400" />
                    <h2 className="font-display text-sm font-extrabold tracking-tight text-white">
                      Trend Şablonlar
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('packs')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300"
                  >
                    Tüm Paketler
                  </button>
                </div>

                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                  {TRENDING_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() =>
                        tpl.target === 'cuts' ? setActivePage('cuts') : launchApp(tpl.target)
                      }
                      className={`flex w-[164px] shrink-0 flex-col justify-between rounded-2xl border ${tpl.border} bg-gradient-to-b ${tpl.gradient} p-3.5 text-left transition active:scale-[0.97] hover:brightness-110`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="rounded-md bg-black/40 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                          {tpl.badge}
                        </span>
                        <Play className="h-3.5 w-3.5 text-white/80 fill-current" />
                      </div>
                      <div className="mt-8">
                        <div className="font-display text-sm font-bold text-white">{tpl.title}</div>
                        <div className="mt-0.5 text-[10px] text-slate-300">{tpl.subtitle}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              {/* Recent Projects Compact List */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <h2 className="font-display text-sm font-extrabold tracking-tight text-white">
                    Son Projeler
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('projects')}
                    className="text-[11px] font-semibold text-sky-400 hover:text-sky-300"
                  >
                    + Yeni Proje
                  </button>
                </div>

                <div className="space-y-2">
                  {recentProjects.slice(0, 3).map((p) => {
                    const isCurrent = p.id === project.id;
                    return (
                      <div
                        key={p.id}
                        className={`flex items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 ${
                          isCurrent
                            ? 'border-sky-500/40 bg-sky-500/10'
                            : 'border-white/10 bg-[#0d1018]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate font-display text-sm font-bold text-white">
                              {p.name}
                            </span>
                            {isCurrent && (
                              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold text-emerald-300">
                                Aktif
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-[10px] text-slate-400">
                            {new Date(p.updatedAt).toLocaleString('tr-TR')}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => void selectProject(p.id).then(() => setActivePage('cuts'))}
                            className="rounded-xl bg-rose-500/20 px-2.5 py-1.5 text-[11px] font-bold text-rose-200 hover:bg-rose-500/30"
                          >
                            Cuts
                          </button>
                          <button
                            type="button"
                            onClick={() => void selectProject(p.id).then(() => launchApp('hybrid'))}
                            className="rounded-xl border border-white/10 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-white/20"
                          >
                            Aç
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>
          )}

          {tab === 'projects' && (
            <div className="mx-auto max-w-4xl space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h1 className="font-display text-xl font-extrabold text-white">Projeleriniz</h1>
                  <p className="text-xs text-slate-400">
                    Tüm Cuts, Photo, Game, Vector ve 3D sahneleri ortak projede senkron kalır.
                  </p>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newProjName.trim()) return;
                    void createNewProject(newProjName.trim()).then(() => {
                      setNewProjName('');
                      launchApp('hybrid');
                    });
                  }}
                  className="flex w-full gap-2 sm:w-auto"
                >
                  <input
                    type="text"
                    placeholder="Yeni proje adı..."
                    value={newProjName}
                    onChange={(e) => setNewProjName(e.target.value)}
                    className="h-10 flex-1 rounded-xl border border-white/15 bg-[#0d1018] px-3 text-xs text-white focus:border-sky-400 focus:outline-none sm:w-52"
                  />
                  <button
                    type="submit"
                    className="flex h-10 items-center gap-1 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 px-3.5 text-xs font-bold text-white hover:brightness-110"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Oluştur
                  </button>
                </form>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {recentProjects.map((p) => (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between gap-3 rounded-2xl border p-4 ${
                      p.id === project.id
                        ? 'border-sky-500/50 bg-sky-500/10'
                        : 'border-white/10 bg-[#0d1018]'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-display text-sm font-bold text-white">{p.name}</div>
                      <div className="mt-0.5 font-mono-hud text-[10px] text-slate-400">
                        {new Date(p.updatedAt).toLocaleString('tr-TR')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void selectProject(p.id).then(() => launchApp('hybrid'))}
                      className="shrink-0 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white hover:bg-sky-500"
                    >
                      Aç
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'packs' && (
            <div className="mx-auto max-w-4xl space-y-5">
              <div className="border-b border-white/10 pb-4">
                <h1 className="font-display text-xl font-extrabold text-white">Varlık & Şablon Paketleri</h1>
                <p className="text-xs text-slate-400">
                  3D sahne objeleri, sinematik LUT renk profilleri, SVG kitleri ve AI şablonları.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {DOWNLOADABLE_PACKS.map((pack) => (
                  <div
                    key={pack.id}
                    className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#0d1018] p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between font-mono-hud text-[10px]">
                        <span className="text-sky-400">{pack.category}</span>
                        <span className="text-slate-400">{pack.sizeHint}</span>
                      </div>
                      <h3 className="font-display mt-2 text-base font-bold text-white">{pack.name}</h3>
                      <p className="mt-1 text-xs text-slate-400">{pack.description}</p>
                      <div className="mt-2 font-mono-hud text-[10px] text-slate-500">
                        {pack.contents.join(' · ')}
                      </div>
                    </div>
                    <a
                      href={`/api/packs/${pack.id}`}
                      className="mt-4 flex h-10 items-center justify-center gap-1.5 rounded-xl bg-sky-500/20 border border-sky-400/35 text-xs font-bold text-sky-200 hover:bg-sky-500/30"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Paketi İndir (.ZIP)
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'engines' && (
            <div className="mx-auto max-w-4xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <h1 className="font-display text-xl font-extrabold text-white">AI Motorları, MCP & Geri Bildirim</h1>
                  <p className="text-xs text-slate-400">
                    Açık kaynak AI motorları, Claude / Cursor MCP bağlantısı ve özellik oylaması.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshHealth()}
                  className="flex h-9 items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Tara
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  {
                    name: 'Open Source FLUX / Sana (Pollinations)',
                    ok: true,
                    detail: 'Anahtarsız ücretsiz bulut ucu · Hazır',
                  },
                  {
                    name: 'Yerel ComfyUI (127.0.0.1:8188)',
                    ok: comfyReachable,
                    detail: comfyReachable ? `${comfyCheckpoints.length} Checkpoint aktif` : 'Çalışmıyor (Opsiyonel)',
                  },
                  {
                    name: 'Yerel Automatic1111 / Forge (127.0.0.1:7860)',
                    ok: a1111Reachable,
                    detail: a1111Reachable ? 'Bağlı' : 'Çalışmıyor (Opsiyonel)',
                  },
                  {
                    name: 'Yerel Ollama LLM (127.0.0.1:11434)',
                    ok: ollamaReachable,
                    detail: ollamaReachable ? `${ollamaModels.length} LLM modeli hazır` : 'Çalışmıyor (Opsiyonel)',
                  },
                ].map((eng) => (
                  <div
                    key={eng.name}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0d1018] p-4"
                  >
                    <div>
                      <div className="text-sm font-bold text-white">{eng.name}</div>
                      <div className="mt-0.5 text-xs text-slate-400">{eng.detail}</div>
                    </div>
                    <CheckCircle2 className={`h-5 w-5 shrink-0 ${eng.ok ? 'text-emerald-400' : 'text-slate-600'}`} />
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0d1018] p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Terminal className="h-4 w-4 text-sky-400" />
                    MCP Köprüsü (Claude / Cursor / Codex)
                  </div>
                  <button
                    type="button"
                    onClick={copyMcp}
                    className="flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-slate-200 hover:bg-white/20"
                  >
                    {copiedMcp ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                    {copiedMcp ? 'Kopyalandı' : 'Kopyala'}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-black/50 p-3 font-mono text-[11px] text-sky-300">
                  {MCP_SNIPPET}
                </pre>
              </div>

              <form
                onSubmit={submitCloudNotify}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-500/30 bg-[#0d1220] p-4"
              >
                <div>
                  <div className="font-display text-sm font-bold text-white">Alpemox Cloud Render (Yakında)</div>
                  <div className="text-xs text-slate-400">Bulut GPU & 4K hızlı dışa aktarım erken erişimi için bildirim alın.</div>
                  {cloudNotice && <div className="mt-1 text-xs font-medium text-emerald-400">{cloudNotice}</div>}
                </div>
                <div className="flex w-full gap-2 sm:w-auto">
                  <input
                    type="email"
                    required
                    placeholder="eposta@adresin.com"
                    value={cloudEmail}
                    onChange={(e) => setCloudEmail(e.target.value)}
                    className="h-9 flex-1 rounded-xl border border-white/15 bg-black/50 px-3 text-xs text-white focus:border-sky-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-xl bg-sky-500 px-4 text-xs font-bold text-white hover:bg-sky-400"
                  >
                    Bildirim Al
                  </button>
                </div>
              </form>

              <div className="grid gap-4 sm:grid-cols-2">
                <form onSubmit={submitRequest} className="space-y-2.5 rounded-2xl border border-white/10 bg-[#0d1018] p-4">
                  <div className="font-display text-sm font-bold text-white">Özellik Öner</div>
                  <select
                    value={reqCategory}
                    onChange={(e) => setReqCategory(e.target.value)}
                    className="h-9 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-xs text-white"
                  >
                    {FEATURE_REQUEST_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    placeholder="İstediğin özellik başlığı..."
                    value={reqTitle}
                    onChange={(e) => setReqTitle(e.target.value)}
                    className="h-9 w-full rounded-xl border border-white/15 bg-black/50 px-3 text-xs text-white"
                  />
                  <textarea
                    rows={2}
                    placeholder="Kısa açıklama..."
                    value={reqDesc}
                    onChange={(e) => setReqDesc(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-black/50 p-3 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="h-9 rounded-xl bg-rose-500 px-4 text-xs font-bold text-white hover:bg-rose-400"
                  >
                    Gönder
                  </button>
                  {reqNotice && <div className="text-xs text-emerald-400">{reqNotice}</div>}
                </form>

                <div className="space-y-2 rounded-2xl border border-white/10 bg-[#0d1018] p-4">
                  <div className="font-mono-hud text-[10px] uppercase text-sky-400">
                    Topluluk İstekleri ({requests.length})
                  </div>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {requests.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-start justify-between gap-2 rounded-xl border border-white/10 bg-black/40 p-2.5"
                      >
                        <div>
                          <div className="font-mono-hud text-[9px] text-sky-400">{r.category}</div>
                          <div className="text-xs font-bold text-white">{r.title}</div>
                          <div className="text-[11px] text-slate-400">{r.description}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void voteRequest(r.id)}
                          className="flex shrink-0 items-center gap-1 rounded-lg border border-white/15 px-2 py-1 text-[10px] text-slate-200 hover:border-sky-400"
                        >
                          <ThumbsUp className="h-3 w-3" />
                          <span>{r.votes}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Sticky Bottom App Dock */}
      <nav className="grid shrink-0 grid-cols-4 border-t border-white/10 bg-[#090b12]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] md:hidden">
        {(
          [
            ['apps', 'Ana Sayfa', Home],
            ['projects', 'Projeler', FolderOpen],
            ['packs', 'Paketler', Package],
            ['engines', 'AI & MCP', Cpu],
          ] as const
        ).map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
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
}
