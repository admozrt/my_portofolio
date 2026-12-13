/**
 * Cloudflare Pages Function — per-route OG meta injection for bots/crawlers.
 *
 * SAFE: uses context.next() for regular users (zero overhead).
 * Only intercepts bot user-agents and injects the correct OG tags per route
 * before returning the index.html shell.
 *
 * This is different from _worker.js (advanced mode) — Pages Functions
 * sit alongside static serving and never replace it for normal users.
 */

const BASE = "https://dirakhmat.app";

// Pasangan bahasa untuk halaman yang punya versi English. Dipakai sebagai
// <link rel="alternate" hreflang> di kedua versinya; x-default ke Indonesia.
const ALT_HOME = [
  { hreflang: "id", href: BASE },
  { hreflang: "en", href: BASE + "/en" },
  { hreflang: "x-default", href: BASE },
];
const ALT_SOLUSI = [
  { hreflang: "id", href: BASE + "/solusi-digital" },
  { hreflang: "en", href: BASE + "/en/solusi-digital" },
  { hreflang: "x-default", href: BASE + "/solusi-digital" },
];

const ROUTES = {
  solusiDigitalEn: {
    match: (path) => /^\/en\/solusi-digital\/?$/i.test(path),
    title: "Institutional Digital Solutions - Adi Rakhmatullah Ma'arif",
    description:
      "Measurable, secure, and accountable digital systems for government agencies, healthcare services, and companies.",
    image: BASE + "/my.png",
    imageW: "997",
    imageH: "1247",
    url: BASE + "/en/solusi-digital",
    siteName: "Adi Rakhmatullah Ma'arif - Portfolio",
    locale: "en_GB",
    htmlLang: "en",
    alternates: ALT_SOLUSI,
  },
  portfolioEn: {
    match: (path) => /^\/en\/?$/i.test(path),
    title: "Adi Rakhmatullah Ma'arif - Software Engineer",
    description:
      "Design, build, and maintain systems for companies, public services, healthcare, small businesses, and personal use. Six years of systems that are all still running.",
    image: BASE + "/my.png",
    imageW: "997",
    imageH: "1247",
    url: BASE + "/en",
    siteName: "Adi Rakhmatullah Ma'arif - Portfolio",
    locale: "en_GB",
    htmlLang: "en",
    alternates: ALT_HOME,
  },
  weddingAjie: {
    match: (path) => /ajie/i.test(path) || /alya/i.test(path),
    title: "Undangan Pernikahan Ajie & Alya 💍",
    description:
      "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir menyaksikan pernikahan kami. Ahad, 7 Juni 2026 · Tapin, Kalimantan Selatan",
    image: BASE + "/ajie/Preview.jpeg",
    imageW: "1185",
    imageH: "1600",
    url: BASE + "/ajie-alya",
    siteName: "Undangan Pernikahan",
  },
  weddingAnggi: {
    match: (path) =>
      /anggi/i.test(path) || /rezza/i.test(path) || /zulfhanie/i.test(path),
    title: "Undangan Pernikahan Anggi & Rezza 💍",
    description:
      "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir menyaksikan pernikahan kami. Minggu, 12 Juli 2026 · Banjarbaru, Kalimantan Selatan",
    image: BASE + "/anggi/preview.jpg",
    imageW: "1200",
    imageH: "919",
    url: BASE + "/anggi-rezza",
    siteName: "Undangan Pernikahan",
  },
  weddingIlmi: {
    match: (path) =>
      /ilmi/i.test(path) ||
      /zahro/i.test(path) ||
      /bahran/i.test(path) ||
      /fatimatul/i.test(path),
    title: "Undangan Pernikahan Ilmi & Zahra 💍",
    description:
      "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir menyaksikan pernikahan kami. Minggu, 5 Juli 2026 · Kab.Banjar Kertak Hanyar, Kalimantan Selatan",
    image: BASE + "/ilmi/cover.jpeg",
    imageW: "800",
    imageH: "1200",
    url: BASE + "/ilmi-zahra",
    siteName: "Undangan Pernikahan",
  },
  weddingTito: {
    match: (path) => /tito/i.test(path) || /wina/i.test(path),
    title: "Undangan Pernikahan Tito & Wina 💍",
    description:
      "Dengan penuh rasa syukur, kami mengundang Anda untuk hadir menyaksikan pernikahan kami. Minggu, 13 September 2026 · Masjid Hajjah Nuriyah Loktabat, Banjarbaru, Kalimantan Selatan",
    image: BASE + "/tito/preview.jpg",
    imageW: "1200",
    imageH: "1802",
    url: BASE + "/tito-wina",
    siteName: "Undangan Pernikahan",
  },
  weddingSaufi: {
    match: (path) =>
      /saufi/i.test(path) || /afifah/i.test(path) || /aruna/i.test(path) || /damar/i.test(path),
    title: "Undangan Pernikahan Saufi & Afifah 💍",
    description:
      "Dengan penuh syukur, kami mengundang Anda menjadi bagian dari hari bahagia kami. Kamis, 10 September 2026 · Jln. Sekumpul Gg. Taufik No. 39A, Martapura, Kalimantan Selatan",
    image: BASE + "/saufi/preview.jpg",
    imageW: "1200",
    imageH: "630",
    url: BASE + "/saufi-afifah",
    siteName: "Undangan Pernikahan",
  },
  weddingAmel: {
    // Alamat lama (/fadila-syarief, /elfima-harris) dialihkan ke sini, jadi ikut dicocokkan.
    match: (path) =>
      /amel/i.test(path) ||
      /syarief/i.test(path) ||
      /fadila/i.test(path) ||
      /elfima/i.test(path) ||
      /harris/i.test(path),
    title: "Undangan Pernikahan Amel & Syarief 💍",
    description:
      "Dengan memohon rahmat Allah, kami mengundang Anda di hari bahagia kami. Akad Sabtu, 28 November 2026 · Resepsi Minggu, 29 November 2026 · Cempaka Hulu, Banjarbaru",
    image: BASE + "/amel/preview.jpg",
    imageW: "1200",
    imageH: "630",
    url: BASE + "/amel-syarief",
    siteName: "Undangan Pernikahan",
  },
  weddingSayla: {
    match: (path) => /sayla/i.test(path) || /khairani/i.test(path),
    title: "Undangan Pernikahan Sayla & Khairani 💍",
    description:
      "Dengan memohon rahmat Allah, kami mengundang Anda di hari bahagia kami. Minggu, 27 Desember 2026 · Aula H. Idak, Jl. Bukit Raya Barat, Banjarbaru",
    image: BASE + "/sayla/preview.jpg",
    imageW: "1200",
    imageH: "630",
    url: BASE + "/sayla-khairani",
    siteName: "Undangan Pernikahan",
  },
  weddingNayla: {
    match: (path) => /nayla/i.test(path) || /dawi/i.test(path),
    title: "Undangan Pernikahan Nayla & Dawi 💍",
    description:
      "Dengan memohon rahmat Allah, kami mengundang Anda di hari bahagia kami. Minggu, 22 November 2026 · Indrasari, Martapura, Kalimantan Selatan",
    image: BASE + "/nayla/preview.jpg",
    imageW: "1200",
    imageH: "630",
    url: BASE + "/nayla-dawi",
    siteName: "Undangan Pernikahan",
  },
  projectWedding: {
    match: (path) => /project-wedding/i.test(path),
    title: "Undangan Pernikahan Digital - Projek Adi Rakhmatullah Ma'arif",
    description:
      "Kumpulan microsite undangan pernikahan digital, masing-masing dengan tema, warna, dan interaksi yang dirancang khusus per pasangan.",
    image: BASE + "/tito/preview.jpg",
    imageW: "1200",
    imageH: "1802",
    url: BASE + "/project-wedding",
    siteName: "Adi Rakhmatullah Ma'arif - Portfolio",
  },
  corepos: {
    match: (path) => /corepos|armeapos/i.test(path),
    title: "ArmeaPOS by Dirakhmat - Sistem Kasir Dinamis Multi-Sektor",
    description:
      "Satu platform kasir untuk Retail, F&B, Jasa, Apotek, dan Koperasi, dikonfigurasi bukan dibangun ulang. RBAC granular, stok FEFO, struk digital, dan dashboard real-time.",
    image: BASE + "/armeapos/og.png",
    imageW: "1200",
    imageH: "630",
    url: BASE + "/armeapos",
    siteName: "ArmeaPOS by Dirakhmat",
  },
  rekomendasyi: {
    match: (path) => /^\/rekomendasyi\/?$/i.test(path),
    title: "Rekomendasyi - Nursyifa Pratiwi",
    description:
      "I make honest reviews and easy how-tos on food, makeup, travel, sport and products worth buying, so you spend less time guessing.",
    image: BASE + "/my.png",
    imageW: "997",
    imageH: "1247",
    url: BASE + "/rekomendasyi",
    siteName: "Rekomendasyi",
    locale: "en_GB",
    htmlLang: "en",
  },
  solusiDigital: {
    match: (path) => /solusi-digital/i.test(path),
    title: "Solusi Digital Institusional - Adi Rakhmatullah Ma'arif",
    description:
      "Sistem digital yang terukur, aman, dan dapat dipertanggungjawabkan untuk instansi pemerintah, layanan kesehatan, dan perusahaan.",
    image: BASE + "/my.png",
    imageW: "997",
    imageH: "1247",
    url: BASE + "/solusi-digital",
    siteName: "Adi Rakhmatullah Ma'arif - Portfolio",
    alternates: ALT_SOLUSI,
  },
  portfolio: {
    match: () => true, // default
    title: "Adi Rakhmatullah Ma'arif - Software Engineer",
    description:
      "Rancang, bangun, dan rawat sistem untuk perusahaan, layanan publik, kesehatan, UMKM, dan keperluan pribadi. Enam tahun mengerjakan sistem yang semuanya masih berjalan.",
    image: BASE + "/my.png",
    imageW: "997",
    imageH: "1247",
    url: BASE,
    siteName: "Adi Rakhmatullah Ma'arif - Portfolio",
    alternates: ALT_HOME,
  },
};

