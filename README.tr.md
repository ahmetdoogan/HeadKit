![HeadKit futbolcu portre stüdyosu](docs/headkit-tr.jpg)

[**Canlı demoyu aç →**](https://ahmetdoogan.github.io/HeadKit/?lang=tr) · [English](README.md) · [Katkı rehberi](CONTRIBUTING.md) · [MIT lisansı](LICENSE)

HeadKit, tarayıcıda futbolcu portreleri oluşturup canlandırabileceğin bir Three.js editörü. 24 hazır oyuncudan birini seçebilir, yüz hatlarını değiştirebilir veya tek seferde bir takım üretebilirsin. Kodla çizilen dokular, üç boyutlu yüz ve saç parçalarının üzerine yerleşir. Portreler ve kayıtlar cihazında kalır.

Üst araç çubuğundaki **TR / EN** menüsünden dili değiştirebilirsin. İlk açılışta tarayıcı dili Türkçeyse Türkçe, diğer durumlarda İngilizce kullanılır. Tercihin bu cihazda saklanır. Dil değiştirirken oyuncun, pozun, açık sekmen ve toplu seçimlerin korunur.

![HeadKit mimik düzenleyicisi](docs/studio-tr.jpg)

## Kurulum

Node.js 22.12 veya daha yeni bir sürüm, npm ve WebGL 2 destekleyen bir tarayıcı kullan. Kaynak kodu zaten indirdiysen proje klasöründe son iki komutu çalıştırman yeterli.

```sh
git clone https://github.com/ahmetdoogan/HeadKit.git
cd HeadKit
npm ci
npm start
```

Tarayıcıda [localhost:3000](http://localhost:3000) adresini aç. Kaynak dosyaları değiştirirsen sunucuyu yeniden başlat. Belirli bir dilde açmak için adresin sonuna `?lang=tr` veya `?lang=en` ekleyebilirsin.

- `npm run offline` ile uygulamayı, yazı tiplerini ve lisansları tek bir `dist/HeadKit.html` dosyasına alabilirsin. Bazı tarayıcılar yerel dosyalarda kayıt ve indirmeyi kısıtlayabilir.
- `npm run build` komutu web sürümünü hazırlar. Sunucunda `public/` klasörünün içeriğini birlikte sun.
- `npm test` ile yüz üretimini, kilitleri, mimikleri, hareketi, 3B parçaları, ZIP arşivlerini, küçük görselleri ve dil geçişini kontrol edebilirsin.

## İlk kadronu oluştur

1. **Hazır oyuncular** bölümünden birini seç. Portreyi sürükleyerek başı iki yana 26 dereceye kadar döndürebilirsin. **Mimik** bölümünden bir ifade seç.
2. **Karıştır** ile yeni bir yüz oluştur. Yanındaki ayarlardan korumak istediğin özellikleri kilitle. **Arka planı da karıştır** seçeneği sahneyi ve rengini değiştirir. Başlangıçta kapalıdır.
3. **Toplu üret** bölümünde 1 ile 50 arasında bir sayı girip **Üret** düğmesine bas. Kilitler, ülke ve mevki korunur. Her oyuncuya sırayla bir ad ve forma numarası verilir. Arka planı ve formayı ayrı ayrı karıştırabilirsin.
4. Kartların sol üst köşesinden istediğin oyuncuları işaretle. Hazır oyuncuları, yeni yüzleri ve kayıtlarını bir arada seçebilirsin. **Kadroya ekle** ile seçimlerini bu tarayıcıya kaydet.
5. **ZIP indir** düğmesiyle seçtiğin portreleri PNG, düzenlenebilir JSON ya da ikisi birden olarak al. **Şeffaf arka plan** yalnızca PNG’yi etkiler.

![Toplu üretim ve oyuncu seçimi](docs/batch-tr.jpg)

## Kayıt ve çıktı

Üretim listesi sayfa kapanınca veya yenilenince silinir. **Kadrom** bu tarayıcıda ve aynı site adresinde saklanır. Cihaz değiştirmeden veya tarayıcı verilerini silmeden önce JSON yedeği al. Bir oyuncuyu tekrar düzenlemek için ZIP içinden JSON dosyasını çıkar ve stüdyonun araç çubuğundaki klasör düğmesiyle (**Oyuncu dosyası aç**) aç.

PNG için 512, 1024 veya 2048 piksel seçebilirsin. Toplu çıktıda oyuncular önden ve kendi mimikleriyle görünür. Tek bir oyuncuyu ekrandaki açıyla almak için **Dışa aktar** seçeneğini kullan. Çok sayıda oyuncuyu telefonda indirirken önce 512 pikseli dene.

**Klip** ile 12 saniyelik bir animasyon düzenleyebilirsin. Tek oyuncu için video çıktısı 30 kare/sn hızında, tarayıcının desteğine göre MP4 veya WebM biçiminde hazırlanır.

## HeadKit ile yaptıkların

Oyununda veya takımında HeadKit kullandıysan görmeyi çok isterim. Dilersen GitHub’da **Made with HeadKit** başlıklı bir konu açıp ekran görüntüsü veya bağlantı paylaşabilirsin. Paylaşmak tamamen isteğe bağlı.

Özgün uygulama kodu [MIT lisansı](LICENSE) kapsamındadır. Yazı tipleri ve kütüphaneler için [üçüncü taraf bildirimlerine](THIRD_PARTY_NOTICES.md) bakabilirsin.
