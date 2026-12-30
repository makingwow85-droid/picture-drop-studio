import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, BookHeart, Check, ChevronLeft, ChevronRight,
  CircleHelp, Clock3, Copy, Gift, Heart, LockKeyhole, Music2, Pause, PenLine,
  Play, RotateCcw, Send, Share2, Sparkles, Star, Volume2, VolumeX, WandSparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { getThemeForColor, type CelebrationTheme } from "@/lib/color-themes";
import portrait from "@/assets/mustafa-portrait.jpg.asset.json";
import smile from "@/assets/mustafa-smile.jpg.asset.json";
import mandolin from "@/assets/mustafa-mandolin.jpeg.asset.json";
import portraitTwo from "@/assets/mustafa-portrait-two.jpg.asset.json";
import shades from "@/assets/mustafa-sunglasses.jpg.asset.json";
import song from "@/assets/new-year-song.mp3.asset.json";
import { registerAppShell } from "@/lib/register-pwa";

type Stage = "home" | "guestbook" | "color" | "surprise";
type SignatureRow = { id: string; display_name: string; signature_data: string; created_at: string };
type Stroke = { color: string; width: number; points: { x: number; y: number }[] };
type InstallPrompt = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

const photos = [
  { src: portrait.url, alt: "مصطفى في صورة خارجية" },
  { src: smile.url, alt: "مصطفى يبتسم" },
  { src: mandolin.url, alt: "مصطفى يعزف المندولين" },
  { src: portraitTwo.url, alt: "صورة تذكارية لمصطفى" },
  { src: shades.url, alt: "مصطفى في صورة مرحة" },
];
const poems = [
  { lines: ["إذا غامرتَ في شرفٍ مرومِ", "فلا تقنعْ بما دونَ النجومِ"], poet: "المتنبي" },
  { lines: ["وما نيلُ المطالبِ بالتمني", "ولكنْ تؤخذُ الدنيا غلابا"], poet: "أحمد شوقي" },
  { lines: ["إذا الشعبُ يومًا أرادَ الحياةَ", "فلا بدَّ أن يستجيبَ القدرُ"], poet: "أبو القاسم الشابي" },
];
const luckyMessages = ["سنة مليانة نجاح", "أيام جميلة في انتظارك", "بداية جديدة مليانة أمل", "أتمنى تحقق كل أحلامك", "سنة من الفرحة والإنجازات"];
const colors = ["أحمر", "أزرق", "أخضر", "بنفسجي", "وردي", "برتقالي", "أصفر", "أسود", "أبيض", "سماوي", "ذهبي", "كحلي", "فضي", "تركواز", "رمادي", "نبيتي", "موف", "بمبي", "رصاصي", "بني", "بيج"];

function countdown() {
  const remaining = Math.max(0, new Date("2026-12-31T22:00:00.000Z").getTime() - Date.now());
  return {
    days: Math.floor(remaining / 86_400_000),
    hours: Math.floor((remaining / 3_600_000) % 24),
    minutes: Math.floor((remaining / 60_000) % 60),
    seconds: Math.floor((remaining / 1_000) % 60),
    started: remaining === 0,
  };
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" }).format(new Date(value));
}

