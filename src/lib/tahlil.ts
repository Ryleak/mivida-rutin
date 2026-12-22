import { z } from 'zod';
import type { Durum } from './depo';

/**
 * Tahlil kataloğu ve değerlendirmesi. Katalog genel içeriktir; kullanıcının sonuçları
 * yalnız cihazda (durum.tahliller) durur. Aralıklar yetişkinler için yaygın değerlerdir;
 * laboratuvarın kendi aralığı girilirse o geçerlidir.
 */

export type TahlilGrubu =
  | 'kan'
  | 'seker'
  | 'lipid'
  | 'karaciger'
  | 'bobrek'
  | 'vitamin'
  | 'demir'
  | 'tiroid'
  | 'mineral'
  | 'iltihap'
  | 'hormon'
  | 'kas';

export const TAHLIL_GRUPLARI: Readonly<Record<TahlilGrubu, string>> = {
  kan: 'Kan sayımı',
  seker: 'Şeker',
  lipid: 'Kolesterol ve yağlar',
  karaciger: 'Karaciğer ve protein',
  bobrek: 'Böbrek',
  vitamin: 'Vitaminler',
  demir: 'Demir',
  tiroid: 'Tiroid',
  mineral: 'Mineraller',
  iltihap: 'İltihap',
  hormon: 'Hormonlar',
  kas: 'Kas',
};

interface Aralik {
  /** Yoksa alt sınır aranmaz. */
  alt?: number;
  /** Yoksa üst sınır aranmaz. */
  ust?: number;
}

export interface TahlilTanimi {
  id: string;
  ad: string;
  grup: TahlilGrubu;
  birim: string;
  /** Herkes için yaygın aralık; cinsiyete göre ayrılıyorsa erkek/kadin kullanılır. */
  ref?: Aralik;
  erkek?: Aralik;
  kadin?: Aralik;
  /** Neden bakılır; sade Türkçe. */
  neden: string;
  /** Spor yapanların ayrıca bilmesi gereken. */
  sporNotu?: string;
  /** Yılda bir bakılması önerilen temel tahlil. */
  temel?: boolean;
  /** Spor yapanlar için öne çıkan. */
  spor?: boolean;
  /** Girilmez; aynı günün diğer sonuçlarından hesaplanır. */
  hesap?: true;
}

