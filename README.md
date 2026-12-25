# Maison Rosé — Moda Evi Simülasyonu
Kurgusal bir moda evinde tasarım, üretim, müşteri siparişi, butik satışı ve defile yönetimi üzerine özgün web oyunu.

## Oynanış
1. Moda evinde başlangıç bütçen 2.400 €.
2. Müşteri sayfasından sipariş seç veya serbest tasarım için Atölyeye gir.
3. Mankeni özelleştir ve istersen fotoğraf yükleyip yüzünü hizala. Elbise veya üst + alt, ayakkabı, çanta seç. Takı, kaban, gözlük, kemer ve şapka isteğe bağlıdır. Kumaş ve tasarım ismi belirle.
4. Üretim maliyeti bütçeden düşer. Koleksiyon sayfasında müşteri seçip teslim et veya butik satışı yap.
5. Müşterinin stil, renk ve etkinlik hedefleri ile renk uyumu, kumaş kalitesi ve kombin bütünlüğü puanı belirler. Kabul edilen siparişler gelir ve itibar sağlar.
6. Defile ekranında satışa çıkmamış üç tasarım seç; kombinleri podyum sunumunda izle ve jüri puanı al.
7. İtibar kazandıkça yeni sipariş ve defileler açılır.

## Teknoloji
Saf HTML, CSS ve JavaScript; haricî kütüphane veya API yok. Altı bağlantılı sayfa, filtrelenebilir 112 parçalık katalog (10 kategori), 5 kumaş, 12 müşteri, 3 defile, bütçe ve itibar sistemi. Tarayıcı yerel depolaması ile ilerleme korunur. Canvas tabanlı 2B sanal prova, seçilen katalog parçalarını katmanlar. Saç, ten, makyaj ve yüz fotoğrafı seçenekleri vardır. Fotoğraf yalnızca açık sayfada bellekte tutulur ve sunucuya gönderilmez; sayfa yenilenince temizlenir. Ölçüye göre gerçek kumaş veya 3B yüz simülasyonu değildir.

## Çalıştırma
ZIP'i aç, maison-rose klasörünü VS Code'da aç. index.html dosyasını tarayıcıda aç veya Live Server kullan. Çok sayfalı sürümde kalıcı kayıt için HTTP üzerinden çalıştırmak önerilir.

## Yayınlama
Yeni bir GitHub public deposu aç (ör. maison-rose). Bu klasörün içindeki HTML, CSS, JS, Markdown ve assets klasörünü deponun köküne yükle. Settings > Pages > Deploy from a branch > main > /(root) > Save. Eski projeyi değiştirmeye gerek yok.

## Görsel kaynaklar
Bütün moda ve iç mekân görselleri özgün yapay zekâ üretimidir. Gerçek kişi, logo ve mevcut moda markalarının tasarımlarını birebir taklit etmez. Sezon araştırması için kullanılan kaynaklar:
- https://www.vogue.com/article/fall-winter-2026-fashion-trends
- https://www.marieclaire.com/fashion/new-ballet-flat-styles/

Kod ve görseller ChatGPT ile oluşturuldu. Antigravity kullanılmadı. Bütün para, sipariş ve müşteriler oyun içi kurgudur.
