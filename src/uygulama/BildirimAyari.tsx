import { useState } from 'preact/hooks';
import Secim from './Secim';
import { bildirimAcik, bildirimAyarla, bildirimGoster, bildirimOlur } from './useBildirim';

/** Bilgisayar bildirimi; izin yalnız kullanıcı açınca istenir. */
export default function BildirimAyari() {
  const [acik, setAcik] = useState(bildirimAcik);
  const [engelli, setEngelli] = useState(false);
  if (!bildirimOlur()) return null;

  async function sec(deger: 'acik' | 'kapali') {
    if (deger === 'kapali') {
      bildirimAyarla(false);
      setAcik(false);
      return;
    }
    const izin = await Notification.requestPermission();
    setEngelli(izin === 'denied');
    if (izin !== 'granted') return;
    bildirimAyarla(true);
    setAcik(true);
    void bildirimGoster({
      baslik: 'Bildirimler açık',
      govde: 'Yapılacak iş olan günlerde seçtiğin saatte haber veririz.',
    }).catch(() => undefined);
  }

  return (
    <div class="ayar">
      <b>Bilgisayarda bildirim</b>
      <small>Bu sayfa bir sekmede açık kaldıkça gelir</small>
      <Secim
        ad="Bilgisayarda bildirim"
        secenekler={[
          ['kapali', 'Kapalı'],
          ['acik', 'Açık'],
        ]}
        deger={acik ? 'acik' : 'kapali'}
        sec={(d) => void sec(d)}
      />
      {engelli && (
        <p role="alert" class="kotu">
          Tarayıcı bildirimi engelliyor. Adres çubuğunun solundaki simgeden bildirime izin ver.
        </p>
      )}
    </div>
  );
}