export const TAHLILLER: readonly TahlilTanimi[] = [
  // Kan sayımı
  {
    id: 'hgb',
    ad: 'Hemoglobin',
    grup: 'kan',
    birim: 'g/dL',
    erkek: { alt: 13.5, ust: 17.5 },
    kadin: { alt: 12, ust: 15.5 },
    neden: 'Kanın oksijen taşıma gücü. Düşükse kansızlık, halsizlik ve çabuk yorulma olur.',
    sporNotu: 'Susuz kalınca yalancı yüksek çıkabilir.',
    temel: true,
    spor: true,
  },
  {
    id: 'hct',
    ad: 'Hematokrit',
    grup: 'kan',
    birim: '%',
    erkek: { alt: 40, ust: 52 },
    kadin: { alt: 36, ust: 46 },
    neden: 'Kanın ne kadarının alyuvar olduğu. Hemoglobinle birlikte okunur.',
    sporNotu: 'Az su içince yükselir.',
    temel: true,
  },
  {
    id: 'rbc',
    ad: 'Alyuvar (RBC)',
    grup: 'kan',
    birim: '10¹²/L',
    erkek: { alt: 4.5, ust: 5.9 },
    kadin: { alt: 4, ust: 5.2 },
    neden: 'Alyuvar sayısı.',
  },
  {
    id: 'mcv',
    ad: 'MCV',
    grup: 'kan',
    birim: 'fL',
    ref: { alt: 80, ust: 100 },
    neden: 'Alyuvarın büyüklüğü. Küçükse demir, büyükse B12 ya da folat eksikliğini düşündürür.',
  },
  {
    id: 'wbc',
    ad: 'Lökosit (WBC)',
    grup: 'kan',
    birim: '10⁹/L',
    ref: { alt: 4, ust: 10 },
    neden: 'Akyuvar sayısı; enfeksiyon ve bağışıklıkla ilgilidir.',
    temel: true,
  },
  {
    id: 'plt',
    ad: 'Trombosit (PLT)',
    grup: 'kan',
    birim: '10⁹/L',
    ref: { alt: 150, ust: 400 },
    neden: 'Pıhtılaşmayı sağlayan hücreler.',
    temel: true,
  },
  // Şeker
  {
    id: 'glukoz',
    ad: 'Açlık şekeri',
    grup: 'seker',
    birim: 'mg/dL',
    ref: { alt: 70, ust: 99 },
    neden: '8–12 saat açlıktan sonra kandaki şeker. 100–125 arası "gizli şeker" sınırıdır.',
    temel: true,
  },
  {
    id: 'hba1c',
    ad: 'HbA1c',
    grup: 'seker',
    birim: '%',
    ref: { alt: 4, ust: 5.6 },
    neden: 'Son 2–3 ayın ortalama kan şekeri. 5,7–6,4 arası diyabet öncesi sayılır.',
    temel: true,
  },
  {
    id: 'insulin',
    ad: 'Açlık insülini',
    grup: 'seker',
    birim: 'µIU/mL',
    ref: { alt: 2, ust: 25 },
    neden: 'Açlık şekeriyle birlikte insülin direncini gösterir.',
    spor: true,
  },
  {
    id: 'homa',
    ad: 'HOMA-IR',
    grup: 'seker',
    birim: '',
    ref: { ust: 2.5 },
    neden: 'İnsülin direnci göstergesi: açlık şekeri × insülin ÷ 405.',
    hesap: true,
  },
  // Lipid
  {
    id: 'kolesterol',
    ad: 'Total kolesterol',
    grup: 'lipid',
    birim: 'mg/dL',
    ref: { ust: 200 },
    neden: 'Kandaki toplam kolesterol; LDL ve HDL ile birlikte okunur.',
    temel: true,
  },
  {
    id: 'ldl',
    ad: 'LDL kolesterol',
    grup: 'lipid',
    birim: 'mg/dL',
    ref: { ust: 130 },
    neden:
      'Damar sertliği riskiyle en çok ilişkili kolesterol. Hedef kişinin riskine göre değişir.',
    temel: true,
  },
  {
    id: 'hdl',
    ad: 'HDL kolesterol',
    grup: 'lipid',
    birim: 'mg/dL',
    erkek: { alt: 40 },
    kadin: { alt: 50 },
    neden: 'Koruyucu kolesterol; düşük olması risktir. Düzenli egzersiz yükseltir.',
    temel: true,
  },
  {
    id: 'trigliserid',
    ad: 'Trigliserid',
    grup: 'lipid',
    birim: 'mg/dL',
    ref: { ust: 150 },
    neden: 'Kandaki yağ. Şeker, alkol ve fazla kaloriyle yükselir; açken alınmalı.',
    temel: true,
  },
  {
    id: 'nonhdl',
    ad: 'HDL dışı kolesterol',
    grup: 'lipid',
    birim: 'mg/dL',
    ref: { ust: 160 },
    neden: 'Total kolesterol − HDL. Açlık şartı olmadan da güvenilir bir risk göstergesi.',
    hesap: true,
  },
  // Karaciğer ve protein
  {
    id: 'alt',
    ad: 'ALT',
    grup: 'karaciger',
    birim: 'U/L',
    ref: { ust: 40 },
    neden: 'Karaciğer hücresi hasarının ana göstergesi.',
    sporNotu: 'Ağır idmandan sonra kas da saldığı için 2–3 gün yüksek çıkabilir.',
    temel: true,
    spor: true,
  },
  {
    id: 'ast',
    ad: 'AST',
    grup: 'karaciger',
    birim: 'U/L',
    ref: { ust: 40 },
    neden: 'Karaciğer ve kasta bulunan enzim.',
    sporNotu: 'Ağır idmandan sonra kastan yükselir; CK ile birlikte okunur.',
    temel: true,
    spor: true,
  },
  {
    id: 'ggt',
    ad: 'GGT',
    grup: 'karaciger',
    birim: 'U/L',
    erkek: { ust: 60 },
    kadin: { ust: 40 },
    neden:
      'Kastan etkilenmez; ALT/AST yüksekliğinin karaciğerden mi kastan mı geldiğini ayırmaya yarar.',
    spor: true,
  },
  {
    id: 'bilirubin',
    ad: 'Total bilirubin',
    grup: 'karaciger',
    birim: 'mg/dL',
    ref: { alt: 0.2, ust: 1.2 },
    neden: 'Karaciğer ve safra yolları; tek başına hafif yüksekliği çoğu zaman zararsızdır.',
  },
  {
    id: 'albumin',
    ad: 'Albumin',
    grup: 'karaciger',
    birim: 'g/dL',
    ref: { alt: 3.5, ust: 5.2 },
    neden: 'Karaciğerin yaptığı ana protein; beslenme ve sıvı durumunu gösterir.',
  },
  {
    id: 'totalProtein',
    ad: 'Total protein',
    grup: 'karaciger',
    birim: 'g/dL',
    ref: { alt: 6, ust: 8.3 },
    neden: 'Albumin ve globulinlerin toplamı. Susuz kalınca yükselir.',
  },
  {
    id: 'globulin',
    ad: 'Globulin',
    grup: 'karaciger',
    birim: 'g/dL',
    ref: { alt: 2, ust: 3.5 },
    neden: 'Total protein − albumin. Bağışıklık proteinlerini kabaca gösterir.',
    hesap: true,
  },
  // Böbrek
  {
    id: 'kreatinin',
    ad: 'Kreatinin',
    grup: 'bobrek',
    birim: 'mg/dL',
    erkek: { alt: 0.7, ust: 1.3 },
    kadin: { alt: 0.5, ust: 1.1 },
    neden: 'Böbreğin süzme gücünü gösterir.',
    sporNotu:
      'Kas kütlesi fazla olanlarda ve kreatin kullananlarda böbrek sağlamken de yükselebilir.',
    temel: true,
    spor: true,
  },
  {
    id: 'egfr',
    ad: 'eGFR',
    grup: 'bobrek',
    birim: 'mL/dk/1,73m²',
    ref: { alt: 90 },
    neden: 'Kreatininden hesaplanan süzme hızı. 60–89 arası hafif düşüklüktür.',
    sporNotu: 'Kreatinden etkilenir; şüphede sistatin C istenir.',
  },
  {
    id: 'sistatinC',
    ad: 'Sistatin C',
    grup: 'bobrek',
    birim: 'mg/L',
    ref: { alt: 0.55, ust: 1.05 },
    neden: 'Kas kütlesinden ve kreatinden etkilenmeyen böbrek göstergesi.',
    spor: true,
  },
  {
    id: 'ure',
    ad: 'Üre',
    grup: 'bobrek',
    birim: 'mg/dL',
    ref: { alt: 15, ust: 45 },
    neden: 'Proteinin yıkım ürünü; yüksek proteinli beslenme ve az su içme ile yükselir.',
  },
  {
    id: 'urikAsit',
    ad: 'Ürik asit',
    grup: 'bobrek',
    birim: 'mg/dL',
    erkek: { alt: 3.5, ust: 7.2 },
    kadin: { alt: 2.6, ust: 6 },
    neden: 'Yüksekliği gut ve böbrek taşıyla ilişkilidir.',
  },
  {
    id: 'idrarYogunluk',
    ad: 'İdrar yoğunluğu',
    grup: 'bobrek',
    birim: '',
    ref: { alt: 1.005, ust: 1.03 },
    neden: 'Ne kadar su içtiğini gösterir; 1,025 üstü az su içildiğini düşündürür.',
  },
  // Vitaminler
  {
    id: 'b12',
    ad: 'B12 vitamini',
    grup: 'vitamin',
    birim: 'ng/L',
    ref: { alt: 200, ust: 900 },
    neden:
      'Sinir sistemi ve kan yapımı için gerekli. 200–300 arası sınırdadır; halsizlik, uyuşma ve unutkanlık yapabilir. Hayvansal gıdası az olanlarda ve mide ilacı kullananlarda düşer.',
    temel: true,
  },
  {
    id: 'folat',
    ad: 'Folat',
    grup: 'vitamin',
    birim: 'µg/L',
    ref: { alt: 3, ust: 17 },
    neden: 'B12 ile birlikte kan yapımında görev alır; yeşil yapraklı sebzelerde bulunur.',
  },
  {
    id: 'dVitamini',
    ad: '25-OH D vitamini',
    grup: 'vitamin',
    birim: 'ng/mL',
    ref: { alt: 30, ust: 100 },
    neden:
      'Kemik, kas ve bağışıklık için gerekli. 20 altı eksiklik, 20–30 arası yetersizlik sayılır.',
    sporNotu: 'Eksiklik kas gücünü ve toparlanmayı olumsuz etkileyebilir.',
    temel: true,
    spor: true,
  },
  // Demir
  {
    id: 'demir',
    ad: 'Demir',
    grup: 'demir',
    birim: 'µg/dL',
    ref: { alt: 50, ust: 175 },
    neden: 'Kandaki demir; gün içinde ve yemekle çok değişir, tek başına okunmaz.',
    spor: true,
  },
  {
    id: 'ferritin',
    ad: 'Ferritin',
    grup: 'demir',
    birim: 'ng/mL',
    erkek: { alt: 30, ust: 400 },
    kadin: { alt: 15, ust: 150 },
    neden: 'Demir deposu. Düşükse kansızlık başlamadan halsizlik ve dayanıklılık kaybı olabilir.',
    sporNotu: 'İltihapta ve yoğun idmandan sonra yalancı yüksek çıkabilir.',
    temel: true,
    spor: true,
  },
  {
    id: 'uibc',
    ad: 'UIBC',
    grup: 'demir',
    birim: 'µg/dL',
    ref: { alt: 110, ust: 370 },
    neden: 'Kanın daha ne kadar demir taşıyabileceği; doygunluğu hesaplamak için gerekir.',
  },
  {
    id: 'tibc',
    ad: 'TDBK (TIBC)',
    grup: 'demir',
    birim: 'µg/dL',
    ref: { alt: 250, ust: 450 },
    neden: 'Toplam demir bağlama kapasitesi.',
  },
  {
    id: 'doygunluk',
    ad: 'Transferrin doygunluğu',
    grup: 'demir',
    birim: '%',
    ref: { alt: 20, ust: 45 },
    neden:
      'Demir ÷ (demir + UIBC). Düşükse eksiklik, aç karnına tekrar tekrar 45 üstündeyse demir birikimi araştırılır.',
    hesap: true,
  },
  // Tiroid
  {
    id: 'tsh',
    ad: 'TSH',
    grup: 'tiroid',
    birim: 'mIU/L',
    ref: { alt: 0.4, ust: 4 },
    neden: 'Tiroidin ilk taraması. Metabolizma hızı, kilo, enerji ve ısı hassasiyetiyle ilgilidir.',
    temel: true,
  },
  {
    id: 'st4',
    ad: 'Serbest T4',
    grup: 'tiroid',
    birim: 'ng/dL',
    ref: { alt: 0.7, ust: 1.8 },
    neden: 'Tiroid hormonu; TSH ile birlikte okunur.',
  },
  {
    id: 'st3',
    ad: 'Serbest T3',
    grup: 'tiroid',
    birim: 'pg/mL',
    ref: { alt: 2.3, ust: 4.2 },
    neden: 'Etkin tiroid hormonu. Uzun ve sert kalori açığında düşebilir.',
    spor: true,
  },
  // Mineraller
  {
    id: 'sodyum',
    ad: 'Sodyum',
    grup: 'mineral',
    birim: 'mmol/L',
    ref: { alt: 136, ust: 145 },
    neden: 'Vücuttaki su dengesi.',
  },
  {
    id: 'potasyum',
    ad: 'Potasyum',
    grup: 'mineral',
    birim: 'mmol/L',
    ref: { alt: 3.5, ust: 5.1 },
    neden: 'Kas ve kalp ritmi için gerekli.',
  },
  {
    id: 'kalsiyum',
    ad: 'Kalsiyum',
    grup: 'mineral',
    birim: 'mg/dL',
    ref: { alt: 8.6, ust: 10.3 },
    neden: 'Kemik, kas kasılması. D vitamini takviyesi alanlarda ara ara bakılır.',
  },
  {
    id: 'magnezyum',
    ad: 'Magnezyum',
    grup: 'mineral',
    birim: 'mg/dL',
    ref: { alt: 1.7, ust: 2.4 },
    neden: 'Kas ve sinir işlevi. Kandaki değer vücut deposunu tam göstermez.',
    spor: true,
  },
  {
    id: 'cinko',
    ad: 'Çinko',
    grup: 'mineral',
    birim: 'µg/dL',
    ref: { alt: 70, ust: 120 },
    neden: 'Bağışıklık, yara iyileşmesi ve hormon yapımı.',
  },
  {
    id: 'fosfor',
    ad: 'Fosfor',
    grup: 'mineral',
    birim: 'mg/dL',
    ref: { alt: 2.5, ust: 4.5 },
    neden: 'Kemik ve enerji metabolizması.',
  },
  // İltihap
  {
    id: 'crp',
    ad: 'CRP',
    grup: 'iltihap',
    birim: 'mg/L',
    ref: { ust: 5 },
    neden: 'Vücutta iltihap ya da enfeksiyon olup olmadığını gösterir.',
    sporNotu: 'Çok ağır idmandan sonraki gün hafif yükselebilir.',
    temel: true,
  },
  {
    id: 'sedim',
    ad: 'Sedimantasyon',
    grup: 'iltihap',
    birim: 'mm/sa',
    erkek: { ust: 15 },
    kadin: { ust: 20 },
    neden: 'Yavaş değişen iltihap göstergesi.',
  },
  {
    id: 'aso',
    ad: 'ASO',
    grup: 'iltihap',
    birim: 'IU/mL',
    ref: { ust: 200 },
    neden:
      'Yakın zamanda streptokok (çoğunlukla boğaz) enfeksiyonu geçirilip geçirilmediğini gösterir.',
  },
  {
    id: 'rf',
    ad: 'Romatoid faktör',
    grup: 'iltihap',
    birim: 'IU/mL',
    ref: { ust: 14 },
    neden: 'Bazı romatizmal hastalıklarda yükselir.',
  },
  // Hormonlar
  {
    id: 'totalT',
    ad: 'Total testosteron',
    grup: 'hormon',
    birim: 'ng/mL',
    erkek: { alt: 2.5, ust: 8.4 },
    kadin: { alt: 0.1, ust: 0.5 },
    neden: 'Kas yapımı, enerji ve cinsel istekle ilgili hormon.',
    sporNotu:
      'Sabah 7–10 arası, aç ve iyi uyumuş olarak verilmeli. Uykusuzluk, sert kalori açığı ve çok düşük yağlı beslenme düşürür.',
    spor: true,
  },
  {
    id: 'serbestT',
    ad: 'Serbest testosteron',
    grup: 'hormon',
    birim: 'pg/mL',
    neden:
      'Bağlanmamış, etkin testosteron. Ölçüm yöntemine göre aralık çok değiştiği için laboratuvarın aralığını gir.',
    spor: true,
  },
  {
    id: 'shbg',
    ad: 'SHBG',
    grup: 'hormon',
    birim: 'nmol/L',
    erkek: { alt: 18, ust: 54 },
    kadin: { alt: 18, ust: 144 },
    neden: 'Testosteronu bağlayan protein; serbest testosteronu yorumlamak için gerekir.',
    spor: true,
  },
  {
    id: 'lh',
    ad: 'LH',
    grup: 'hormon',
    birim: 'mIU/mL',
    erkek: { alt: 1.7, ust: 8.6 },
    neden: 'Testosteron yapımını başlatan beyin hormonu.',
    spor: true,
  },
  {
    id: 'fsh',
    ad: 'FSH',
    grup: 'hormon',
    birim: 'mIU/mL',
    erkek: { alt: 1.5, ust: 12.4 },
    neden: 'Üreme hormonu; LH ile birlikte okunur.',
  },
  {
    id: 'prolaktin',
    ad: 'Prolaktin',
    grup: 'hormon',
    birim: 'ng/mL',
    erkek: { alt: 4, ust: 15.2 },
    kadin: { alt: 4.8, ust: 23.3 },
    neden: 'Yüksekse testosteronu baskılayabilir. Stres ve uykusuzluk yükseltir.',
    spor: true,
  },
  {
    id: 'estradiol',
    ad: 'Östradiol (E2)',
    grup: 'hormon',
    birim: 'pg/mL',
    erkek: { alt: 11, ust: 44 },
    neden: 'Erkekte de kemik ve cinsel sağlık için gerekli; hem düşüğü hem yükseği sorundur.',
  },
  {
    id: 'kortizol',
    ad: 'Sabah kortizolü',
    grup: 'hormon',
    birim: 'µg/dL',
    ref: { alt: 6, ust: 23 },
    neden: 'Stres hormonu; sabah 8 civarında alınmalı.',
  },
  // Kas
  {
    id: 'ck',
    ad: 'CK (kreatin kinaz)',
    grup: 'kas',
    birim: 'U/L',
    erkek: { alt: 39, ust: 308 },
    kadin: { alt: 26, ust: 192 },
    neden: 'Kastan salınan enzim; kas hasarını gösterir.',
    sporNotu:
      'Ağır ya da alışılmamış idmandan sonra birkaç gün binlere çıkabilir. Tahlilden önce 48–72 saat ağır idman yapma.',
    spor: true,
  },
];

