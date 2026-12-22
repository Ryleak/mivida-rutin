/**
 * Tahlil öncesi hazırlık. Kişisel veri içermez.
 * Metinler makalelerden kopyalanmadı; bulgular kendi cümlelerimizle özetlendi.
 */

export interface BilgiBolumu {
  baslik: string;
  /** Yapılacaklar ya da açıklamalar; her biri tek fikir. */
  maddeler: readonly string[];
}

export interface BilgiKonusu {
  id: string;
  ad: string;
  ozet: string;
  bolumler: readonly BilgiBolumu[];
}

export const BILGI_KONULARI: readonly BilgiKonusu[] = [
  {
    id: 'tahlil-hazirlik',
    ad: 'Tahlil öncesi ve spor',
    ozet: 'Spor yapanın tahlili neden yanıltıcı çıkabilir',
    bolumler: [
      {
        baslik: 'Tahlilden önce',
        maddeler: [
          '8–12 saat aç ol; su içebilirsin.',
          'Tahlilden önceki 48–72 saat ağır ya da alışılmamış idman yapma.',
          'Hormon tahlillerini (testosteron, kortizol) sabah 7–10 arası, iyi uyumuş olarak ver.',
          'Önceki gün bol su iç; az su içmek hemoglobin, hematokrit, total protein ve ürede yalancı yükseklik yapar.',
          'Kullandığın bütün ilaç ve takviyeleri hekimine ve laboratuvara söyle.',
        ],
      },
      {
        baslik: 'Spor yapanlarda sık yanılgılar',
        maddeler: [
          'AST, ALT ve CK ağır idmandan sonra kastan yükselir; karaciğer sorunu sanılabilir. GGT kastan etkilenmez, ayırmaya yarar.',
          'Kreatinin, kas kütlesi fazla olanlarda ve kreatin kullananlarda böbrek sağlamken de yüksek çıkabilir; şüphede sistatin C istenir.',
          'Ferritin iltihapta ve yoğun idmandan sonra yalancı yüksek çıkabilir.',
          'Uzun ve sert kalori açığı serbest T3’ü ve testosteronu düşürebilir.',
        ],
      },
      {
        baslik: 'Yılda bir baktırılması önerilenler',
        maddeler: [
          'Hemogram, açlık şekeri ve HbA1c, lipid profili, ALT/AST, kreatinin, TSH, B12, D vitamini, ferritin, CRP.',
          'Ağır antrenman yapıyorsan ayrıca: GGT, CK, testosteron ve SHBG, sistatin C (kreatin kullanıyorsan).',
          'Tahliller ekranı son bir yılda bakılmamış olanları gösterir.',
        ],
      },
      {
        baslik: 'Besin intolerans testleri',
        maddeler: [
          'Kandaki IgG’ye bakan "440 besin" türü testler çoğunlukla o besinle karşılaşmış olmayı gösterir; alerji dernekleri bu testleri intolerans teşhisi için önermez.',
          'Sonuca göre geniş besin grubu kesmeden önce hekime danış; şikâyetin varsa yemek günlüğü tutup tek tek dene.',
          'Süt şikâyetinde çoğu zaman sorun laktozdur; hidrojen nefes testiyle anlaşılır.',
        ],
      },
    ],
  },
];

export const bilgiKonusu = (id: string) => BILGI_KONULARI.find((k) => k.id === id);
