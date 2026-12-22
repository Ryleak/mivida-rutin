// Sayfa çizilmeden çalışır; yanlış temayla açılıp titremesin.
(() => {
  const koyuMu = matchMedia('(prefers-color-scheme: dark)');
  const uygula = () => {
    let tema = null;
    try {
      tema = localStorage.getItem('mivida-rutin:tema');
    } catch {
      // Depolama kapalıysa cihazın teması kullanılır.
    }
    if (tema !== 'acik' && tema !== 'koyu') tema = koyuMu.matches ? 'koyu' : 'acik';
    document.documentElement.dataset.tema = tema;
    // Telefonun üst çubuğu sayfa zeminiyle aynı renkte olsun (tema.css --bg).
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', tema === 'koyu' ? '#0b1424' : '#fbf7f0');
  };
  uygula();
  // Cihazın teması gün içinde değişebilir; Ayarlar'daki seçim de buradan uygulanır.
  koyuMu.addEventListener('change', uygula);
  addEventListener('tema', uygula);
})();