const TANIM_HARITA = new Map(TAHLILLER.map((t) => [t.id, t]));
export const tahlilTanimi = (id: string) => TANIM_HARITA.get(id);

export const cinsiyetSemasi = z.enum(['erkek', 'kadin']);
export type Cinsiyet = z.infer<typeof cinsiyetSemasi>;

/** Cinsiyete göre katalog aralığı. */
export function katalogAraligi(t: TahlilTanimi, cinsiyet?: Cinsiyet): Aralik | undefined {
  if (cinsiyet === 'kadin' && t.kadin) return t.kadin;
  if (cinsiyet === 'erkek' && t.erkek) return t.erkek;
  return t.ref ?? t.erkek ?? t.kadin;
}

export type TahlilDurumu = 'dusuk' | 'sinir-alt' | 'normal' | 'sinir-ust' | 'yuksek' | 'aralik-yok';

export const DURUM_ETIKETI: Readonly<Record<TahlilDurumu, string>> = {
  dusuk: 'Düşük',
  'sinir-alt': 'Alt sınırda',
  normal: 'Normal',
  'sinir-ust': 'Üst sınırda',
  yuksek: 'Yüksek',
  'aralik-yok': 'Aralık yok',
};

/** Aralığın kenarına bu oranda yakın olan değer "sınırda" sayılır. */
const SINIR_ORANI = 0.1;