export function NewYearExperience() {
  const [stage, setStage] = useState<Stage>("home");
  const [count, setCount] = useState(countdown);
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [penColor, setPenColor] = useState("#2b245b");
  const [penWidth, setPenWidth] = useState(3);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [signatures, setSignatures] = useState<SignatureRow[]>([]);
  const [signatureCount, setSignatureCount] = useState(0);
  const [guestPage, setGuestPage] = useState(0);
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestError, setGuestError] = useState("");
  const [favoriteColor, setFavoriteColor] = useState("");
  const [theme, setTheme] = useState<CelebrationTheme | null>(null);
  const [musicOn, setMusicOn] = useState(false);
  const [volume, setVolume] = useState(0.55);
  const [typed, setTyped] = useState(false);
  const [poemIndex, setPoemIndex] = useState(0);
  const [wishInput, setWishInput] = useState("");
  const [wish, setWish] = useState("");
  const [wheelMessage, setWheelMessage] = useState("");
  const [wheelTurn, setWheelTurn] = useState(0);
  const [secretOpen, setSecretOpen] = useState(false);
  const [yearTaps, setYearTaps] = useState(0);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [installPrompt, setInstallPrompt] = useState<InstallPrompt | null>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeStroke = useRef<Stroke | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const giftMessage = useMemo(() => `كل سنة وأنت طيب يا ${name || "صديقي"} ❤️\n\nمع بداية سنة 2027، أتمنى لك سنة مليانة فرحة ونجاح وراحة بال، وتتحقق فيها كل أمنياتك.\n\nوجودك في حياتي حاجة جميلة، ويا رب السنة الجديدة تكون بداية لكل حاجة حلوة ليك.\n\nسنة جديدة سعيدة عليك وعلى كل الناس اللي بتحبهم ✨\n\nبكل الحب والود،\nمصطفى ❤️`, [name]);

  useEffect(() => {
    registerAppShell();
    const timer = window.setInterval(() => setCount(countdown()), 1000);
    const install = (event: Event) => { event.preventDefault(); setInstallPrompt(event as InstallPrompt); };
    window.addEventListener("beforeinstallprompt", install);
    try { setWish(window.localStorage.getItem("mustafa-new-year-wish") ?? ""); } catch { /* private browsing can disable storage */ }
    return () => { window.clearInterval(timer); window.removeEventListener("beforeinstallprompt", install); };
  }, []);

  useEffect(() => {
    if (stage !== "guestbook") return;
    let mounted = true;
    setGuestLoading(true);
    setGuestError("");
    const from = guestPage * 6;
    void supabase.from("guestbook_signatures").select("id,display_name,signature_data,created_at", { count: "exact" })
      .order("created_at", { ascending: false }).order("id", { ascending: false }).range(from, from + 5)
      .then(({ data, count: total, error }) => {
        if (!mounted) return;
        if (error) setGuestError("مش قادرين نفتح دفتر الذكريات دلوقتي. جرّب تاني بعد شوية.");
        else { setSignatures(data ?? []); setSignatureCount(total ?? 0); }
        setGuestLoading(false);
      });
    return () => { mounted = false; };
  }, [guestPage, stage]);

  useEffect(() => {
    if (!canvasRef.current) return;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const stroke of strokes) drawStroke(context, stroke);
  }, [strokes]);

  useEffect(() => {
    if (stage !== "surprise") return;
    setTyped(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setTyped(true); return; }
    const full = giftMessage;
    let index = 0;
    const interval = window.setInterval(() => {
      index += 2;
      if (index >= full.length) { setTyped(true); window.clearInterval(interval); }
    }, 28);
    return () => window.clearInterval(interval);
  }, [giftMessage, stage]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  const cssVars: CSSProperties = theme ? { "--accent": theme.color, "--accent-soft": theme.soft } as CSSProperties : {};
  const go = (next: Stage) => { setStage(next); setMobileMenu(false); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const openBook = () => { setGuestPage(0); go("guestbook"); };
  const clearCanvas = () => { setStrokes([]); activeStroke.current = null; };

  function drawStroke(ctx: CanvasRenderingContext2D, stroke: Stroke) {
    const first = stroke.points[0];
    if (!first) return;
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    if (stroke.points.length === 1) { ctx.beginPath(); ctx.arc(first.x, first.y, stroke.width / 2, 0, Math.PI * 2); ctx.fill(); return; }
    ctx.beginPath();
    ctx.moveTo(first.x, first.y);
    for (const point of stroke.points.slice(1)) ctx.lineTo(point.x, point.y);
    ctx.stroke();
  }

  function canvasPoint(event: PointerEvent<HTMLCanvasElement>) {
    const canvas = event.currentTarget;
    const rect = canvas.getBoundingClientRect();
    return { x: (event.clientX - rect.left) * canvas.width / rect.width, y: (event.clientY - rect.top) * canvas.height / rect.height };
  }

  function pointerDown(event: PointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    const stroke: Stroke = { color: penColor, width: penWidth * 2, points: [canvasPoint(event)] };
    activeStroke.current = stroke;
    setStrokes((old) => [...old, stroke]);
  }

  function pointerMove(event: PointerEvent<HTMLCanvasElement>) {
    const current = activeStroke.current;
    if (!current) return;
    const next = { ...current, points: [...current.points, canvasPoint(event)] };
    activeStroke.current = next;
    setStrokes((old) => [...old.slice(0, -1), next]);
  }

  async function saveSignature() {
    const trimmed = name.trim();
    const canvas = canvasRef.current;
    if (trimmed.length < 1 || trimmed.length > 40 || !consent || strokes.length === 0 || !canvas) return;
    const png = canvas.toDataURL("image/png");
    if (png.length > 120_000) { toast.error("التوقيع كبير شوية، امسحه واكتب توقيع أبسط."); return; }
    try {
      const last = Number(window.localStorage.getItem("mustafa-sign-at") ?? 0);
      if (Date.now() - last < 30_000) { toast.error("استنى نصف دقيقة قبل توقيع جديد من نفس الجهاز."); return; }
      const { error } = await supabase.from("guestbook_signatures").insert({ display_name: trimmed, signature_data: png });
      if (error) throw error;
      window.localStorage.setItem("mustafa-sign-at", String(Date.now()));
      toast.success(`شكرًا يا ${trimmed}، توقيعك بقى جزء من ذكرياتنا ❤️`);
      setName(trimmed);
      go("color");
    } catch {
      toast.error("ماقدرناش نحفظ التوقيع. اتأكد من اتصال الإنترنت وحاول تاني.");
    }
  }

  function enterWithoutSigning() {
    setName((value) => value.trim());
    go("color");
  }

  function playCelebration() {
    if (!audioRef.current) return;
    void audioRef.current.play().then(() => setMusicOn(true)).catch(() => {
      setMusicOn(false);
      toast.message("اضغط زر الموسيقى علشان تبدأ الأغنية.");
    });
  }

  async function unlock() {
    const selected = getThemeForColor(favoriteColor);
    if (!selected) { toast.error("جرب تكتب اسم لونك المفضل 🎨"); return; }
    setTheme(selected);
    setFavoriteColor("");
    setPoemIndex(Math.floor(Math.random() * poems.length));
    setWheelTurn(0);
    go("surprise");
    playCelebration();
  }

  async function toggleMusic() {
    const audio = audioRef.current;
    if (!audio) return;
    if (musicOn) { audio.pause(); setMusicOn(false); return; }
    try { await audio.play(); setMusicOn(true); }
    catch { toast.error("تعذّر تشغيل الأغنية؛ جرّب تاني."); }
  }

  function rewatch() {
    setTheme(null); setSecretOpen(false); setYearTaps(0); setGuestPage(0);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0; }
    setMusicOn(false); go("home");
  }

  async function share(text = "سنة جديدة سعيدة! تعالوا شاركوني مفاجأة سحر 2027 🎆") {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: "سحر 2027 — مصطفى", text, url });
      else { await navigator.clipboard.writeText(`${text} ${url}`); toast.success("نسخت الرابط، ابعته للي بتحبهم ✨"); }
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") toast.error("ماقدرناش نشارك الرابط دلوقتي.");
    }
  }

  function shareOnWhatsapp(text: string) {
    const message = encodeURIComponent(`${text}\n${window.location.href}`);
    window.open(`https://wa.me/?text=${message}`, "_blank", "noopener,noreferrer");
  }

  async function installApp() {
    if (!installPrompt) { toast.message("من قائمة المتصفح اختار «إضافة إلى الشاشة الرئيسية»."); return; }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === "accepted") toast.success("اتضافت سحر 2027 لشاشتك الرئيسية ✨");
    setInstallPrompt(null);
  }

  function saveWish() {
    const text = wishInput.trim();
    if (!text || text.length > 160) return;
    try { window.localStorage.setItem("mustafa-new-year-wish", text); setWish(text); setWishInput(""); toast.success("يا رب كل أمنياتك تتحقق ❤️"); }
    catch { toast.error("المتصفح مش سامح بحفظ الأمنية على الجهاز."); }
  }

  function spinWheel() {
    setWheelTurn((turn) => turn + 1);
    setWheelMessage(luckyMessages[Math.floor(Math.random() * luckyMessages.length)] ?? luckyMessages[0] ?? "سنة مليانة نجاح");
  }

  const pageStyle: CSSProperties = { ...cssVars, ...(stage === "surprise" && theme ? { background: `radial-gradient(ellipse at 50% 0%, ${theme.soft}, transparent 42%), var(--night)` } : {}) };
  const yearClick = () => { const next = yearTaps + 1; setYearTaps(next); if (next >= 5) { setYearTaps(0); setSecretOpen(true); } };

  return (
    <main className={`magic-app ${theme ? "has-theme" : ""}`} style={pageStyle} dir="rtl">
      <audio ref={audioRef} src={song.url} loop preload="none" aria-label="أغنية كل سنة وأنت طيب" />
      <div className="starfield" aria-hidden="true">{Array.from({ length: 34 }, (_, index) => <i key={index} style={{ left: `${(index * 47 + 13) % 100}%`, top: `${(index * 73 + 7) % 100}%`, animationDelay: `${(index % 8) * -0.6}s`, opacity: 0.3 + (index % 5) * 0.12 }} />)}</div>
      <header className="topbar">
        <button className="brand-mark" onClick={rewatch} aria-label="العودة للصفحة الرئيسية"><span>✦</span><b>سحر <em>2027</em></b></button>
        <nav className={mobileMenu ? "main-nav is-open" : "main-nav"} aria-label="التنقل الرئيسي">
          {stage === "surprise" ? <>
            <button onClick={() => document.getElementById("the-gift")?.scrollIntoView({ behavior: "smooth" })}>التهنئة</button>
            <button onClick={() => document.getElementById("poetry")?.scrollIntoView({ behavior: "smooth" })}>كلمات من الشعراء</button>
            <button onClick={() => document.getElementById("wishes")?.scrollIntoView({ behavior: "smooth" })}>صندوق الأمنيات</button>
          </> : <span className="nav-note">من قلب مصطفى، ليكم ❤️</span>}
        </nav>
        <div className="top-actions">
          {stage === "surprise" && <button className="icon-button music-toggle" onClick={() => void toggleMusic()} aria-label={musicOn ? "إيقاف الموسيقى" : "تشغيل الموسيقى"}>{musicOn ? <Volume2 /> : <VolumeX />}</button>}
          {stage === "surprise" && <label className="volume-control" title="مستوى الصوت"><Volume2 size={15} /><input type="range" min="0" max="1" step="0.05" value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="مستوى الصوت" /></label>}
          <button className="icon-button share-top" onClick={() => void share()} aria-label="مشاركة الموقع"><Share2 /></button>
          {stage === "surprise" && installPrompt && <button className="install-top" onClick={() => void installApp()}>تثبيت التطبيق</button>}
          <button className="menu-toggle" onClick={() => setMobileMenu((open) => !open)} aria-label={mobileMenu ? "إغلاق القائمة" : "فتح القائمة"}>{mobileMenu ? <X /> : <span>☰</span>}</button>
        </div>
      </header>

      {stage === "home" && <section className="welcome-view">
        <div className="welcome-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> ليلة جديدة.. وحكايات أحلى <Sparkles size={14} /></div>
          <h1>سنة <span className="year-word">2027</span><br /><span className="title-line">بطعم <i>الذكريات</i></span></h1>
          <p className="welcome-lead">مفاجأة صغيرة لكل الناس الغالية على قلبي، من مصطفى بكل الحب ❤️</p>
          <div className="welcome-actions">
            <button className="primary-button" onClick={openBook}>ابدأ الرحلة <Sparkles size={18} /><ArrowLeft size={17} /></button>
            <button className="subtle-button" onClick={() => void share()}>شارك الفرحة <Share2 size={16} /></button>
          </div>
          <div className="countdown-panel" aria-live="polite">
            <div className="countdown-caption"><Clock3 size={15} /> {count.started ? "أهلًا بسنة 2027 🎉" : "باقي على بداية السنة الجديدة"}</div>
            {!count.started && <div className="countdown-digits" dir="ltr">{[[count.days,"يوم"],[count.hours,"ساعة"],[count.minutes,"دقيقة"],[count.seconds,"ثانية"]].map(([value,label]) => <div className="count-unit" key={label}><strong>{String(value).padStart(2,"0")}</strong><span>{label}</span></div>)}</div>}
            <span className="cairo-note">على توقيت القاهرة · Africa/Cairo</span>
          </div>
          <div className="guestbook-teaser"><span className="teaser-icon"><BookHeart /></span><span><b>دفتر ذكريات مصطفى</b><small>اكتب اسمك وسيب ذكرى حلوة</small></span><button onClick={openBook} aria-label="افتح دفتر الذكريات"><ArrowLeft size={17} /></button></div>
        </div>
        <div className="welcome-art">
          <div className="art-glow" />
          <div className="hero-photo-frame"><img src={photos[0]?.src} alt={photos[0]?.alt ?? "مصطفى"} fetchPriority="high" /><div className="photo-tag"><Sparkles size={13} /><span>بداية حكاية جديدة</span></div></div>
          <div className="photo-float photo-float-top"><img src={photos[1]?.src} alt={photos[1]?.alt ?? "صورة تذكارية"} loading="lazy" /></div>
          <div className="photo-float photo-float-bottom"><img src={photos[2]?.src} alt={photos[2]?.alt ?? "صورة تذكارية"} loading="lazy" /><span>لحظات متتنسيش</span></div>
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <button className="year-medallion" onClick={yearClick} aria-label="رقم السنة، اضغط خمس مرات للمفاجأة المخفية"><span>سنة</span><b>2027</b><Sparkles /></button>
          <div className="floating-star star-a">✧</div><div className="floating-star star-b">✦</div><div className="floating-star star-c">✧</div>
        </div>
        <div className="scroll-hint"><span>حكاية معمولة بحب</span><ArrowDown size={16} /></div>
      </section>}

      {stage === "guestbook" && <section className="book-view section-wrap">
        <button className="back-link" onClick={() => go("home")}><ArrowRight size={16} /> رجوع</button>
        <div className="section-heading"><div className="eyebrow"><span className="eyebrow-line" /> أول صفحة من الحكاية</div><h1>دفتر ذكريات <i>مصطفى</i> ✨</h1><p>قبل ما تفتح مفاجأتك، سيب اسمك وتوقيعك بخط إيدك.. عشان تفضل ذكراك موجودة لكل اللي هيدخلوا بعدك ❤️</p></div>
        <div className="book-layout">
          <div className="paper-page sign-page">
            <div className="paper-corner corner-one" /><div className="paper-corner corner-two" />
            <div className="paper-title"><PenLine size={17} /><span>اكتب ذكراك هنا</span><span className="paper-heart">♡</span></div>
            <label className="field-label" htmlFor="visitor-name">اسمك اللي بتحب نناديك بيه</label>
            <input id="visitor-name" className="name-input" value={name} onChange={(event) => setName(event.target.value.slice(0, 40))} maxLength={40} placeholder="اكتب اسمك هنا.." autoComplete="name" />
            <div className="signature-tools"><span>اختار لون القلم</span>{["#2b245b","#b34268","#227c69","#ba8b29"].map((color) => <button key={color} onClick={() => setPenColor(color)} style={{ background: color }} aria-label={`اختيار قلم ${color}`} aria-pressed={penColor===color} />)}<input aria-label="سمك القلم" type="range" min="2" max="6" value={penWidth} onChange={(event) => setPenWidth(Number(event.target.value))} /><button className="erase-button" onClick={() => setStrokes((old) => old.slice(0, -1))} disabled={strokes.length===0} aria-label="تراجع عن آخر خط"><RotateCcw size={15} /></button><button className="erase-button" onClick={clearCanvas} disabled={strokes.length===0} aria-label="مسح التوقيع"><X size={15} /></button></div>
            <div className="signature-canvas-wrap"><canvas ref={canvasRef} width={900} height={260} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={() => { activeStroke.current = null; }} onPointerCancel={() => { activeStroke.current = null; }} aria-label="مساحة التوقيع بالرسم" /><span className="canvas-hint">امضي هنا بإصبعك أو بالماوس ✍️</span><span className="quill-decoration">✒</span></div>
            <label className="consent-row"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} /><span>موافق إن اسمي وتوقيعي يظهروا لكل زوار الموقع، ومش هكتب بيانات شخصية تانية.</span></label>
            <button className="primary-button paper-save" disabled={!name.trim() || !consent || strokes.length===0} onClick={() => void saveSignature()}>احفظ توقيعك <PenLine size={17} /></button>
            <button className="quiet-skip" onClick={enterWithoutSigning}>كمّل من غير توقيع</button>
          </div>
          <aside className="book-side">
            <div className="side-quote"><span>❝</span><p>كل توقيع هنا حكاية، وكل اسم ذكرى جميلة ✨</p><Heart size={16} /></div>
            <div className="signature-gallery">
              <div className="gallery-heading"><div><span className="eyebrow">ذكريات أحباب مصطفى</span><h2>توقيعات من القلب</h2></div><b>{signatureCount}<small> مشارك</small></b></div>
              {guestError && <p className="inline-error" role="status">{guestError}</p>}
              {guestLoading && <div className="guest-loading">بنفتح دفتر الذكريات…</div>}
              {!guestLoading && !guestError && signatures.length===0 && <div className="empty-book"><BookHeart size={26} /><p>أول صفحة لسه فاضية.. يمكن توقيعك يبقى أول ذكرى فيها ❤️</p></div>}
              <div className="signature-list">{signatures.map((item) => <article className="signature-card" key={item.id}><div className="signature-name"><b>{item.display_name}</b><time>{formatDate(item.created_at)}</time></div><img src={item.signature_data} alt={`توقيع ${item.display_name}`} loading="lazy" /></article>)}</div>
              {signatureCount > 6 && <div className="gallery-pager"><button disabled={guestPage===0} onClick={() => setGuestPage((page) => page - 1)} aria-label="التوقيعات الأحدث"><ChevronRight /></button><span>{guestPage + 1} / {Math.ceil(signatureCount / 6)}</span><button disabled={(guestPage + 1) * 6 >= signatureCount} onClick={() => setGuestPage((page) => page + 1)} aria-label="التوقيعات الأقدم"><ChevronLeft /></button></div>}
            </div>
          </aside>
        </div>
        <p className="page-signature">صُنع بكل حب بواسطة مصطفى © 2027</p>
      </section>}

      {stage === "color" && <section className="unlock-view section-wrap">
        <button className="back-link" onClick={openBook}><ArrowRight size={16} /> دفتر الذكريات</button>
        <div className="lock-stage"><div className="lock-halo"><div className="lock-orbit" /><LockKeyhole className="gold-lock" size={74} strokeWidth={1.2} /><Sparkles className="lock-spark spark-one" /><Sparkles className="lock-spark spark-two" /></div>
          <div className="eyebrow centered"><span className="eyebrow-line" /> مفتاح الحكاية <span className="eyebrow-line" /></div><h1>كل سنة وأنت <i>طيب</i> ❤️</h1><p className="unlock-copy">لكل شخص غالي عندي مفاجأة صغيرة.. اكتب لونك المفضل علشان تفتحها وتكتشف رسالتك.</p>
          <form className="color-form" onSubmit={(event) => { event.preventDefault(); void unlock(); }}><label htmlFor="favorite-color">لونك المفضل</label><div className="color-input-wrap"><input id="favorite-color" value={favoriteColor} onChange={(event) => setFavoriteColor(event.target.value)} placeholder="مثلاً: أزرق أو Pink" autoComplete="off" /><button className="color-submit" type="submit" aria-label="افتح المفاجأة"><ArrowLeft /></button></div><div className="color-hints">{["أزرق","وردي","بنفسجي","ذهبي"].map((color) => <button type="button" key={color} onClick={() => setFavoriteColor(color)}>{color}</button>)}</div><span className="input-note"><CircleHelp size={13} /> اللون هو مفتاح المفاجأة.. مش كلمة سر لحساب</span></form>
          <button className="quiet-skip color-skip" onClick={() => { setTheme(getThemeForColor("ذهبي")); go("surprise"); playCelebration(); }}>اختار المفاجأة الذهبية بدل اللون <Sparkles size={14} /></button>
        </div><p className="page-signature">صُنع بكل حب بواسطة مصطفى © 2027</p>
      </section>}

      {stage === "surprise" && <div className="surprise-content">
        <section className="reveal-hero">
          <div className="reveal-kicker"><span className="online-dot" /> مفاجأتك وصلت يا {name || "صديقي"}</div>
          <button className="reveal-year" onClick={yearClick} aria-label="اضغط خمس مرات لاكتشاف المفاجأة المخفية">2027</button>
          <div className="reveal-rule"><span /><Sparkles size={16} /><span /></div>
          <p className="chosen-color">عالمك النهارده باللون <strong style={{ color: theme?.color }}>{theme?.label ?? "الذهبي"}</strong></p>
          <div className="gift-box"><div className="gift-aura" /><div className="gift-lid"><span className="gift-bow">✿</span></div><div className="gift-body"><Gift size={55} strokeWidth={1.2} /><Sparkles className="gift-star star-left" /><Sparkles className="gift-star star-right" /></div><div className="gift-shadow" /></div>
          <button className="replay-button" onClick={rewatch}><RotateCcw size={15} /> إعادة المفاجأة</button>
        </section>
        <section id="the-gift" className="content-section letter-section"><div className="section-heading"><div className="eyebrow"><span className="eyebrow-line" /> رسالة مخصوصة ليك</div><h2>رسالة من <i>القلب</i> ❤️</h2></div><article className="glass-card letter-card"><div className="letter-top"><span>بكل الحب، ليك أنت</span><span className="letter-ornament">✳</span></div><p className="typed-letter">{typed ? giftMessage : giftMessage.slice(0, Math.min(giftMessage.length, Math.max(0, Math.floor(Date.now() / 28) % (giftMessage.length + 1))))}<span className={typed ? "typing-cursor hidden" : "typing-cursor"}>▍</span></p>{!typed && <button className="skip-type" onClick={() => setTyped(true)}>عرض الرسالة كاملة <ArrowLeft size={14} /></button>}<div className="letter-bottom"><span>مصطفى</span><span>✦ 2027 ✦</span></div></article><p className="after-letter">اللون اللي اخترته هو لون المفاجأة دي.. أتمنى تكون عجبتك ❤️</p></section>
        <section className="content-section dedication-section"><div className="dedication-grid"><div className="glass-card dedication-card"><div className="eyebrow"><span className="eyebrow-line" /> من القلب</div><h2>إهداء من <i>مصطفى</i> ❤️</h2><p>إلى كل شخص غالي على قلبي...<br /><br />مع بداية سنة 2027، حبيت أقدملكم المفاجأة الصغيرة دي، وأقولكم إن وجودكم في حياتي من أجمل الحاجات.<br /><br />يا رب السنة الجديدة تكون مليانة فرحة ونجاح وضحك وأيام حلوة، وتتحقق فيها كل أمنياتكم.<br /><br />كل سنة وأنتم طيبين، ومنورين حياتي ❤️</p><span className="gold-signature">مصطفى ✨</span></div><div className="dedication-photo"><img src={photos[photoIndex]?.src} alt={photos[photoIndex]?.alt ?? "مصطفى"} loading="lazy" /><div className="photo-caption"><span>ذكرى من ذكرياتنا</span><div><button onClick={() => setPhotoIndex((index) => (index + photos.length - 1) % photos.length)} aria-label="الصورة السابقة"><ChevronRight /></button><button onClick={() => setPhotoIndex((index) => (index + 1) % photos.length)} aria-label="الصورة التالية"><ChevronLeft /></button></div></div><span className="photo-count">0{photoIndex + 1} / 0{photos.length}</span></div></div></section>
        <section id="poetry" className="content-section poetry-section"><div className="section-heading"><div className="eyebrow"><span className="eyebrow-line" /> كلمات تليق ببداية جديدة</div><h2>كلمات من <i>الشعراء</i> ✨</h2></div><article className="poem-card glass-card"><div className="poem-mark">“</div><div className="poem-lines"><p>{poems[poemIndex]?.lines[0]}</p><p>{poems[poemIndex]?.lines[1]}</p></div><span className="poet-name">— {poems[poemIndex]?.poet}</span><div className="poem-controls"><button onClick={() => setPoemIndex((index) => (index + poems.length - 1) % poems.length)} aria-label="البيت السابق"><ChevronRight /></button><span>{poemIndex + 1} / {poems.length}</span><button onClick={() => setPoemIndex((index) => (index + 1) % poems.length)} aria-label="البيت التالي"><ChevronLeft /></button><button className="poem-share" onClick={() => shareOnWhatsapp(`${poems[poemIndex]?.lines.join("\n")} — ${poems[poemIndex]?.poet}`)}><Share2 size={15} /> شارك البيت</button></div></article><p className="poetry-closing">سنة جديدة، وأحلام جديدة، وأمنيات أتمنى أن تتحقق لك كلها. كل سنة وأنت منور حياتنا ❤️</p></section>
        <section id="wishes" className="content-section wishes-section"><div className="section-heading"><div className="eyebrow"><span className="eyebrow-line" /> أمنية بينك وبين السنة</div><h2>صندوق أمنيات <i>2027</i> ✨</h2><p>اكتب أمنية حلوة لنفسك.. هتفضل محفوظة على جهازك بس، ومش هتظهر لحد.</p></div><div className="wishes-grid"><article className="glass-card wish-card"><div className="wish-star">✦</div>{wish ? <><span className="wish-label">أمنيتك للسنة الجديدة</span><p className="saved-wish">{wish}</p><button className="text-action" onClick={() => { setWishInput(wish); setWish(""); }}>اكتب أمنية جديدة <PenLine size={14} /></button></> : <><label htmlFor="wish-input">أمنيتك الحلوة</label><textarea id="wish-input" value={wishInput} maxLength={160} onChange={(event) => setWishInput(event.target.value)} placeholder="أتمنى في 2027..." /><div className="wish-form-bottom"><small>{wishInput.length}/160</small><button className="primary-button small-button" onClick={saveWish} disabled={!wishInput.trim()}>احفظ أمنيتك <Star size={15} /></button></div></>}</article><article className="glass-card wheel-card"><div className="eyebrow"><span className="eyebrow-line" /> دورها.. وشوف الحظ جايب إيه</div><div className="fortune-wheel" style={{ transform: `rotate(${wheelTurn * 360 + (wheelMessage ? 675 : 0)}deg)` }}><span>2027</span><i>✦</i><b>🎡</b></div><button className="primary-button small-button" onClick={spinWheel}>لف عجلة الحظ <Sparkles size={15} /></button><p className="wheel-result" aria-live="polite">{wheelMessage || "رسالة تفاؤل جديدة مستنياك"}</p></article></div></section>
        <section className="content-section memory-photos"><div className="section-heading"><div className="eyebrow"><span className="eyebrow-line" /> حاجات حلوة بتفضل جوانا</div><h2>لحظات <i>من الحكاية</i> 📸</h2></div><div className="photo-strip">{photos.map((photo, index) => <button key={photo.src} onClick={() => setPhotoIndex(index)} className={index === photoIndex ? "photo-thumb selected" : "photo-thumb"} aria-label={`عرض ${photo.alt}`}><img src={photo.src} alt={photo.alt} loading="lazy" /></button>)}</div></section>
        <section className="content-section closing-section"><div className="closing-heart"><Heart fill="currentColor" /></div><h2>كل سنة وأنتم <i>طيبين</i> ❤️</h2><p>ربنا يجعلها سنة فرحة وحكايات حلوة.. ويجمعنا دايمًا على خير ✨</p><div className="closing-actions"><button className="primary-button" onClick={() => void shareOnWhatsapp("كل سنة وأنت طيب ❤️ سنة سعيدة عليك!")}>شارك التهنئة <Send size={16} /></button><button className="subtle-button" onClick={() => void share()}>شارك الموقع <Share2 size={16} /></button><button className="subtle-button" onClick={openBook}>شوف التوقيعات <BookHeart size={16} /></button></div></section>
        <footer className="site-footer"><div className="footer-rule"><span /><Sparkles size={14} /><span /></div><button className="footer-year" onClick={yearClick}>2027</button><p>صُنع بكل حب بواسطة مصطفى © 2027</p><button className="footer-home" onClick={rewatch}>العودة للصفحة الأولى</button></footer>
      </div>}

      {stage !== "surprise" && <footer className="site-footer compact-footer"><span>صُنع بكل حب بواسطة مصطفى © 2027</span><button onClick={installApp}>تثبيت التطبيق <DownloadIcon /></button></footer>}
      {secretOpen && <div className="modal-backdrop" role="presentation" onClick={() => setSecretOpen(false)}><section className="secret-modal glass-card" role="dialog" aria-modal="true" aria-labelledby="secret-title" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={() => setSecretOpen(false)} aria-label="إغلاق"><X /></button><div className="secret-burst"><WandSparkles size={36} /></div><h2 id="secret-title">اكتشفت المفاجأة المخفية! 🎉</h2><p>شكرًا إنك جزء من الذكريات الجميلة.<br />كل سنة وأنت طيب ❤️</p><b>مصطفى ✨</b></section></div>}
      {stage === "surprise" && <div className="confetti-layer" aria-hidden="true">{Array.from({length:26},(_,index)=><i key={index} style={{left:`${(index*37)%100}%`,animationDelay:`${(index%9)*0.25}s`,background:index%3===0?(theme?.color??"#edd08b"):undefined}} />)}</div>}
    </main>
  );
}

function DownloadIcon() { return <ArrowDown size={15} />; }
