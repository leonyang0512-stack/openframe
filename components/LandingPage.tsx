'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import {
  Video,
  MoveRight,
  Play,
  Mic,
  PenTool,
  Keyboard,
  BellRing,
  FolderOpen,
  FileDown,
  History,
  Smartphone,
  Link as LinkIcon,
  CheckSquare,
  MessageSquare,
  Github,
  ArrowRight,
  XCircle,
  ArrowDown,
  CheckCircle,
  Upload,
  Share2,
  Check
} from 'lucide-react';


interface LandingPageProps {
  isLoggedIn: boolean;
}

const controlButtonClass =
  'group relative isolate inline-flex h-8 items-center justify-center overflow-hidden border border-border bg-background px-2.5 text-[11px] font-medium text-foreground transition-colors duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring sm:h-9 sm:px-4 sm:text-xs';

const coreWorkflow功能介紹 = [
  {
    title: 'Version Compare',
    description: 'Compare any two versions side-by-side on a single timeline.',
    icon: History,
  },
  {
    title: 'Asset Management',
    description: 'Keep images and supplementary videos grouped perfectly per cut.',
    icon: FolderOpen,
  },
  {
    title: 'Version History',
    description: 'Infinite versioning. Toggle between V1 and V10 without losing where you are.',
    icon: History,
  },
  {
    title: 'Approval Workflow',
    description: 'Assign specific team members or clients to review and sign off on a cut. Get an exact \"Approved\" status.',
    icon: CheckCircle,
  },
];

const workflowAccelerator功能介紹 = [
  {
    title: 'Keyboard Shortcuts',
    description: 'J, K, L, Space, and M controls for professional editing workflows.',
    icon: Keyboard,
  },
  {
    title: 'PDF/CSV Exports',
    description: 'Turn video comments into a professional feedback report in one click.',
    icon: FileDown,
  },
  {
    title: 'Real-time Webhooks',
    description: 'Get instant Telegram alerts the second a comment is dropped. More integrations coming soon.',
    icon: BellRing,
  },
  {
    title: 'Mobile-Optimized Review',
    description: 'Touch-optimized player for clients reviewing cuts on the move.',
    icon: Smartphone,
  },
];