export function degerlendir(deger: number, aralik: Aralik | undefined): TahlilDurumu {
  const { alt, ust } = aralik ?? {};
  if (alt === undefined && ust === undefined) return 'aralik-yok';
  if (alt !== undefined && deger < alt) return 'dusuk';
  if (ust !== undefined && deger > ust) return 'yuksek';
  // Tek sınırlıysa sınır payı sınırın kendisinden alınır.
  const pay =
    alt !== undefined && ust !== undefined
      ? (ust - alt) * SINIR_ORANI
      : (ust ?? alt ?? 0) * SINIR_ORANI;
  if (alt !== undefined && deger < alt + pay) return 'sinir-alt';
  if (ust !== undefined && deger > ust - pay) return 'sinir-ust';
  return 'normal';
}

// Kayıt şeması: tarih → tahlil kimliği → sonuç.
const tahlilSonucuSemasi = z.looseObject({
  deger: z.number(),
  /** Laboratuvarın aralığı; yoksa katalogdaki kullanılır. */
  alt: z.number().optional(),
  ust: z.number().optional(),
});
export type TahlilSonucu = z.infer<typeof tahlilSonucuSemasi>;
export const tahlillerSemasi = z.record(z.string(), z.record(z.string(), tahlilSonucuSemasi));

export const doktorSorusuSemasi = z.looseObject({
  id: z.string(),
  metin: z.string().min(1),
  cevap: z.string().optional(),
  tamam: z.boolean().optional(),
  eklendi: z.string(),
});
export type DoktorSorusu = z.infer<typeof doktorSorusuSemasi>;

