# ADR-0012: Rutin'in kendi ikonu ve rengi

- Durum: Kabul edildi · 2026-12-22
- Yerine geçtiği: ADR-0009'un logo maddesi (yalnız Mivida Rutin için)

## Bağlam
Üç uygulamanın ikonu aynı M harfiydi, yalnız zemini farklıydı. Ekranlar ise üçünde de kırmızıydı. Rutin'in mavi ikonuna dokununca kırmızı bir uygulama açılıyordu; kırmızı ayrıca "gecikti" demekti.

## Karar
- Ad Mivida Rutin kalır.
- İkon: mavi zeminde gün halkası, ortasında ailenin M'si, halkanın açıklığında sarı nokta. Kaynağı `public/ikon.svg`; PNG'ler ondan üretilir.
- Bütün renkler ikondan gelir: vurgu mavi (`--ana`), açık zemin krem, koyu zemin lacivert, küçük işaretler sarı (`--nokta`). Kırmızı yalnız geciken iş, aralık dışı sonuç, hata ve silme içindir (`--gecikti`, `--kotu`).

## Sonuçlar
- Üç uygulama telefonda ikonundan ayırt edilir.
- `tema.css` artık kardeş uygulamalarla aynı değildir; oradan kopyalarken renkler korunur.

## Reddedilen seçenekler
- Halka içinde tik: sıradan yapılacaklar uygulamalarına benziyor; sahibi M'li halkayı seçti.
- Yalnız ekranı maviye çevirmek: üç ikon yine birbirine karışırdı.
