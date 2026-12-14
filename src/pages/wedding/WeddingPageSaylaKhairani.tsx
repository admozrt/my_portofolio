import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import "./WeddingPageSaylaKhairani.css";

/*
 * Undangan Sayla & Khairani — konsep "Terhubung".
 *
 * Mempelai pria seorang teknisi jaringan, jadi bahasa visualnya jaringan
 * yang dibuat halus: dua node (S dan K) disambung kabel, "paket" cahaya
 * mengalir di kabel, kabel tipis di tepi kiri terisi seiring gulir, dan
 * acara ditulis seperti balasan ping. Palet putih-krem + emas mengikuti
 * foto. Struktur sama dengan undangan Anggi: cover → pembuka → mempelai →
 * acara → lokasi → galeri → penutup.
 *
 * IG belum ada: selama kosong bagiannya tidak dirender.
 */

// ─── CONFIG ────────────────────────────────────────────────────────
const WEDDING_DATE = new Date("2026-12-27T07:30:00+08:00");
const DATE_LABEL = "Minggu, 27 Desember 2026";
// Titik "Aula" di Google Maps (3d/4d dari tautan tempat yang dikirim klien).
const MAP_LINK =
  "https://www.google.com/maps/place/Aula/@-3.4505174,114.8197861,19z/data=!4m6!3m5!1s0x2de681663e21ff8b:0x70b6ccd6d792787b!8m2!3d-3.4505171!4d114.8199334!16s%2Fg%2F11j1j6rq2d";
const VENUE = ["Aula H. Idak", "Jl. Bukit Raya Barat", "Loktabat, Kec. Banjarbaru Selatan, Kota Banjarbaru"];
const MAP_EMBED_URL =
  "https://maps.google.com/maps?q=-3.4505171,114.8199334&t=&z=18&ie=UTF8&iwloc=&output=embed";

// Musik latar: Bermuara (Rizky Febian feat. Mahalini), dipilih klien.
const AUDIO_SRC = "/audio/sayla-bermuara.mp3";

const GIFTS = [
  { bank: "BCA", name: "Nor Sayla Rizqi", number: "7218025584" },
  { bank: "SeaBank", name: "Muhammad Khairani", number: "901712441369" },
];

const COUPLE_PHOTO = "/sayla/couple.webp";
const BRIDE_PHOTO = "/sayla/bride.webp";
const GROOM_PHOTO = "/sayla/groom.webp";
const GALLERY = [COUPLE_PHOTO, BRIDE_PHOTO, GROOM_PHOTO];
const PRELOAD = [COUPLE_PHOTO, BRIDE_PHOTO, GROOM_PHOTO];

const BRIDE = {
  node: "S",
  name: "Nor Sayla Rizqi",
  role: "Mempelai Wanita",
  parents: ["Putri dari", "Bapak M. Sholhan", "& Ibu Nor Anita"],
  photo: BRIDE_PHOTO,
};
const GROOM = {
  node: "K",
  name: "Muhammad Khairani",
  role: "Mempelai Pria",
  parents: ["Putra dari", "Bapak M. Yunani", "& Ibu Sumini"],
  photo: GROOM_PHOTO,
};

const EVENTS = [
  { name: "Akad Nikah", time: "07.30 – 08.30 WITA" },
  { name: "Resepsi", time: "09.00 WITA – Selesai" },
];

// ─── HOOKS ─────────────────────────────────────────────────────────
function useCountdown(target: number) {
  const [t, setT] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setT({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return t;
}

/** Foto dan font sudah siap → cover boleh mulai beranimasi (anti-glitch). */
function useAssetsReady(srcs: string[]) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const imgs = srcs.map(
      (s) =>
        new Promise<void>((res) => {
          const i = new Image();
          i.onload = i.onerror = () => res();
          i.src = s;
        })
    );
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts?.ready ?? Promise.resolve();
    const timeout = new Promise<void>((res) => setTimeout(res, 4000));
    Promise.race([Promise.all([...imgs, fonts]), timeout]).then(() => !cancelled && setReady(true));
    return () => {
      cancelled = true;
    };
  }, [srcs]);
  return ready;
}

function useInView<T extends HTMLElement>(threshold = 0.2): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, inView];
}

// ─── SMALL COMPONENTS ──────────────────────────────────────────────

const Reveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  d?: 1 | 2 | 3 | 4;
  as?: keyof React.JSX.IntrinsicElements;
}> = ({ children, className = "", d, as = "div" }) => {
  const [ref, inView] = useInView<HTMLElement>(0.15);
  const cls = ["sk-reveal", d ? `d${d}` : "", inView ? "in" : "", className].filter(Boolean).join(" ");
  return React.createElement(as, { ref, className: cls }, children);
};