const BOT_PATTERN =
  /facebookexternalhit|facebookcatalog|Instagram|WhatsApp|Twitterbot|TelegramBot|Slackbot|LinkedInBot|Discordbot|Googlebot|Bingbot|DuckDuckBot|AhrefsBot|SemrushBot|MJ12bot|curl|python-requests|Scrapy/i;
const ASSET_EXT =
  /\.(js|css|png|jpe?g|gif|svg|ico|webp|woff2?|ttf|otf|eot|mp3|wav|ogg|mp4|webm|pdf|json|xml|txt|map|wasm)$/i;

function buildMetaTags(meta) {
  return [
    `<title>${meta.title}</title>`,
    `<meta name="description" content="${meta.description}" />`,
    `<link rel="canonical" href="${meta.url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${meta.siteName}" />`,
    `<meta property="og:title" content="${meta.title}" />`,
    `<meta property="og:description" content="${meta.description}" />`,
    `<meta property="og:image" content="${meta.image}" />`,
    `<meta property="og:image:secure_url" content="${meta.image}" />`,
    `<meta property="og:image:type" content="${/\.png$/i.test(meta.image) ? 'image/png' : 'image/jpeg'}" />`,
    `<meta property="og:image:width" content="${meta.imageW}" />`,
    `<meta property="og:image:height" content="${meta.imageH}" />`,
    `<meta property="og:url" content="${meta.url}" />`,
    `<meta property="og:locale" content="${meta.locale || "id_ID"}" />`,
    ...(meta.alternates || []).map(
      (a) => `<link rel="alternate" hreflang="${a.hreflang}" href="${a.href}" />`,
    ),
    // A large card only helps when the image is actually landscape. Most
    // images this site ships are portrait or square, and a large card crops
    // or pillarboxes those — so the shape decides, not a blanket default.
    `<meta name="twitter:card" content="${Number(meta.imageW) > Number(meta.imageH) ? 'summary_large_image' : 'summary'}" />`,
    `<meta name="twitter:title" content="${meta.title}" />`,
    `<meta name="twitter:description" content="${meta.description}" />`,
    `<meta name="twitter:image" content="${meta.image}" />`,
  ].join("\n    ");
}