export const cinsiyetOku = (d: Durum): Cinsiyet | undefined => d.cinsiyet;

const yuvarla = (n: number, basamak = 1) => Math.round(n * 10 ** basamak) / 10 ** basamak;

/** Aynı günün sonuçlarından hesaplananlar. */
export function hesapla(gun: Record<string, TahlilSonucu>): Record<string, number> {
  const v = (id: string) => gun[id]?.deger;
  const sonuc: Record<string, number> = {};
  const demir = v('demir');
  const uibc = v('uibc');
  const tibc = v('tibc');
  if (demir !== undefined && uibc !== undefined && demir + uibc > 0)
    sonuc.doygunluk = yuvarla((demir / (demir + uibc)) * 100, 0);
  else if (demir !== undefined && tibc !== undefined && tibc > 0)
    sonuc.doygunluk = yuvarla((demir / tibc) * 100, 0);
  const tp = v('totalProtein');
  const alb = v('albumin');
  if (tp !== undefined && alb !== undefined) sonuc.globulin = yuvarla(tp - alb);
  const gl = v('glukoz');
  const ins = v('insulin');
  if (gl !== undefined && ins !== undefined) sonuc.homa = yuvarla((gl * ins) / 405);
  const tk = v('kolesterol');
  const hdl = v('hdl');
  if (tk !== undefined && hdl !== undefined) sonuc.nonhdl = Math.round(tk - hdl);
  return sonuc;
}