const GiftCard: React.FC<{ bank: string; name: string; number: string; d: 1 | 2 }> = ({ bank, name, number, d }) => {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(() => {
    navigator.clipboard?.writeText(number).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  }, [number]);
  return (
    <Reveal className="sk-gift__card" d={d}>
      <span className="sk-mono sk-gift__bank">{bank}</span>
      <span className="sk-gift__no">{number}</span>
      <span className="sk-gift__name">a.n. {name}</span>
      <button type="button" className="sk-btn sk-gift__copy" onClick={copy}>
        {copied ? "Tersalin ✓" : "Salin nomor"}
      </button>
    </Reveal>
  );
};

/** Section dengan node di kabel tepi kiri yang menyala saat dilewati. */
const Section: React.FC<{ id?: string; className?: string; label: string; children: React.ReactNode }> = ({
  id,
  className = "",
  label,
  children,
}) => {
  const [ref, inView] = useInView<HTMLElement>(0.25);
  return (
    <section ref={ref} id={id} className={`sk-sec ${className}${inView ? " is-live" : ""}`}>
      <span className="sk-sec__port" aria-hidden="true">
        {label}
      </span>
      {children}
    </section>
  );
};

/** Dua node disambung kabel dengan paket cahaya yang mengalir. */
const Link2: React.FC<{ a: string; b: string; on: boolean; vertical?: boolean }> = ({ a, b, on, vertical }) => {
  const path = vertical ? "M40 22 C70 70,10 110,40 158" : "M22 40 C70 5,110 75,158 40";
  const [ax, ay, bx, by] = vertical ? [40, 22, 40, 158] : [22, 40, 158, 40];
  return (
    <svg
      className={`sk-link${on ? " is-on" : ""}${vertical ? " is-vertical" : ""}`}
      viewBox={vertical ? "0 0 80 180" : "0 0 180 80"}
      aria-hidden="true"
    >
      <path className="sk-link__cable" d={path} pathLength={1} />
      <circle className="sk-link__packet" r="3.2" style={{ offsetPath: `path('${path}')` } as React.CSSProperties} />
      <circle
        className="sk-link__packet sk-link__packet--late"
        r="2.4"
        style={{ offsetPath: `path('${path}')` } as React.CSSProperties}
      />
      <g className="sk-link__node">
        <circle cx={ax} cy={ay} r="13" />
        <text x={ax} y={ay + 4.5} textAnchor="middle">
          {a}
        </text>
      </g>
      <g className="sk-link__node">
        <circle cx={bx} cy={by} r="13" />
        <text x={bx} y={by + 4.5} textAnchor="middle">
          {b}
        </text>
      </g>
    </svg>
  );
};