export function LandingPage({ isLoggedIn }: LandingPageProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const navbarRef = useRef<HTMLElement | null>(null);
  const hostedCtaHref = isLoggedIn ? '/dashboard' : '/register';

  useEffect(() => {
    const cleanupHandlers: Array<() => void> = [];

    const ctx = gsap.context(() => {
      // General Reveal Animations
      gsap.from('[data-hero-copy]', {
        y: 40,
        opacity: 0,
        duration: 1,
        stagger: 0.15,
        ease: 'power4.out',
      });

      // Voice Notes Waveform Animation
      const waveformBars = gsap.utils.toArray<HTMLElement>('.voice-bar');
      waveformBars.forEach((bar, index) => {
        gsap.set(bar, { transformOrigin: 'center bottom' });
        gsap.to(bar, {
          scaleY: gsap.utils.random(0.3, 1.5),
          duration: gsap.utils.random(0.4, 0.8),
          repeat: -1,
          yoyo: true,
          delay: index * 0.05,
          ease: 'power2.inOut',
        });
      });

      // Navbar Scroll Effect
      const nav = navbarRef.current;
      if (nav) {
        const updateNavbar = () => {
          const hasScrolled = window.scrollY > 20;
          gsap.to(nav, {
            backgroundColor: hasScrolled ? 'color-mix(in oklab, var(--background) 85%, transparent)' : 'transparent',
            backdropFilter: hasScrolled ? 'blur(16px)' : 'blur(0px)',
            borderBottomColor: hasScrolled ? 'var(--border)' : 'transparent',
            duration: 0.3,
            overwrite: 'auto',
          });
        };
        updateNavbar();
        window.addEventListener('scroll', updateNavbar, { passive: true });
        cleanupHandlers.push(() => window.removeEventListener('scroll', updateNavbar));
      }
    }, rootRef);

    return () => {
      cleanupHandlers.forEach((cleanup) => cleanup());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="min-h-screen overflow-x-hidden bg-background text-foreground font-sans selection:bg-primary/20">
      {/* Header */}
      <header ref={navbarRef} className="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-transparent transition-colors duration-300">
        <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-10">
          <Link href="/" className="group relative isolate inline-flex items-center gap-2 overflow-hidden border border-border bg-background px-3 py-2">
            <span className="pointer-events-none absolute inset-0 -translate-x-[101%] bg-primary/10 transition-transform duration-300 group-hover:translate-x-0" />
            <Video className="relative z-10 h-4 w-4 text-primary" />
            <span className="relative z-10 text-xs font-semibold tracking-[0.12em]">冒牌生審片工具</span>
          </Link>

          <nav className="hidden items-center gap-6 text-[11px] font-medium uppercase tracking-[0.14em] md:flex">
            <Link className="text-muted-foreground transition-colors hover:text-foreground" href="#features">
              功能介紹
            </Link>
            <Link className="text-muted-foreground transition-colors hover:text-foreground" href="#pricing">
              方案
            </Link>
            <a className="text-muted-foreground transition-colors hover:text-foreground" href="https://github.com/yusufipk/冒牌生審片工具" target="_blank" rel="noreferrer">
              GitHub
            </a>
            <a className="text-muted-foreground transition-colors hover:text-foreground" href="mailto:info@open-frame.net">
              聯絡我們
            </a>
          </nav>

          <div className="flex items-center gap-2">
            {isLoggedIn ? (
              <Link href="/dashboard" className={controlButtonClass}>
                <span className="pointer-events-none absolute inset-0 -translate-x-[101%] bg-primary/10 transition-transform duration-300 group-hover:translate-x-0" />
                <span className="relative z-10 inline-flex items-center gap-2">
                  Dashboard
                  <MoveRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ) : (
              <>
                <Link href="/login" className="text-xs font-medium text-muted-foreground hover:text-foreground hidden sm:block mr-4">
                  登入
                </Link>
                <Link href="/register" className={controlButtonClass}>
                  <span className="pointer-events-none absolute inset-0 -translate-x-[101%] bg-primary/10 transition-transform duration-300 group-hover:translate-x-0" />
                  <span className="relative z-10">免費開始</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative">
        {/* 1) HERO */}
        <section className="relative flex min-h-[95vh] flex-col items-center justify-center px-4 pb-20 pt-32 text-center sm:px-6 lg:px-8">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />

          <div className="relative z-10 mx-auto max-w-[1000px] space-y-8">
            <div data-hero-copy className="inline-flex items-center gap-2 border border-border/50 bg-secondary/30 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur-md">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary"></span>
              </span>
              <span className="font-mono tracking-wide uppercase">開源影片審片工具</span>
            </div>

            <h1 data-hero-copy className="text-4xl font-semibold leading-[0.95] tracking-[-0.03em] sm:text-5xl md:text-6xl lg:text-7xl">
              影片審核時間，縮短一半。 <br className="hidden md:block" />
              <span className="text-muted-foreground">別再追著時間碼跑。</span>
            </h1>

            <p data-hero-copy className="mx-auto max-w-2xl text-base text-muted-foreground md:text-xl">
              冒牌生審片工具 puts comments, voice notes, and annotations on a single timeline so clients say &quot;yes&quot; faster and your team stops guessing.
            </p>

            <div data-hero-copy className="mx-auto flex max-w-md flex-col items-center justify-center gap-2">
              <Link
                href={hostedCtaHref}
                className="group relative isolate inline-flex h-12 min-w-max items-center justify-center overflow-hidden border border-primary bg-primary px-10 text-sm font-medium whitespace-nowrap text-primary-foreground transition-transform duration-300 hover:scale-[1.02]"
              >
                免費開始
                <MoveRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <a href="#pricing" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                想自行架設？ <ArrowRight className="ml-1 inline h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div data-hero-copy className="relative mx-auto mt-20 w-full max-w-[1200px]">
            <div className="relative aspect-[16/9] w-full overflow-hidden border border-border bg-card shadow-2xl rounded-lg">
              <Image
                src="/landing/deep-dive-dashboard-2.webp"
                alt="產品介面預覽"
                fill
                className="object-cover"
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent pointer-events-none" />

              {/* Toolbar floating UI */}
              <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 border border-border/80 bg-background/90 p-2 backdrop-blur-md shadow-xl">
                <button className="flex h-8 w-8 items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90">
                  <PenTool className="h-4 w-4" />
                </button>
                <div className="h-6 w-px bg-border" />
                <button className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground">
                  <MessageSquare className="h-4 w-4" />
                </button>
                <button className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-secondary hover:text-foreground">
                  <Mic className="h-4 w-4" />
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* 2) PROBLEM BLOCK */}
        <section className="border-y border-border bg-card/10 px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1200px]">
            <div className="mx-auto max-w-4xl">
              <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">回饋混亂，通常長這樣：</h2>
              <ul className="mt-8 space-y-4 text-base text-muted-foreground md:text-lg">
                <li className="flex items-start gap-3">
                  <XCircle className="mt-1 h-5 w-5 shrink-0 text-red-500/80" />
                  <span>意見散落在 WhatsApp、電子郵件和各種截圖裡。</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="mt-1 h-5 w-5 shrink-0 text-red-500/80" />
                  <span>「大約 1:12 那裡」變成大家猜十分鐘。</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="mt-1 h-5 w-5 shrink-0 text-red-500/80" />
                  <span>沒人確定哪個版本才是最新的。</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="mt-1 h-5 w-5 shrink-0 text-red-500/80" />
                  <span>一句不清楚的意見，又多改一輪。</span>
                </li>
              </ul>
              <div className="mt-10 border-l-2 border-primary/50 pl-4">
                <p className="text-base text-foreground md:text-lg">
                  冒牌生審片工具 replaces all of that with one link, one timeline, one source of truth.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3) HOW IT WORKS */}
        <section className="border-b border-border bg-background px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-[1200px]">
            <div className="mb-16 text-center">
              <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">從上傳到確認，一個流程完成。</h2>
            </div>

            <div className="grid gap-4 md:grid-cols-4 relative">
              {[
                { label: '上傳影片', icon: Upload },
                { label: '分享審片連結', icon: Share2 },
                { label: '收到時間標記回饋', icon: MessageSquare },
                { label: '確認通過，繼續下一步', icon: Check }
              ].map((step, idx, arr) => (
                <div key={step.label} className="group relative flex flex-col items-center">
                  <div className="flex flex-col items-center justify-center w-full min-h-[100px] md:aspect-[4/3] border border-border bg-card/20 px-4 py-6 md:p-6 text-center relative z-10 transition-all duration-300 group-hover:border-primary/40 group-hover:bg-card/40">
                    <div className="mb-4 flex h-8 w-8 md:h-10 md:w-10 items-center justify-center bg-secondary/50 text-primary border border-border/50 transition-colors group-hover:bg-primary/10">
                      <step.icon className="h-4 w-4 md:h-5 md:w-5" />
                    </div>
                    <p className="text-sm font-medium text-foreground md:text-base leading-tight">
                      {step.label}
                    </p>
                    <div className="absolute top-3 right-3 font-mono text-[10px] text-muted-foreground/30">
                      0{idx + 1}
                    </div>
                  </div>

                  {idx < arr.length - 1 && (
                    <div className="hidden md:flex absolute top-1/2 -right-4 -translate-y-1/2 z-20 items-center justify-center text-muted-foreground/20">
                      <MoveRight className="h-5 w-5" />
                    </div>
                  )}
                  {idx < arr.length - 1 && (
                    <div className="md:hidden flex py-4 text-muted-foreground/20">
                      <ArrowDown className="h-5 w-5" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4) FEATURES */}
        <section id="features" className="scroll-mt-20 border-t border-border bg-card/10">

          {/* Feature 1 */}
          <div className="border-b border-border">
            <div className="mx-auto flex w-full max-w-[1200px] flex-col-reverse items-center justify-between gap-12 px-4 py-20 sm:px-6 lg:flex-row lg:px-8 lg:py-32">
              <div data-reveal className="w-full lg:w-1/2 relative">
                <div className="relative aspect-[16/10] w-full border border-border/50 bg-background overflow-hidden">
                  <Image src="/landing/compare-v2.webp" alt="版本比較模式" fill className="object-cover object-left-top" sizes="(min-width: 1024px) 50vw, 100vw" />
                  <div className="absolute inset-0 bg-background/5" />
                </div>
              </div>
              <div data-reveal className="w-full lg:w-1/2 space-y-6">
                <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">並排比較版本，不再問「這是哪一版？」</h2>
                <p className="text-base text-muted-foreground md:text-lg">
                  清楚看見版本差異，確認內容更有把握。
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-primary">減少來回修改。</p>
              </div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="border-b border-border bg-background">
            <div className="mx-auto flex w-full max-w-[1200px] flex-col items-center justify-between gap-12 px-4 py-20 sm:px-6 lg:flex-row lg:px-8 lg:py-32">
              <div data-reveal className="w-full lg:w-1/2 space-y-6">
                <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">用語音把意見說清楚。</h2>
                <p className="text-base text-muted-foreground md:text-lg">
                  不用再寄信追問「你這句是什麼意思？」每則備註都會對應影片中的時間點。
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-primary">回饋更快，誤會更少。</p>
              </div>
              <div data-reveal className="w-full lg:w-1/2">
                <div className="border border-border bg-card p-6">
                  <div className="border border-border/50 bg-background p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center bg-secondary font-mono text-xs">Y</div>
                        <div className="space-y-1">
                          <p className="font-mono text-[11px] font-medium leading-none">Yusuf İpek</p>
                          <p className="font-mono text-[10px] text-muted-foreground">00:03:45</p>
                        </div>
                      </div>
                      <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-red-500" />
                    </div>
                    <div className="mt-6 flex h-16 items-center gap-1 overflow-hidden">
                      <button className="mr-2 flex h-8 w-8 flex-none items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90">
                        <Play className="h-3 w-3" />
                      </button>
                      {Array.from({ length: 40 }).map((_, i) => (
                        <span key={i} className="voice-bar w-full flex-1 bg-primary/60" style={{ height: `${[30, 80, 50, 90, 40, 70, 60, 45, 85, 55, 65, 35, 95, 75, 25, 40, 80, 50, 90, 30][i % 20]}%` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="border-b border-border">
            <div className="mx-auto flex w-full max-w-[1200px] flex-col-reverse items-center justify-between gap-12 px-4 py-20 sm:px-6 lg:flex-row lg:px-8 lg:py-32">
              <div data-reveal className="w-full lg:w-1/2 relative aspect-video bg-card border border-border p-4">
                <div className="relative h-full w-full border border-border/50 overflow-hidden bg-background">
                  <Image src="https://images.unsplash.com/photo-1542204165-65bf26472b9b?auto=format&fit=crop&w=800&q=80" alt="畫面標註" fill className="object-cover opacity-70" />
                  <svg className="absolute inset-0 h-full w-full pointer-events-none" viewBox="0 0 800 450" fill="none">
                    <circle cx="500" cy="225" r="80" stroke="#06b6d4" strokeWidth="4" className="opacity-90 drop-shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                    <path d="M500 145 Q550 80 620 120" stroke="#06b6d4" strokeWidth="4" className="opacity-90" strokeLinecap="round" />
                  </svg>

                  {/* Circle Editor UI mock */}
                  <div className="absolute top-4 left-4 border border-border/50 bg-background/90 backdrop-blur-md p-2 flex flex-col gap-2">
                    <div className="flex gap-2">
                      <div className="h-6 w-6 rounded-full bg-red-500 cursor-pointer border-2 border-transparent"></div>
                      <div className="h-6 w-6 rounded-full bg-yellow-500 cursor-pointer border-2 border-transparent"></div>
                      <div className="h-6 w-6 rounded-full bg-green-500 cursor-pointer border-2 border-transparent"></div>
                      <div className="h-6 w-6 rounded-full bg-[#06b6d4] cursor-pointer border-2 border-white"></div>
                    </div>
                    <div className="h-px w-full bg-border/50" />
                    <div className="flex gap-2">
                      <button className="flex h-8 w-8 items-center justify-center text-muted-foreground bg-primary/10 text-primary hover:bg-secondary">
                        <PenTool className="h-4 w-4" />
                      </button>
                      <button className="flex h-8 w-8 items-center justify-center text-muted-foreground hover:bg-secondary">
                        <MoveRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div data-reveal className="w-full lg:w-1/2 space-y-6">
                <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">指給你看，畫出來，就完成。</h2>
                <p className="text-base text-muted-foreground md:text-lg">
                  直接在影片畫面圈選、繪製與指示，讓回饋更精準。
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-primary">不再出現「我以為你是說……」</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5) EVERYTHING YOUR TEAM EXPECTS */}
        <section className="border-b border-border px-4 py-20 sm:px-6 lg:px-8 lg:py-32 bg-background">
          <div className="mx-auto w-full max-w-[1200px]">
            <div data-reveal className="mb-12 flex flex-col items-center text-center">
              <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">製作流程需要的工具，都在這裡。</h2>
              <p className="mt-4 max-w-2xl text-base text-muted-foreground">團隊需要的功能一次備齊，客戶也能輕鬆上手。</p>
            </div>

            <div className="space-y-10">
              <div>
                <p data-reveal className="mb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">核心流程</p>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {coreWorkflow功能介紹.map((feat) => (
                    <div key={feat.title} data-reveal className="group border border-border bg-card p-6 transition-colors hover:border-primary/50 hover:bg-card/80">
                      <feat.icon className="mb-4 h-6 w-6 text-primary" />
                      <h3 className="mb-2 text-lg font-medium">{feat.title}</h3>
                      <p className="text-sm text-muted-foreground">{feat.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p data-reveal className="mb-4 text-xs uppercase tracking-[0.14em] text-muted-foreground">效率工具</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  {workflowAccelerator功能介紹.map((feat) => (
                    <div key={feat.title} data-reveal className="group border border-border bg-card p-6 transition-colors hover:border-primary/50 hover:bg-card/80">
                      <feat.icon className="mb-4 h-6 w-6 text-primary" />
                      <h3 className="mb-2 text-lg font-medium">{feat.title}</h3>
                      <p className="text-sm text-muted-foreground">{feat.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6) BUILT FOR CLIENTS */}
        <section className="border-b border-border bg-card/20 px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
          <div className="mx-auto flex w-full max-w-[1200px] flex-col lg:flex-row gap-12 lg:items-center">
            <div data-reveal className="lg:w-1/2 space-y-6">
              <h2 className="text-4xl font-semibold tracking-[-0.02em] md:text-5xl">客戶不用註冊帳號，也能直接審片。</h2>
              <p className="text-lg text-muted-foreground">If clients can&apos;t adopt the tool, approvals don&apos;t happen. 冒牌生審片工具 keeps it frictionless.</p>
            </div>
            <div data-reveal className="lg:w-1/2 space-y-4">
              <div className="flex items-start gap-4 border border-border bg-background p-6 transition-transform hover:-translate-y-1">
                <LinkIcon className="mt-1 h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="text-lg font-semibold">一個連結，直接在瀏覽器審片。</h3>
                </div>
              </div>
              <div className="flex items-start gap-4 border border-border bg-background p-6 transition-transform hover:-translate-y-1">
                <Smartphone className="mt-1 h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="text-lg font-semibold">手機也好操作。</h3>
                </div>
              </div>
              <div className="flex items-start gap-4 border border-border bg-background p-6 transition-transform hover:-translate-y-1">
                <MessageSquare className="mt-1 h-6 w-6 shrink-0 text-primary" />
                <div>
                  <h3 className="text-lg font-semibold">附時間標記的意見，一眼就能找到。</h3>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 7) PRICING */}
        <section id="pricing" className="border-b border-border bg-[#0a0a0a] px-4 py-20 sm:px-6 lg:px-8 lg:py-32">
          <div className="mx-auto w-full max-w-[1200px]">
            <div data-reveal className="mb-16">
              <h2 className="text-3xl font-semibold md:text-5xl text-foreground" style={{ fontFamily: 'monospace', letterSpacing: '-0.02em' }}>
                自行架設，或交給我們代管。
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {/* Card 1: Open Source */}
              <div data-reveal className="relative flex flex-col border border-border/40 bg-[#141414] p-8">
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-foreground">開源版（自行架設）</h3>
                </div>

                <div className="mb-8 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold text-[#06b6d4]">Free</span>
                </div>
                <p className="mb-8 text-sm text-muted-foreground">適合想掌握所有設定、能自行管理主機的團隊。</p>

                <ul className="mb-8 flex-1 space-y-4 text-sm text-foreground/80">
                  <li className="flex items-center gap-3"><CheckSquare className="h-4 w-4 text-[#06b6d4]" />完整程式碼</li>
                  <li className="flex items-center gap-3"><CheckSquare className="h-4 w-4 text-[#06b6d4]" />自行掌控主機與資料</li>
                  <li className="flex items-center gap-3"><CheckSquare className="h-4 w-4 text-[#06b6d4]" />自行安排更新</li>
                </ul>

                <a href="https://github.com/yusufipk/冒牌生審片工具" target="_blank" rel="noreferrer" className="mt-auto group relative isolate inline-flex h-12 w-full items-center justify-center overflow-hidden border border-border/50 bg-[#0a0a0a] font-medium text-foreground transition-colors hover:bg-white/5 text-sm">
                  <Github className="mr-2 h-4 w-4" /> 前往 GitHub 查看
                </a>
              </div>

              {/* Card 2: 雲端代管 */}
              <div data-reveal className="relative flex flex-col border border-[#06b6d4]/40 bg-[#141414] p-8">
                <div className="mb-6">
                  <p className="font-mono text-[10px] uppercase font-semibold text-muted-foreground tracking-widest mb-4">適合不想處理架設的團隊。</p>
                  <h3 className="text-xl font-semibold text-foreground">雲端代管</h3>
                </div>

                <div className="mb-6 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold text-[#06b6d4]">$10</span>
                  <span className="text-[#06b6d4]">／月</span>
                </div>

                <ul className="mb-8 flex-1 space-y-4 text-sm text-foreground/80">
                  <li className="flex items-start gap-3"><CheckSquare className="mt-0.5 shrink-0 h-4 w-4 text-[#06b6d4]" /><span>協作者人數不限</span></li>
                  <li className="flex items-start gap-3"><CheckSquare className="mt-0.5 shrink-0 h-4 w-4 text-[#06b6d4]" /><span>時間標記留言與語音備註</span></li>
                  <li className="flex items-start gap-3"><CheckSquare className="mt-0.5 shrink-0 h-4 w-4 text-[#06b6d4]" /><span>畫面標註與版本比較</span></li>
                  <li className="flex items-start gap-3"><CheckSquare className="mt-0.5 shrink-0 h-4 w-4 text-[#06b6d4]" /><span>可設定權限的分享連結</span></li>
                  <li className="flex items-start gap-3"><CheckSquare className="mt-0.5 shrink-0 h-4 w-4 text-[#06b6d4]" /><span>匯出 PDF／CSV</span></li>
                  <li className="flex items-start gap-3"><CheckSquare className="mt-0.5 shrink-0 h-4 w-4 text-[#06b6d4]" /><span>YouTube 影片匯入不限量</span></li>
                  <li className="flex items-start gap-3"><CheckSquare className="mt-0.5 shrink-0 h-4 w-4 text-[#06b6d4]" /><span>包含 200 GB 儲存空間</span></li>
                </ul>
                <p className="mb-8 text-sm text-muted-foreground">需要更多空間？每月 5 美元可加購 100 GB。</p>

                <Link href={hostedCtaHref} className="mt-auto group relative isolate inline-flex h-12 w-full items-center justify-center overflow-hidden bg-[#06b6d4] font-medium text-black transition-colors hover:bg-[#06b6d4]/90 text-sm">
                  免費開始
                </Link>
              </div>

              {/* Card 3: Studio & Agency */}
              <div data-reveal className="relative flex flex-col border border-border/40 bg-[#141414] p-8">
                <div className="mb-6">
                  <h3 className="text-xl font-semibold text-foreground">標準方案不夠用？</h3>
                </div>
                <div className="mb-6 flex items-baseline gap-2">
                  <span className="text-3xl font-semibold text-[#06b6d4]">聯絡洽談</span>
                </div>

                <p className="mb-8 text-sm text-foreground/80 leading-relaxed">
                  為大量製作團隊提供客製容量與設定協助。告訴我們你的儲存需求和工作流程，我們會一起找合適方案。
                </p>

                <a href="mailto:support@openframe.com" className="group relative isolate inline-flex h-12 w-full items-center justify-center overflow-hidden bg-[#0a0a0a] font-medium text-foreground transition-colors hover:bg-white/5 border border-border/50 text-sm">
                  聯絡我們 us
                </a>
              </div>

            </div>
          </div>
        </section>

        {/* 8) SECURITY & PRIVACY */}
        <section className="border-b border-border bg-background px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto w-full max-w-[1200px]">
            <div data-reveal className="mx-auto max-w-4xl">
              <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">安全與隱私，從設計開始。</h2>
              <ul className="mt-8 space-y-4 text-base text-muted-foreground md:text-lg">
                <li>- 分享連結可設定觀看與留言權限</li>
                <li>- 專案預設為私人</li>
                <li>- 可隨時刪除影片與專案</li>
                <li>- 可自行架設，完整掌握資料</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 9) 常見問題 */}
        <section className="border-b border-border bg-card/10 px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto w-full max-w-[1200px]">
            <div data-reveal className="mx-auto max-w-4xl">
              <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-5xl">常見問題</h2>
              <div className="mt-10 space-y-4">
                {[
                  {
                    q: '客戶需要註冊帳號嗎？',
                    a: '不需要。透過分享連結，就能直接在瀏覽器審片。',
                  },
                  {
                    q: '儲存空間用完了怎麼辦？',
                    a: '每月 5 美元可加購 100 GB。若需求更多，請寄信至 info@open-frame.net，我們會協助你評估。',
                  },
                  {
                    q: 'YouTube 匯入不限量是什麼意思？',
                    a: '匯入 YouTube 影片不計入儲存空間。你可以匯入不限數量的非公開影片，並使用完整審片功能。',
                  },
                  {
                    q: '可以自行架設嗎？',
                    a: 'Yes. The core is open-source and self-hostable. 雲端代管 is for teams who want zero setup.',
                  },
                  {
                    q: '和直接傳 Google Drive 連結有什麼不同？',
                    a: 'Google Drive 沒有時間標記討論、語音備註、畫面標註和版本比較；這些功能才能真正省下確認時間。',
                  },
                  {
                    q: '手機也能使用嗎？',
                    a: '可以，客戶能用手機審片和留言。',
                  },
                  {
                    q: '可以匯出回饋嗎？',
                    a: '可以匯出 PDF／CSV，方便存檔或交付客戶。',
                  },
                  {
                    q: '誰可以觀看我的影片？',
                    a: '只有你邀請的人，或符合分享連結權限的人可以觀看。',
                  },
                  {
                    q: '可以隨時取消嗎？',
                    a: '可以，隨時到帳務設定取消。',
                  },
                ].map((item) => (
                  <div key={item.q} className="border border-border bg-background p-6">
                    <h3 className="text-lg font-semibold">{item.q}</h3>
                    <p className="mt-2 text-sm text-muted-foreground md:text-base">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 10) FINAL CTA STRIP */}
        <section className="border-b border-border bg-background px-4 py-16 sm:px-6 lg:px-8">
          <div data-reveal className="mx-auto flex w-full max-w-[1200px] flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
            <div>
              <h2 className="text-3xl font-semibold tracking-[-0.02em] md:text-4xl">別再追著回饋跑，開始更快取得確認。</h2>
              <p className="mt-2 text-sm text-muted-foreground">幾分鐘就能建立第一個審片連結。</p>
            </div>
            <Link
              href={hostedCtaHref}
              className="group relative isolate inline-flex h-12 min-w-max items-center justify-center overflow-hidden border border-primary bg-primary px-10 text-sm font-medium whitespace-nowrap text-primary-foreground transition-transform duration-300 hover:scale-[1.02] md:min-w-[240px]"
            >
              免費開始
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1200px] flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <Video className="h-4 w-4 text-primary" />
            <span className="font-mono text-xs text-muted-foreground">© 2026 IPEK TECH LLC. 版權所有。</span>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="mailto:info@open-frame.net" className="text-xs text-muted-foreground hover:text-foreground">info@open-frame.net</a>
            <a href="https://github.com/yusufipk/冒牌生審片工具" className="text-xs text-muted-foreground hover:text-foreground">GitHub</a>
            <Link href="/terms" className="text-xs text-muted-foreground hover:text-foreground">服務條款</Link>
            <Link href="/privacy" className="text-xs text-muted-foreground hover:text-foreground">隱私權</Link>
            <Link href="/refund" className="text-xs text-muted-foreground hover:text-foreground">退款政策</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