export interface TahlilSatiri {
  tanim: TahlilTanimi;
  tarih: string;
  deger: number;
  aralik: Aralik | undefined;
  durum: TahlilDurumu;
  /** Laboratuvar aralığı girildi mi. */
  labAraligi: boolean;
}

/** Bir günün bütün sonuçları (hesaplananlar dahil), katalog sırasıyla. */
export function gunSatirlari(d: Durum, tarih: string): TahlilSatiri[] {
  const gun = d.tahliller?.[tarih] ?? {};
  const cins = cinsiyetOku(d);
  const hesap = hesapla(gun);
  return TAHLILLER.flatMap((t) => {
    const kayit = gun[t.id];
    const deger = kayit?.deger ?? hesap[t.id];
    if (deger === undefined) return [];
    const labAraligi = kayit !== undefined && (kayit.alt !== undefined || kayit.ust !== undefined);
    const aralik = labAraligi
      ? {
          ...(kayit.alt !== undefined && { alt: kayit.alt }),
          ...(kayit.ust !== undefined && { ust: kayit.ust }),
        }
      : katalogAraligi(t, cins);
    return [{ tanim: t, tarih, deger, aralik, durum: degerlendir(deger, aralik), labAraligi }];
  });
}

/** Yeniden eskiye tahlil tarihleri. */
export const tahlilTarihleri = (d: Durum): string[] =>
  Object.keys(d.tahliller ?? {})
    .filter((t) => Object.keys(d.tahliller?.[t] ?? {}).length > 0)
    .sort((a, b) => b.localeCompare(a));

