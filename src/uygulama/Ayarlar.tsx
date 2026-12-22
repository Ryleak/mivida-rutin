import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { bosDurum, disaAktar, iceAktar } from '../lib/depo';
import { gistAyariOku } from '../lib/gist';
import { UYGULAMA } from '../lib/kimlik';
import { gunFarki } from '../lib/tarih';
import { safariSekmesi, sonYedek, yedekAlindi } from '../lib/yedekHatirlat';
import type { EkranOzellik } from './ortak';
import { indir } from './indir';
import { Ok } from './Kart';
import { useOnay } from './Onay';
import { ayarKaydet, bulut } from './otoKayit';
import Secim from './Secim';

type Tema = 'oto' | 'acik' | 'koyu';
const TEMA_ANAHTARI = `${UYGULAMA.id}:tema`;

function temaOku(): Tema {
  const t = localStorage.getItem(TEMA_ANAHTARI);
  return t === 'acik' || t === 'koyu' ? t : 'oto';
}

function yedekZamani(son: string | null, bugun: string): string {
  if (son === null) return 'Henüz yedek alınmadı';
  const gun = gunFarki(son, bugun);
  return `Son yedek: ${gun <= 0 ? 'bugün' : gun === 1 ? 'dün' : `${gun} gün önce`}`;
}

/** Telefonda paylaşım penceresi ("Dosyalara Kaydet"), bilgisayarda indirme. */
async function yedekVer(icerik: string, ad: string) {
  const dosya = new File([icerik], ad, { type: 'application/json' });
  if (
    matchMedia('(pointer: coarse)').matches &&
    'canShare' in navigator &&
    navigator.canShare({ files: [dosya] })
  ) {
    try {
      await navigator.share({ files: [dosya] });
      return true;
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return false;
    }
  }
  indir(icerik, ad, 'application/json');
  return true;
}

/** Tema, yedek ve silme; uygulamaya özel bölümler araya girer. Bulutun kendi sayfası vardır (#bulut). */
export default function Ayarlar({
  ust,
  silinecekler,
  silince,
  children,
  ...p
}: EkranOzellik & {
  /** En üstteki bölümler. */
  ust?: ComponentChildren;
  /** Silme sorusunda sayılanlar: "Programın, kayıtların". */
  silinecekler: string;
  /** Bütün veriler silinirken durum dışındaki kayıtları da temizler. */
  silince?: () => void;
  children?: ComponentChildren;
}) {
  const { durum, bugun, degistir } = p;
  const bagli = gistAyariOku(localStorage) !== null;
  const [sor, onay] = useOnay();
  const [tema, setTema] = useState(temaOku);
  const [mesaj, setMesaj] = useState<{ metin: string; hata: boolean } | null>(null);

  function temaSec(yeni: Tema) {
    if (yeni === 'oto') localStorage.removeItem(TEMA_ANAHTARI);
    else localStorage.setItem(TEMA_ANAHTARI, yeni);
    // Renkleri tema.js uygular; açılışta da aynı kural işler.
    window.dispatchEvent(new Event('tema'));
    setTema(yeni);
  }

  async function yedektenAl(girdi: HTMLInputElement) {
    const dosya = girdi.files?.[0];
    if (!dosya) return;
    try {
      const yeni = iceAktar(await dosya.text());
      if (
        await sor(
          'Yedekten yüklensin mi?',
          'Bu cihazdaki veriler yedektekiyle değiştirilecek.',
          'Yükle',
        )
      ) {
        if (degistir(yeni)) setMesaj({ metin: 'Yedek geri yüklendi.', hata: false });
      }
    } catch (e) {
      setMesaj({ metin: e instanceof Error ? e.message : 'Dosya okunamadı.', hata: true });
    }
    girdi.value = '';
  }

  async function hepsiniSil() {
    const tamam = await sor(
      'Bütün veriler silinsin mi?',
      `${silinecekler} bu cihazdan silinir. Saklamak istersen önce yedek al.${
        bagli ? ' Buluttaki kayıt kalır, bağlantısı kesilir.' : ''
      }`,
      'Sil',
    );
    if (!tamam) return;
    // Boş veri buluttaki kaydın üzerine yazılmasın; süren kayıt bitmeden bağlantı kesilmez.
    if (bagli) {
      await bulut.simdiGonder();
      ayarKaydet(null);
      bulut.sifirla();
    }
    silince?.();
    if (degistir(bosDurum(), 'Bütün veriler silindi.')) location.hash = '';
  }

  return (
    <>
      {onay}
      {ust}
      <section class="modul-grup">
        <h2 class="modul-grup-baslik">Görünüm</h2>
        <div class="modul-kartlar">
          <div class="ayar">
            <b>Tema</b>
            <Secim
              ad="Tema"
              secenekler={[
                ['oto', 'Cihaza göre'],
                ['acik', 'Açık'],
                ['koyu', 'Koyu'],
              ]}
              deger={tema}
              sec={temaSec}
            />
          </div>
        </div>
      </section>
      {children}
      <section class="modul-grup">
        <h2 class="modul-grup-baslik">Verilerin</h2>
        {mesaj && (
          <p role="status" class={mesaj.hata ? 'kotu' : ''}>
            {mesaj.metin}
          </p>
        )}
        <div class="modul-kartlar">
          <a class="modul-satir" href="#bulut">
            <span>
              <b>Buluta otomatik kayıt</b>
              <small>{bagli ? 'Açık' : 'Kapalı, veriler yalnız bu cihazda'}</small>
            </span>
            <Ok />
          </a>
          <button
            type="button"
            class="modul-satir"
            onClick={() =>
              void yedekVer(disaAktar(durum), `${UYGULAMA.id}-yedek-${bugun}.json`).then((t) => {
                if (!t) return;
                yedekAlindi(bugun);
                setMesaj({ metin: 'Yedek hazırlandı.', hata: false });
              })
            }
          >
            <span>
              <b>Yedek al</b>
              <small>{yedekZamani(sonYedek(), bugun)}</small>
            </span>
          </button>
          <label class="modul-satir">
            <span>
              <b>Yedekten yükle</b>
              <small>Eski Mivida’dan alınan yedek de olur</small>
            </span>
            <input
              class="gizli"
              type="file"
              accept="application/json"
              onChange={(e) => void yedektenAl(e.currentTarget)}
            />
          </label>
          <button type="button" class="modul-satir kotu" onClick={() => void hepsiniSil()}>
            <span>
              <b>Bütün verileri sil</b>
            </span>
          </button>
        </div>
        {safariSekmesi() && (
          <p class="soluk">
            iPhone’da Safari, uzun süre girmezsen verini silebilir. Önlemek için yedek al, Safari’de
            Paylaş’a dokunup “Ana Ekrana Ekle”yi seç. Ana ekrandaki uygulama boş açılır; orada
            “Yedekten yükle” ile verini geri getir.
          </p>
        )}
      </section>
    </>
  );
}
