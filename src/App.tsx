import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { LanguageProvider } from './components/providers/Language';
// Konsep lama "Control Room" — route-nya dimatikan, file-nya tetap ada.
// import { PortfolioPage } from './pages/PortfolioPage';
import { WeddingPageAjie } from './pages/wedding/WeddingPageAjie';
// import { WeddingPageBahranFatimatul } from './pages/wedding/WeddingPageBahranFatimatul';
import { WeddingPageAnggi } from './pages/wedding/WeddingPageAnggi';
import { WeddingPageTito } from './pages/wedding/WeddingPageTito';
import { WeddingPageDimasLaila } from './pages/wedding/WeddingPageDimasLaila';
import { WeddingPageAryaSekar } from './pages/wedding/WeddingPageAryaSekar';
import { WeddingPageRezaKirana } from './pages/wedding/WeddingPageRezaKirana';
import { WeddingPageBagasNadira } from './pages/wedding/WeddingPageBagasNadira';
import { WeddingPageWisnuRatih } from './pages/wedding/WeddingPageWisnuRatih';
import { WeddingPageSaufiAfifah } from './pages/wedding/WeddingPageSaufiAfifah';
import { WeddingPageAmelSyarief } from './pages/wedding/WeddingPageAmelSyarief';
import { WeddingPageNaylaDawi } from './pages/wedding/WeddingPageNaylaDawi';
import { WeddingPageSaylaKhairani } from './pages/wedding/WeddingPageSaylaKhairani';
import { WeddingProjectsPage } from './pages/WeddingProjectsPage';
import { InstitutionalSolutionsPage } from './pages/InstitutionalSolutionsPage';
import { CorePOSPage } from './pages/CorePOSPage';
import { PortfolioV2Page } from './pages/PortfolioV2Page';
import { RekomendasyiPage } from './pages/RekomendasyiPage';

/* Pengalihan yang membawa query & hash. <Navigate to="/x"> polos membuang
   `?to=NamaTamu`, padahal link undangan lama yang tersebar memuat nama tamu. */
const RedirectKeepQuery: React.FC<{ to: string }> = ({ to }) => {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
};

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