/** Bir tahlilin eskiden yeniye geçmişi. */
export const tahlilSerisi = (d: Durum, id: string): TahlilSatiri[] =>
  tahlilTarihleri(d)
    .reverse()
    .flatMap((t) => gunSatirlari(d, t).filter((s) => s.tanim.id === id));

/** Her tahlilin en son sonucu. */
export function sonSonuclar(d: Durum): TahlilSatiri[] {
  const goruldu = new Set<string>();
  const sonuc: TahlilSatiri[] = [];
  for (const t of tahlilTarihleri(d))
    for (const s of gunSatirlari(d, t))
      if (!goruldu.has(s.tanim.id)) {
        goruldu.add(s.tanim.id);
        sonuc.push(s);
      }
  return sonuc;
}

const DIKKAT_SIRASI: Record<TahlilDurumu, number> = {
  yuksek: 0,
  dusuk: 0,
  'sinir-ust': 1,
  'sinir-alt': 1,
  'aralik-yok': 2,
  normal: 3,
};

/** En son sonucu aralık dışında ya da sınırda olanlar; önce aralık dışı. */
export const dikkatIsteyenler = (d: Durum): TahlilSatiri[] =>
  sonSonuclar(d)
    .filter((s) => DIKKAT_SIRASI[s.durum] <= 1)
    .sort((a, b) => DIKKAT_SIRASI[a.durum] - DIKKAT_SIRASI[b.durum]);