// ─── MAIN ──────────────────────────────────────────────────────────
export const WeddingPageSaylaKhairani: React.FC = () => {
  const [params] = useSearchParams();
  const guest = params.get("to") || params.get("kepada") || "Tamu Undangan";

  const ready = useAssetsReady(PRELOAD);
  const [phase, setPhase] = useState<"cover" | "linked" | "open">("cover");
  const [coverGone, setCoverGone] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const cd = useCountdown(WEDDING_DATE.getTime());

  const [coupleRef, coupleOn] = useInView<HTMLDivElement>(0.35);
  const [termRef, termOn] = useInView<HTMLDivElement>(0.35);

  // Kunci gulir sebelum undangan dibuka; posisi awal sebelum layar digambar.
  useLayoutEffect(() => {
    if (phase === "open") return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      document.body.style.overflow = prev;
    };
  }, [phase]);

  // Kabel tepi kiri: terisi sesuai posisi gulir (satu rAF per scroll).
  useEffect(() => {
    if (phase !== "open") return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 1;
      fillRef.current?.style.setProperty("--p", String(p));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [phase]);

  const open = useCallback(() => {
    if (phase !== "cover") return;
    setPhase("linked");
    const a = audioRef.current;
    if (a) a.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    window.setTimeout(() => setPhase("open"), 900);
    window.setTimeout(() => setCoverGone(true), 2000);
  }, [phase]);

  const toggleMusic = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) a.play().then(() => setPlaying(true)).catch(() => {});
    else {
      a.pause();
      setPlaying(false);
    }
  }, []);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className={`sk-wedding${ready ? " is-ready" : ""}`} style={{ "--sk-photo": `url(${COUPLE_PHOTO})` } as React.CSSProperties}>
      {/* ============ COVER ============ */}
      {!coverGone && (
        <div className={`sk-cover is-${phase}`}>
          <div className="sk-cover__inner">
            <p className="sk-kicker">The Wedding Of</p>
            <Link2 a="S" b="K" on={ready} />
            <h1 className="sk-cover__names">
              Sayla <span>&amp;</span> Khairani
            </h1>
            <p className="sk-mono sk-cover__date">27 · 12 · 2026</p>

            <div className="sk-status" aria-live="polite">
              <span className="sk-mono">{phase === "cover" ? "menghubungkan…" : "terhubung ✓"}</span>
              <span className="sk-status__bar">
                <i />
              </span>
            </div>

            <div className="sk-guest">
              <span className="sk-mono">kepada yth.</span>
              <strong>{guest}</strong>
            </div>

            <button type="button" className="sk-btn" onClick={open} disabled={phase !== "cover"}>
              Buka Undangan
            </button>
          </div>
        </div>
      )}

      {/* Kabel tepi kiri */}
      <span className="sk-rail" aria-hidden="true">
        <span ref={fillRef} className="sk-rail__fill" />
      </span>

      <main className="sk-page">
        {/* PEMBUKA */}
        <Section className="sk-hero" label="01 · salam">
          <Reveal as="p" className="sk-arab">
            بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
          </Reveal>
          <Reveal className="sk-hero__frame" d={1}>
            <img src={COUPLE_PHOTO} alt="Sayla dan Khairani" />
          </Reveal>
          <Reveal as="p" className="sk-kicker" d={2}>
            Assalamu'alaikum Wr. Wb.
          </Reveal>
          <Reveal as="p" className="sk-body" d={2}>
            Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta'ala, kami bermaksud menyelenggarakan pernikahan
            putra-putri kami. Merupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan
            memberikan doa restu.
          </Reveal>
          <Reveal className="sk-quote" d={3}>
            <p>
              "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu
              sendiri, supaya kamu cenderung dan merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih
              dan sayang."
            </p>
            <span className="sk-mono">QS. Ar-Rum : 21</span>
          </Reveal>
        </Section>

        {/* MEMPELAI */}
        <Section className="sk-couple" label="02 · node">
          <Reveal as="h2" className="sk-title">
            Dua titik, satu jaringan
          </Reveal>
          <div ref={coupleRef} className="sk-couple__grid">
            {[BRIDE, GROOM].map((p, i) => (
              <React.Fragment key={p.node}>
                {i === 1 && (
                  <div className="sk-couple__link">
                    <span className="sk-only-m">
                      <Link2 a="S" b="K" on={coupleOn} vertical />
                    </span>
                    <span className="sk-only-d">
                      <Link2 a="S" b="K" on={coupleOn} />
                    </span>
                  </div>
                )}
                <Reveal className="sk-person" d={i === 0 ? 1 : 2}>
                  <button type="button" className="sk-person__photo" onClick={() => setLightbox(p.photo)}>
                    <img src={p.photo} alt={p.name} loading="lazy" />
                    <span className="sk-person__tag sk-mono">node {p.node}</span>
                  </button>
                  <span className="sk-mono sk-person__role">{p.role}</span>
                  <h3 className="sk-person__name">{p.name}</h3>
                  <p className="sk-person__parents">
                    {p.parents.map((l, j) => (
                      <React.Fragment key={j}>
                        {l}
                        {j < p.parents.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </p>
                </Reveal>
              </React.Fragment>
            ))}
          </div>
        </Section>

        {/* ACARA */}
        <Section id="acara" className="sk-event" label="03 · ping">
          <Reveal as="h2" className="sk-title">
            Save the date
          </Reveal>
          <Reveal as="p" className="sk-body sk-event__date" d={1}>
            {DATE_LABEL}
          </Reveal>
          <div ref={termRef} className={`sk-term${termOn ? " is-on" : ""}`}>
            <div className="sk-term__bar">
              <i />
              <i />
              <i />
              <span className="sk-mono">sayla@khairani</span>
            </div>
            <div className="sk-term__body sk-mono">
              <p className="l0">
                <b>$</b> ping 27.12.2026
              </p>
              {EVENTS.map((e, i) => (
                <p key={e.name} className={`l${i + 1}`}>
                  reply from <strong>{e.name}</strong>
                  <br />
                  <span>time = {e.time}</span>
                </p>
              ))}
              <p className="l3 sk-term__ok">2 acara diterima, 0 hilang ✓</p>
            </div>
          </div>
          <Reveal className="sk-uptime" d={2}>
            <span className="sk-mono sk-uptime__label">menuju hari bahagia</span>
            <div className="sk-uptime__grid">
              {[
                [cd.d, "hari"],
                [pad(cd.h), "jam"],
                [pad(cd.m), "menit"],
                [pad(cd.s), "detik"],
              ].map(([v, u]) => (
                <div key={u as string}>
                  <b>{v}</b>
                  <span className="sk-mono">{u}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </Section>

        {/* LOKASI */}
        <Section className="sk-loc" label="04 · rute">
          <Reveal as="h2" className="sk-title">
            Lokasi acara
          </Reveal>
          <Reveal className="sk-route" d={1}>
            <svg viewBox="0 0 240 90" aria-hidden="true">
              <path d="M18 70 C70 70,60 20,120 30 S190 70,222 22" pathLength={1} />
              <circle cx="18" cy="70" r="5" />
              <circle className="sk-route__pin" cx="222" cy="22" r="7" />
            </svg>
            <p className="sk-mono">rute ditemukan ✓</p>
            <p className="sk-route__venue">
              <strong>{VENUE[0]}</strong>
              <br />
              {VENUE[1]}
              <br />
              <span>{VENUE[2]}</span>
            </p>
            <p className="sk-body">Akad nikah dan resepsi di lokasi yang sama.</p>
            <div className="sk-route__map">
              <iframe
                src={MAP_EMBED_URL}
                title="Peta lokasi acara"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
            <a className="sk-btn" href={MAP_LINK} target="_blank" rel="noopener noreferrer">
              Buka Google Maps
            </a>
          </Reveal>
        </Section>

        {/* GALERI */}
        <Section className="sk-gallery" label="05 · galeri">
          <Reveal as="h2" className="sk-title">
            Momen kami
          </Reveal>
          <div className="sk-gallery__grid">
            {GALLERY.map((src, i) => (
              <Reveal key={src} className={`sk-gallery__item${i === 0 ? " is-wide" : ""}`} d={(i + 1) as 1 | 2 | 3}>
                <button type="button" onClick={() => setLightbox(src)}>
                  <img src={src} alt={`Galeri ${i + 1}`} loading="lazy" />
                </button>
              </Reveal>
            ))}
          </div>
        </Section>

        {/* KADO */}
        <Section className="sk-gift" label="06 · kado">
          <Reveal as="h2" className="sk-title">
            Tanda kasih
          </Reveal>
          <Reveal as="p" className="sk-body" d={1}>
            Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Dan jika memberi adalah ungkapan tanda
            kasih, Anda dapat memberikannya secara cashless.
          </Reveal>
          <div className="sk-gift__grid">
            {GIFTS.map((g, i) => (
              <GiftCard key={g.number} {...g} d={(i + 1) as 1 | 2} />
            ))}
          </div>
        </Section>

        {/* PENUTUP */}
        <Section className="sk-close" label="07 · terhubung">
          <Reveal as="p" className="sk-body">
            Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir untuk
            memberikan doa restu kepada kedua mempelai.
          </Reveal>
          <Reveal className="sk-close__link" d={1}>
            <Link2 a="S" b="K" on />
          </Reveal>
          <Reveal as="p" className="sk-kicker" d={1}>
            Wassalamu'alaikum Wr. Wb.
          </Reveal>
          <Reveal as="h2" className="sk-close__names" d={2}>
            Sayla <span>&amp;</span> Khairani
          </Reveal>
          <Reveal as="p" className="sk-body" d={3}>
            Beserta keluarga besar kedua mempelai
          </Reveal>
        </Section>

        <footer className="sk-foot">
          <span className="sk-mono">Sayla &amp; Khairani · 27.12.2026</span>
          <a href="https://dirakhmat.app" target="_blank" rel="noopener noreferrer">
            by <u>Dirakhmat</u>
          </a>
        </footer>
      </main>

      {lightbox && (
        <div className="sk-lightbox" role="dialog" aria-modal="true" onClick={() => setLightbox(null)}>
          <img src={lightbox} alt="" />
          <button type="button" aria-label="Tutup" onClick={() => setLightbox(null)}>
            ×
          </button>
        </div>
      )}

      {AUDIO_SRC && (
        <>
          <audio ref={audioRef} src={AUDIO_SRC} loop preload="none" />
          <button
            type="button"
            className={`sk-music${phase === "open" ? " show" : ""}${playing ? " playing" : ""}`}
            aria-label="Putar atau jeda musik"
            onClick={toggleMusic}
          >
            ♪
          </button>
        </>
      )}
    </div>
  );
};
