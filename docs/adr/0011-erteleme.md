# ADR-0011: Ertelenen gün saklanır

- Durum: Kabul edildi · 2026-12-22
- İlgili değişmezler: CLAUDE.md §3 madde 5

## Bağlam
Sonraki tarih saklanmaz, son yapılan günden hesaplanır. Bugün yapılamayan iş bu yüzden her gün daha çok gecikmiş görünür. Tek çıkış, yapılmamış işi yapıldı diye işaretlemekti; bu da geçmişi bozar.

## Karar
Rutinde isteğe bağlı `ertele` alanı durur: kullanıcının elle seçtiği gün. Sıradaki tarih, hesaplanan gün ile ertelenen günden geç olanıdır. Rutin yapılınca alan silinir. Hesaplanan tarih yine hiçbir yerde saklanmaz.

## Sonuçlar
- Geçmişte yalnız gerçekten yapılan günler kalır.
- Ertelenen gün de geçerse gecikme o günden sayılır.
- Eski sürüm alanı tanımaz ama silmez; erteleme orada görünmez.

## Reddedilen seçenekler
- Son yapılan günü ileri almak: geçmiş yanlış olur.
- Erteleme sayısı tutmak: hangi günden sayıldığı ayrıca saklanmak zorundadır.