const birYilOnce = (bugun: string) => {
  const t = new Date(`${bugun}T00:00:00Z`);
  t.setUTCFullYear(t.getUTCFullYear() - 1);
  return t.toISOString().slice(0, 10);
};

/** Son bir yılda bakılmamış temel ve spor tahlilleri. */
export function bakilmamislar(d: Durum, bugun: string): TahlilTanimi[] {
  const sinir = birYilOnce(bugun);
  const bakilan = new Set(
    tahlilTarihleri(d)
      .filter((t) => t >= sinir)
      .flatMap((t) => gunSatirlari(d, t).map((s) => s.tanim.id)),
  );
  return TAHLILLER.filter((t) => (t.temel || t.spor) && !t.hesap && !bakilan.has(t.id));
}

export const sayiYaz = (n: number) => n.toLocaleString('tr', { maximumFractionDigits: 3 });

export const aralikYaz = (a: Aralik | undefined, birim: string) => {
  if (!a || (a.alt === undefined && a.ust === undefined)) return 'aralık yok';
  const b = birim ? ` ${birim}` : '';
  if (a.alt === undefined) return `en çok ${sayiYaz(a.ust ?? 0)}${b}`;
  if (a.ust === undefined) return `en az ${sayiYaz(a.alt)}${b}`;
  return `${sayiYaz(a.alt)}–${sayiYaz(a.ust)}${b}`;
};

/** Aralık dışı her son sonuç için doktora sorulabilecek soru. */
export function onerilenSorular(d: Durum): string[] {
  const varolan = new Set((d.doktorSorulari ?? []).map((s) => s.metin));
  return dikkatIsteyenler(d)
    .filter((s) => s.durum === 'yuksek' || s.durum === 'dusuk')
    .map((s) => {
      const yon = s.durum === 'yuksek' ? 'yüksek' : 'düşük';
      const tarih = s.tarih.split('-').reverse().join('.');
      return `${s.tanim.ad} ${tarih} tarihinde ${yon} çıktı (${sayiYaz(s.deger)} ${s.tanim.birim}, aralık ${aralikYaz(s.aralik, s.tanim.birim)}). Ne anlama geliyor, tekrar bakılmalı mı?`.replace(
        /\s+\)/g,
        ')',
      );
    })
    .filter((m) => !varolan.has(m));
}

// Yazma işlemleri: hepsi yeni durum döner.

/** Bir günün sonuçlarını verilenlerle değiştirir; boş kalan gün silinir. */
export function tahlilGunuYaz(d: Durum, tarih: string, gun: Record<string, TahlilSonucu>): Durum {
  // Hesaplananlar saklanmaz.
  const temiz = Object.fromEntries(Object.entries(gun).filter(([id]) => !tahlilTanimi(id)?.hesap));
  const digerleri = Object.entries(d.tahliller ?? {}).filter(([t]) => t !== tarih);
  const tahliller = Object.fromEntries(
    Object.keys(temiz).length === 0 ? digerleri : [...digerleri, [tarih, temiz]],
  );
  return { ...d, tahliller };
}

export const tahlilGunuSil = (d: Durum, tarih: string): Durum => tahlilGunuYaz(d, tarih, {});

const yeniId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

export const soruEkle = (d: Durum, metin: string, bugun: string): Durum => ({
  ...d,
  doktorSorulari: [
    ...(d.doktorSorulari ?? []),
    { id: yeniId(), metin: metin.trim(), eklendi: bugun },
  ],
});

export const soruDegistir = (d: Durum, id: string, yeni: Partial<DoktorSorusu>): Durum => ({
  ...d,
  doktorSorulari: (d.doktorSorulari ?? []).map((s) => (s.id === id ? { ...s, ...yeni, id } : s)),
});

export const soruSil = (d: Durum, id: string): Durum => ({
  ...d,
  doktorSorulari: (d.doktorSorulari ?? []).filter((s) => s.id !== id),
});
