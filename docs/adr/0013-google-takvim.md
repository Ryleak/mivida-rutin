# ADR-0013: Google Takvim aboneliği

- Durum: Kabul edildi · 2026-12-22
- İlgili değişmezler: CLAUDE.md §3 madde 2

## Bağlam
Takvime dosya olarak eklenen rutin bir kopyadır: değişince güncellenmez, silinince kalır. Uygulama kapalıyken telefona bildirim göndermek ise sunucu ister. Google Takvim bir adresteki takvime abone olabiliyor ve abone takvimde bildirim ayarlanabiliyor; 2026-12-22'de deneme takvimiyle aboneliğin kurulduğu ve bildirimin ayarlanabildiği görüldü.

## Karar
Kullanıcı isterse rutinlerin takvimi (`mivida-rutin.ics`) kendi GitHub hesabında, yedekten ayrı bir gizli Gist'te durur. Google Takvim bu Gist'in değişmeyen adresine abone olur. Dosyaya yalnız rutinlerin adı, sıklığı ve tarihi girer; tahlil, not ve yapılan günler girmez. Takvim, yedek kaydı başarıyla bitince gönderilir; bulutta çakışma varken gönderilmez.

## Sonuçlar
- Rutin adlarını Google da görür. Adresi bilen herkes okuyabilir; arayüz söyler.
- Google takvimi kendi istediği sıklıkta okur; değişiklik saatler, bazen bir gün sonra görünür.
- Google dosyadaki alarmı yok sayar; bildirim saati Google Takvim'de bir kez seçilir.
- Aynı adrese iPhone Takvimi de abone olabilir (`webcal:`). Google'dan farklı olarak dosyadaki alarmı kullanabilir; gerçek cihazda henüz denenmedi (2026-12-24).
- Uygulama açılmadan geçen günlerde geciken iş takvimde ileri taşınmaz.

## Reddedilen seçenekler
- Takvimi yedekle aynı Gist'e koymak: takvim adresinden tahlillere ulaşılırdı.
- Google Takvim API'si: dış betik, Google girişi ve uygulama kaydı ister.
- Kendi bildirim sunucumuz: sahibi sunucu istemedi.