const OLD_HOST = "admoz.pages.dev";
const NEW_HOST = "dirakhmat.app";

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);

  // Old domain → permanently redirect to the new domain, same path/query
  if (url.hostname === OLD_HOST) {
    url.hostname = NEW_HOST;
    url.protocol = "https:";
    return Response.redirect(url.toString(), 301);
  }

  // Pass through static asset requests immediately
  if (ASSET_EXT.test(url.pathname)) {
    return next();
  }

  const ua = request.headers.get("user-agent") || "";
  const isBot = BOT_PATTERN.test(ua);

  // Regular user → serve normally (zero overhead)
  if (!isBot) {
    return next();
  }

  // Determine route meta
  const path = decodeURIComponent(url.pathname);
  const route =
    Object.values(ROUTES).find(
      (r) => r !== ROUTES.portfolio && r.match(path),
    ) || ROUTES.portfolio;

  // Fetch the index.html from Pages assets
  let htmlRes;
  try {
    htmlRes = await env.ASSETS.fetch(
      new Request(url.origin + "/index.html", { method: "GET" }),
    );
  } catch {
    return next();
  }
  if (!htmlRes.ok) return next();

  // Strip existing duplicate tags, inject correct ones
  let html = await htmlRes.text();
  html = html
    .replace(/<title[\s\S]*?<\/title>/gi, "")
    .replace(/<meta\s+name="description"[^>]*>/gi, "")
    .replace(/<meta\s+property="og:[^>]*>/gi, "")
    .replace(/<meta\s+name="twitter:[^>]*>/gi, "")
    .replace(/<link\s+rel="canonical"[^>]*>/gi, "")
    .replace(/<link\s+rel="alternate"\s+hreflang[^>]*>/gi, "")
    .replace(/<html\s+lang="[^"]*"/i, `<html lang="${route.htmlLang || "id"}"`)
    .replace("</head>", `    ${buildMetaTags(route)}\n  </head>`);

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
      Vary: "User-Agent",
    },
  });
}