const App: React.FC = () => {
  return (
    <Router>
    <LanguageProvider>
      <ScrollToTop />
      <Routes>
        {/* Portfolio (halaman utama) — konsep zine */}
        <Route path="/" element={<PortfolioV2Page />} />
        {/* Versi English, berpasangan dengan "/" lewat hreflang. */}
        <Route path="/en" element={<PortfolioV2Page />} />

        {/* Alamat uji coba portofolio "Rancang → Bangun → Rawat" sebelum jadi
            halaman utama; dialihkan supaya tautan yang sempat dibagikan tetap jalan. */}
        <Route path="/v2" element={<RedirectKeepQuery to="/" />} />
        <Route path="/en/v2" element={<RedirectKeepQuery to="/en" />} />
        {/* Alias, supaya tautan lama ke /newport tidak mati */}
        <Route path="/newport" element={<RedirectKeepQuery to="/" />} />

        {/* Konsep lama "Control Room". Route dimatikan atas permintaan,
            komponennya sengaja tidak dihapus supaya bisa dinyalakan lagi. */}
        {/* <Route path="/control-room" element={<PortfolioPage />} /> */}

        {/* Undangan Pernikahan: /ajie-alya?to=NamaPengunjung */}
        <Route path="/ajie-alya" element={<WeddingPageAjie />} />

        {/* Undangan Pernikahan: /ilmi-zahro?to=NamaPengunjung (ayah mempelai wanita: Rahmatullah) */}
        {/* <Route path="/ilmi-zahra" element={<WeddingPageBahranFatimatul brideFather="Rohim" />} /> */}

        {/* Undangan Pernikahan: /anggi-rezza?to=NamaPengunjung */}
        <Route path="/anggi-rezza" element={<WeddingPageAnggi />} />

        {/* Undangan Pernikahan: /tito-wina?to=NamaPengunjung */}
        <Route path="/tito-wina" element={<WeddingPageTito />} />

        {/* Undangan Pernikahan (Smartphone Simulation): /dimas-laila?to=NamaPengunjung */}
        <Route path="/dimas-laila" element={<WeddingPageDimasLaila />} />

        {/* Undangan Pernikahan (Elegan & Personal): /arya-sekar?to=NamaPengunjung */}
        <Route path="/arya-sekar" element={<WeddingPageAryaSekar />} />

        {/* Undangan Pernikahan (Duo Content Creator): /reza-kirana?to=NamaPengunjung */}
        <Route path="/reza-kirana" element={<WeddingPageRezaKirana />} />

        {/* Undangan Pernikahan (Digital Heirloom): /bagas-nadira?to=NamaPengunjung */}
        <Route path="/bagas-nadira" element={<WeddingPageBagasNadira />} />

        {/* Undangan Pernikahan (Kidung Jawi - Jawa Dark & Moody): /wisnu-ratih?to=NamaPengunjung */}
        <Route path="/wisnu-ratih" element={<WeddingPageWisnuRatih />} />

        {/* Undangan Pernikahan (Negeri Awan - kamera perspektif): /saufi-afifah?to=NamaPengunjung */}
        <Route path="/saufi-afifah" element={<WeddingPageSaufiAfifah />} />
        {/* Slug lama sempat masuk sitemap sebelum data aslinya turun, jadi
            dialihkan, bukan dihapus. */}
        <Route path="/aruna-damar" element={<Navigate to="/saufi-afifah" replace />} />

        {/* Undangan Pernikahan (taman mawar): /amel-syarief?to=NamaPengunjung */}
        <Route path="/amel-syarief" element={<WeddingPageAmelSyarief />} />
        <Route path="/syarief-amel" element={<RedirectKeepQuery to="/amel-syarief" />} />
        {/* Alamat sebelumnya, sudah sempat dibagikan. */}
        <Route path="/fadila-syarief" element={<RedirectKeepQuery to="/amel-syarief" />} />
        <Route path="/syarief-fadila" element={<RedirectKeepQuery to="/amel-syarief" />} />
        {/* Halaman ini awalnya untuk Elfima & Harris; link lama dialihkan. */}
        <Route path="/elfima-harris" element={<RedirectKeepQuery to="/amel-syarief" />} />
        <Route path="/harris-elfima" element={<RedirectKeepQuery to="/amel-syarief" />} />
        {/* Undangan Pernikahan (biru & putih, konsep /anggi-rezza): /nayla-dawi?to=NamaPengunjung */}
        <Route path="/nayla-dawi" element={<WeddingPageNaylaDawi />} />
        <Route path="/dawi-nayla" element={<RedirectKeepQuery to="/nayla-dawi" />} />
        {/* Undangan Pernikahan (konsep "Terhubung"): /sayla-khairani?to=NamaPengunjung */}
        <Route path="/sayla-khairani" element={<WeddingPageSaylaKhairani />} />
        <Route path="/khairani-sayla" element={<RedirectKeepQuery to="/sayla-khairani" />} />

        {/* Showcase proyek undangan pernikahan */}
        <Route path="/project-wedding" element={<WeddingProjectsPage />} />

        {/* Halaman solusi untuk klien institusional */}
        <Route path="/solusi-digital" element={<InstitutionalSolutionsPage />} />
        <Route path="/en/solusi-digital" element={<InstitutionalSolutionsPage />} />

        {/* Landing produk ArmeaPOS (Sistem Kasir Dinamis Multi-Sektor) */}
        <Route path="/armeapos" element={<CorePOSPage />} />
        {/* Nama lama produk (Core POS) — tautan lama tetap jalan */}
        <Route path="/corepos" element={<RedirectKeepQuery to="/armeapos" />} />

        {/* Portofolio kreator "Rekomendasyi" — dari desain Claude Design */}
        <Route path="/rekomendasyi" element={<RekomendasyiPage />} />

      </Routes>
    </LanguageProvider>
    </Router>
  );
};

export default App;