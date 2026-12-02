/**
 * 10. Sınıf Coğrafya Ders Kitabı — 2. Ünite: Mekânsal Bilgi Teknolojileri (s. 28–45)
 * Toplam: 100 Puan (5 Modül · 18 İnteraktif Görev · 12 Orijinal Yüksek Çözünürlüklü Kitap Görseli)
 */

export const MODULES = [
  {
    id: "m1",
    code: "Modül 1",
    title: "Başlarken & Konuya Başlarken",
    shortTitle: "Başlarken",
    maxPoints: 14,
    pages: "s. 30–31",
    color: "#0e7490"
  },
  {
    id: "m2",
    code: "Modül 2",
    title: "2.1. CBS, Uzaktan Algılama, AYDES & Etkinlik 1",
    shortTitle: "CBS, AYDES & Etkinlik 1",
    maxPoints: 18,
    pages: "s. 31–36",
    color: "#047857"
  },
  {
    id: "m3",
    code: "Modül 3",
    title: "2.2. Mekânsal Verilerin Aktarılması & Etkinlik 2",
    shortTitle: "Veri Aktarımı & Etkinlik 2",
    maxPoints: 12,
    pages: "s. 37–38",
    color: "#b45309"
  },
  {
    id: "m4",
    code: "Modül 4",
    title: "Performans Çalışması: Harita Oluşturma",
    shortTitle: "Performans Çalışması",
    maxPoints: 18,
    pages: "s. 38–40",
    color: "#6d28d9"
  },
  {
    id: "m5",
    code: "Modül 5",
    title: "2. Ünite Ölçme ve Değerlendirme (12 Soru)",
    shortTitle: "Ölçme & Değerlendirme",
    maxPoints: 38,
    pages: "s. 41–45",
    color: "#be123c"
  }
];

export const TASKS = [
  // ===================== MODÜL 1 (14 PUAN) =====================
  {
    id: "g1_baslarken_kroki",
    moduleId: "m1",
    type: "baslarken_kroki",
    badge: "BAŞLARKEN · s. 30",
    title: "Uydu Görüntüsünden Mekânsal Unsurlar ve Kroki Çizimi",
    maxPoints: 8,
    outcome: "Uydu görüntüsündeki mekânsal unsurları nokta, çizgi ve alan sembolleriyle ayırt edip krokiye aktarma",
    recommendation: "Ders kitabı s. 30 (Başlarken: nokta, çizgi ve alan sembolleriyle kroki oluşturma) bölümünü tekrar edin.",
    intro: "Aşağıda uydu görüntüsü verilen alanda bulunan mekânsal unsurları (spor tesisi, oyun parkı, kültür merkezi, ilkokul, hastane, cadde/sokaklar vb.) belirleyiniz. Önce etkileşimli çizim aracını kullanarak uydu görüntüsü üzerinde nokta, çizgi ve alan sembolleri işaretleyiniz; ardından aşağıdaki sembol tablosunu doldurunuz.",
    tableItems: [
      { id: "u1", name: "İlkokul / Hastane / Kültür Merkezi / AVM (yapılar)", correct: "nokta" },
      { id: "u2", name: "Atatürk Meydanı Caddesi", correct: "cizgi" },
      { id: "u3", name: "1., 2. ve 3. Sigorta Caddeleri · Emlak / Tarakçıoğlu / Yüce / Yazı Sokakları", correct: "cizgi" },
      { id: "u4", name: "Oyun Parkı (park sahası)", correct: "alan" },
      { id: "u5", name: "Spor Tesisi (tenis kortları ve yeşil alan)", correct: "alan" },
      { id: "u6", name: "Pazar Yeri (geniş kapalı meydan alanı)", correct: "alan" }
    ]
  },

  {
    id: "g2_konuya_baslarken",
    moduleId: "m1",
    type: "konuya_baslarken",
    badge: "KONUYA BAŞLARKEN · s. 31",
    title: "Dijital Tematik Haritalar ve Günlük Yaşam",
    maxPoints: 6,
    outcome: "Mekânsal bilgi teknolojileriyle oluşturulan tematik haritalardaki unsurları, kullanım amaçlarını ve günlük yaşama katkılarını yorumlama",
    recommendation: "Ders kitabı s. 31 (Konuya Başlarken ve CBS/Uzaktan Algılama kullanım alanları) bölümünü tekrar edin.",
    intro: "Kitapta verilen 3 dijital haritayı (Türkiye'de Sıcaklık ve Yağış Haritası, Türkiye Elektrik Dağıtım Şirketlerinin Kapsadıkları Bölgeler ve Merkezleri Haritası, Türkiye UNESCO Dünya Mirası Listesi'nin Dağılışı Haritası) dikkate alarak aşağıdaki 3 soruyu cevaplayınız.",
    matches: [
      { id: "h1", label: "Türkiye'de Sıcaklık ve Yağış Haritası", correct: "iklim" },
      { id: "h2", label: "Türkiye Elektrik Dağıtım Şirketleri Bölgeleri ve Merkezleri Haritası", correct: "enerji" },
      { id: "h3", label: "Türkiye UNESCO Dünya Mirası Listesi'nin Dağılışı Haritası", correct: "kultur" }
    ],
    matchOptions: [
      { id: "iklim", label: "İklim elemanları (sıcaklık ve yağış dağılışı) — Tarım, seyahat, günlük giysi ve afet planlaması" },
      { id: "enerji", label: "Enerji altyapısı ve elektrik dağıtım bölgeleri — Enerji yönetimi, arıza ve hizmet planlaması" },
      { id: "kultur", label: "Tarihî ve kültürel miras alanları — Turizm rotası oluşturma, kültürel koruma ve eğitim" }
    ],
    q2Keywords: ["planlama", "tarım", "turizm", "enerji", "elektrik", "hava", "iklim", "seyahat", "bilgi", "yönetim", "koruma", "dağılış", "hizmet"],
    q3Keywords: ["kolay", "hızlı", "zaman", "ulaşım", "rota", "önlem", "giysi", "arıza", "gezi", "karar", "günlük", "güvenli", "tasarruf"]
  },

  // ===================== MODÜL 2 (18 PUAN) =====================
  {
    id: "g3_aydes",
    moduleId: "m2",
    type: "aydes_app",
    badge: "UYGULAMA ANALİZİ · s. 32–35",
    title: "AYDES (Afet Yönetim ve Karar Destek Sistemi) Bileşenleri",
    maxPoints: 8,
    outcome: "AFAD tarafından geliştirilen AYDES'in 3 ana bileşenini ve Mekânsal Bilgi Sistemi modüllerini işlevleriyle eşleştirme",
    recommendation: "Ders kitabı s. 32–35 (AYDES: Olay Komuta, Mekânsal Bilgi ve İyileştirme Sistemleri) sayfalarını tekrar edin.",
    intro: "T.C. İçişleri Bakanlığı AFAD tarafından geliştirilen AYDES (Afet Yönetim ve Karar Destek Sistemi) görsellerini inceleyerek sistemin 3 ana bileşenini ve alt modüllerini doğru işlevleriyle eşleştiriniz.",
    mainComponents: [
      { id: "ay1", desc: "TAMP kapsamındaki hizmet gruplarının (itfaiye, polis, ambulans vb.) hazırlık, planlama, nakliye, kaynak/talep yönetimi ve anlık SMS/e-posta koordinasyonunu sağlar.", correct: "olay_komuta" },
      { id: "ay2", desc: "CBS teknolojileriyle afet öncesi, esnası ve sonrasında harita araçları, yakınlık analizi, rota araçları, depremler ve altlık haritalar üzerinden gerçek zamanlı mekânsal sorgu yapar.", correct: "mbs" },
      { id: "ay3", desc: "Afet sonrası hasar tespit, hak sahipliği, yer seçimi ve tarımsal zarar tespiti gibi iyileştirme süreçlerinin mobil ve CBS destekli yürütülmesini sağlar.", correct: "iyilestirme" }
    ],
    mainOptions: [
      { id: "olay_komuta", label: "Olay Komuta Sistemi" },
      { id: "mbs", label: "Mekânsal Bilgi Sistemi" },
      { id: "iyilestirme", label: "İyileştirme Sistemi" }
    ],
    moduleChecks: [
      { id: "mod1", name: "Prodakt Modülü", correct: "hizli_etki" },
      { id: "mod2", name: "Kesin Hasar Tespit Modülü", correct: "detay_hasar" },
      { id: "mod3", name: "Otomatik Görev Tanımlama Modülü", correct: "arazi_personel" },
      { id: "mod4", name: "Coğrafi Analiz (MBS Alt Bileşeni)", correct: "yakinlik" },
      { id: "mod5", name: "Servisler (MBS Alt Bileşeni)", correct: "tapu_meteo" }
    ],
    moduleOptions: [
      { id: "hizli_etki", label: "Hızlı afet etkisi belirleme menüsü" },
      { id: "detay_hasar", label: "Konum dâhil detay bilgilere ihtiyaç duyulan hasar tespit modülü" },
      { id: "arazi_personel", label: "Arazi ve personel planlaması" },
      { id: "yakinlik", label: "Tesisler ve afete hazırlık, yakınlık analizi, alan çizerek sorgulama" },
      { id: "tapu_meteo", label: "Tapu ve Kadastro, Meteoroloji gibi servislere ulaşılması" }
    ]
  },

  {
    id: "g4_etkinlik1_mbt",
    moduleId: "m2",
    type: "etkinlik1_mbt",
    badge: "ETKİNLİK 1 · s. 36",
    title: "Mekânsal Bilgi Teknolojileri: 5 Harita Sınıflandırma ve Değerlendirme",
    maxPoints: 10,
    outcome: "Örnek dijital haritaları kullanım alanlarına göre sınıflandırma ve kişisel veri güvenliği açısından mekânsal teknolojileri değerlendirme",
    recommendation: "Ders kitabı s. 31 & 36 (CBS/Uzaktan Algılama uygulama alanları ve Etkinlik 1 Değerlendirme soruları) bölümünü tekrar edin.",
    intro: "Sayfa 36'daki 5 örnek haritayı kullanım alanlarına göre sınıflandırınız ve ardından Değerlendirme bölümündeki 3 soruyu kendi cümlelerinizle cevaplayınız.",
    fiveMaps: [
      { id: "em1", name: "Gümüşhane Şehrindeki Afet ve Acil Durum Toplanma Alanları Haritası", correct: "afet" },
      { id: "em2", name: "İstanbul Depremi Yardım ve Tahliye Haritası", correct: "afet" },
      { id: "em3", name: "Türkiye Fiziki Haritası", correct: "fiziki" },
      { id: "em4", name: "Türkiye'nin Çevresindeki Nükleer Santrallerin Dağılışı Haritası", correct: "risk" },
      { id: "em5", name: "Türkiye Yağış Haritası", correct: "iklim" }
    ],
    domainOptions: [
      { id: "afet", label: "Afet Yönetimi ve Acil Durum Planlaması" },
      { id: "fiziki", label: "Doğal Kaynaklar, Yer Şekilleri ve Arazi Planlama" },
      { id: "risk", label: "Çevresel Tehdit, Enerji ve Güvenlik Risk Analizi" },
      { id: "iklim", label: "İklim, Tarım ve Su Kaynakları Yönetimi" }
    ],
    q1Keywords: ["afet", "toplanma", "tahliye", "hızlı", "güvenli", "tarım", "su", "planlama", "ulaşım", "önlem", "bilgi", "kolay", "risk"],
    q2Keywords: ["turizm", "sağlık", "ulaşım", "kültür", "tarım", "ticaret", "ekonomi", "navigasyon", "belediye", "akıllı", "uygulama", "hizmet", "lojistik", "eğitim"],
    q3Keywords: ["konum", "kişisel", "gizlilik", "izin", "tehdit", "güvenlik", "bilinçli", "paylaşım", "kvkk", "takip", "koru", "veri", "risk", "yetkisiz"]
  },

  // ===================== MODÜL 3 (12 PUAN) =====================
  {
    id: "g5_etkinlik2_harita",
    moduleId: "m3",
    type: "etkinlik2_harita",
    badge: "ETKİNLİK 2 · s. 37–38",
    title: "Mekânsal Bilgi Teknolojileriyle Harita Oluşturma ve Kontrol Listesi",
    maxPoints: 12,
    outcome: "Mekânsal ve mekânsal olmayan veriyi ayırt etme, yakın çevre verilerini nokta/çizgi/alan sembollerine tasnif etme ve kontrol listesini doldurma",
    recommendation: "Ders kitabı s. 37–38 (2.2. Mekânsal Verilerin Haritalara Aktarılması ve Kontrol Listesi) bölümünü tekrar edin.",
    intro: "Mekânsal veri bir özelliğin konumunu ('nerede?') ifade ederken mekânsal olmayan veri o özelliğe ait tanıtıcı bilgileri ifade eder. Önce 8 veriyi doğru sınıflandırınız, ardından Etkinlik 2 Kontrol Listesini (s. 38) tamamlayınız.",
    dataClassify: [
      { id: "dc1", text: "Okul, ev, lokanta ve sağlık ocağı konumları", correct: "nokta" },
      { id: "dc2", text: "Kara yolları, sokaklar, akarsular ve otobüs güzergâhları", correct: "cizgi" },
      { id: "dc3", text: "Park alanları, ormanlar, göller ve geniş konut siteleri", correct: "alan" },
      { id: "dc4", text: "Bir okulun öğrenci sayısı, kuruluş yılı ve telefon numarası", correct: "mekansal_degil" },
      { id: "dc5", text: "Bir hastanenin yatak kapasitesi ve poliklinik sayısı", correct: "mekansal_degil" },
      { id: "dc6", text: "Mahalledeki otobüs durakları ve çeşmelerin yerleri", correct: "nokta" },
      { id: "dc7", text: "Bisiklet yolu ve yürüyüş parkuru hattı", correct: "cizgi" },
      { id: "dc8", text: "Afet toplanma sahası ve tarım arazisi sınırları", correct: "alan" }
    ],
    classifyOptions: [
      { id: "nokta", label: "Mekânsal Veri → Nokta" },
      { id: "cizgi", label: "Mekânsal Veri → Çizgi" },
      { id: "alan", label: "Mekânsal Veri → Alan" },
      { id: "mekansal_degil", label: "Mekânsal Olmayan Veri (Tanıtıcı Bilgi)" }
    ],
    checklistItems: [
      { id: "cl1", text: "Yakın çevremize yönelik oluşturacağımız haritanın amacını belirledik." },
      { id: "cl2", text: "Amacını belirlediğimiz haritaya ait mekânsal verileri elde etmek için dijital harita uygulamalarını inceledik." },
      { id: "cl3", text: "Mekânsal verilerden hareketle ne tür bir harita oluşturmak istediğimizi belirledik." },
      { id: "cl4", text: "Mekânsal verileri, haritada gösterilmesinde kullanacağımız nokta, çizgi ve alan sembollerine göre tasnif ettik." },
      { id: "cl5", text: "Belirlediğimiz sembolleri kullanarak (haritayı oluşturan unsurları da dikkate alarak) haritamızı oluşturduk." },
      { id: "cl6", text: "Kendi haritamızı diğer grupların çalışmalarıyla karşılaştırıp güncelledik." }
    ]
  },

  // ===================== MODÜL 4 (18 PUAN) =====================
  {
    id: "g6_performans",
    moduleId: "m4",
    type: "performans_harita",
    badge: "PERFORMANS ÇALIŞMASI · s. 38–40",
    title: "Uydu Görüntüsü Üzerinde Vektör Verilerle Harita Oluşturma",
    maxPoints: 18,
    outcome: "Uydu görüntüsü üzerinde nokta, çizgi ve alan vektör verilerini kullanarak amaca uygun harita üretme, analitik rubrik ve öz değerlendirme yapma",
    recommendation: "Ders kitabı s. 38–40 (Performans Çalışması: Harita Oluşturma, Analitik Dereceli Puanlama Anahtarı ve Öz Değerlendirme Formu) sayfalarını inceleyin.",
    intro: "Yönerge (s. 38): Yakın çevrenize ait uydu görüntüsü (ders kitabının orijinal uydu görüntüsü veya kendi yükleyeceğiniz uydu görüntüsü) üzerinde vektör veriler (nokta, çizgi, alan) kullanarak özgün haritanızı oluşturunuz; haritanızın günlük hayatta sağlayacağı kolaylıkları yazıp sayfa 40'taki Öz Değerlendirme Formunu eksiksiz doldurunuz.",
    selfEvalItems: [
      { id: "se1", text: "1. Yakın çevreme ait oluşturmak istediğim haritanın amacını belirledim." },
      { id: "se2", text: "2. Oluşturmak istediğim haritanın amacına uygun mekânsal verileri topladım." },
      { id: "se3", text: "3. Oluşturacağım haritanın yöntemini belirleyerek gerekli olan araç ve gereçleri temin ettim." },
      { id: "se4", text: "4. Belirlediğim amaca, elde ettiğim mekânsal verilere ve haritada kullanacağım yönteme göre temin ettiğim araç gereçlerle haritamı oluşturdum." },
      { id: "se5", text: "5. Oluşturduğum haritanın günlük hayatta sağlayacağı kolaylıklar hakkındaki görüşlerimi arkadaşlarımla paylaştım." }
    ]
  },

  // ===================== MODÜL 5: ÖLÇME VE DEĞERLENDİRME — 12 SORU (38 PUAN) =====================
  {
    id: "q1_uygulama_eslestir",
    moduleId: "m5",
    type: "exam_q1",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 1 (s. 41)",
    title: "Soru 1: Günlük Hayattaki CBS Uygulamalarını Alanlarla Eşleştirme",
    maxPoints: 3,
    outcome: "Günlük hayatta kullanılan CBS ve uzaktan algılama uygulamalarını (Otobüsüm Nerede, Eczane Ara, TKGM Parsel Sorgu) ilgili hizmet alanlarıyla eşleştirme",
    recommendation: "Ders kitabı s. 41 (1–3. sorular: CBS uygulamaları) bölümünü tekrar edin.",
    intro: "1–3. soruları kitapta verilen metin ve A (Otobüsüm Nerede?), B (Eczane Ara), C (Tapu ve Kadastro Parsel Sorgu) uygulama görsellerine göre cevaplayınız.",
    rows: [
      { id: "r_ulasim", label: "Ulaşım hizmetleri", correct: "A" },
      { id: "r_hava", label: "Hava durumu tahmini", correct: "YOK" },
      { id: "r_saglik", label: "Sağlık hizmetleri", correct: "B" },
      { id: "r_afet", label: "Afet toplanma alanı sorgulama", correct: "YOK" },
      { id: "r_arazi", label: "Arazi sorgulama", correct: "C" }
    ]
  },

  {
    id: "q2_kolayliklar",
    moduleId: "m5",
    type: "exam_open",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 2 (s. 41)",
    title: "Soru 2: CBS Uygulamalarının Günlük Hayata Sağladığı Kolaylıklar",
    maxPoints: 3,
    outcome: "Ulaşım, sağlık ve tapu-kadastro CBS uygulamalarının günlük yaşama sağladığı pratik faydaları açıklama",
    recommendation: "Ders kitabı s. 41 (2. soru) bölümünü tekrar edin.",
    imageFile: "s41_uygulamalar.jpg",
    imageAlt: "Otobüsüm Nerede (A), Eczane Ara (B) ve TKGM Parsel Sorgu (C) uygulamaları (s. 41)",
    question: "2. Görselleri verilen uygulamalar insanlara günlük hayatta ne tür kolaylıklar sağlar? Açıklayınız.",
    placeholder: "Örn: Otobüsüm Nerede uygulaması toplu taşıma saatlerini ve en kısa rotayı göstererek zaman tasarrufu sağlar; Eczane Ara en yakın nöbetçi eczaneyi hızla bulmayı kolaylaştırır; TKGM Parsel Sorgu arazi/mülk sınır ve bilgilerine kuruma gitmeden hızlı erişim sağlar...",
    keywords: ["zaman", "hızlı", "kolay", "rota", "en yakın", "nöbetçi", "eczane", "otobüs", "ulaşım", "parsel", "arazi", "tasarruf", "konum", "bilgi", "ulaş", "erişim", "planla"]
  },

  {
    id: "q3_diger_cbs",
    moduleId: "m5",
    type: "exam_q3",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 3 (s. 41)",
    title: "Soru 3: Günlük Hayatı Kolaylaştıran Diğer CBS Tabanlı Uygulamalar",
    maxPoints: 3,
    outcome: "Günlük yaşamda kullanılan farklı CBS tabanlı dijital uygulamalara örnekler verme",
    recommendation: "Ders kitabı s. 31 & 41 (CBS uygulama alanları ve 3. soru) bölümünü tekrar edin.",
    question: "3. İnsanların günlük hayatını kolaylaştıran başka CBS tabanlı hangi uygulamalar bulunmaktadır? Doğru örnekleri işaretleyiniz ve kendi örneklerinizi yazınız.",
    examples: [
      { id: "ex1", text: "Navigasyon ve trafik uygulamaları (Google Haritalar, Yandex Navigasyon, Apple Haritalar)", correct: true },
      { id: "ex2", text: "e-Devlet / AFAD Acil Durum Toplanma Alanı Sorgulama ve Deprem Haritaları", correct: true },
      { id: "ex3", text: "HGM Küre / HGM Atlas ve Meteoroloji Genel Müdürlüğü (MGM) Konumlu Hava Durumu", correct: true },
      { id: "ex4", text: "Kargo takip, yemek/market teslimat ve taksi/mikromobilite konum uygulamaları", correct: true },
      { id: "ex5", text: "İnternetsiz basit hesap makinesi ve not defteri uygulaması", correct: false }
    ],
    keywords: ["navigasyon", "harita", "google", "yandex", "afad", "toplanma", "hgm", "meteoroloji", "hava", "kargo", "yemek", "taksi", "belediye", "tarım", "orman", "konum", "e-devlet", "trafik"]
  },

  {
    id: "q4_dinar_hangi_harita",
    moduleId: "m5",
    type: "exam_q4",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 4 (s. 42–43)",
    title: "Soru 4: Dinar Haritalarında Kullanılan Mekânsal Verileri Belirleme",
    maxPoints: 4,
    outcome: "Aynı bölgenin nüfus ve ulaşım haritalarını karşılaştırarak hangi mekânsal verinin hangi haritada kullanıldığını ayırt etme",
    recommendation: "Ders kitabı s. 42–43 (Dinar Nüfus ve Ulaşım Haritaları — 4. soru) bölümünü tekrar edin.",
    intro: "4–7. soruları Dinar ve çevresine ait 1. Harita (Nüfus Miktarı) ve 2. Harita (Ulaşım Hatları) görsellerini inceleyerek cevaplayınız. (Haritalara tıklayarak tam ekran büyütebilirsiniz.)",
    rows: [
      { id: "d1", label: "Yerleşmeler", expectH1: true, expectH2: true },
      { id: "d2", label: "Yerleşmelerin nüfus miktarları", expectH1: true, expectH2: false },
      { id: "d3", label: "Kara yolu ulaşım hatları", expectH1: false, expectH2: true },
      { id: "d4", label: "Demir yolu ulaşım hattı", expectH1: false, expectH2: true },
      { id: "d5", label: "Yerleşme alanı sınırları", expectH1: true, expectH2: false },
      { id: "d6", label: "Demir yolu istasyonu", expectH1: false, expectH2: true }
    ]
  },

  {
    id: "q5_dinar_semboller",
    moduleId: "m5",
    type: "exam_q5",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 5 (s. 42–43)",
    title: "Soru 5: Dinar Haritalarında Kullanılan Sembolleri (Nokta, Çizgi, Alan) Belirleme",
    maxPoints: 5,
    outcome: "Dinar nüfus ve ulaşım haritalarındaki mekânsal verilerin nokta, çizgi ve alan sembolleriyle gösterimini çözümleme",
    recommendation: "Ders kitabı s. 42–43 (5. soru: sembol tablosu) bölümünü tekrar edin.",
    intro: "1. Harita (Nüfus Miktarı) ve 2. Harita (Ulaşım Hatları) lejantlarını inceleyerek her mekânsal verinin ilgili haritada hangi sembolle (Nokta, Çizgi, Alan veya Yok) gösterildiğini seçiniz.",
    rows: [
      { id: "s1", label: "Yerleşmeler", h1Accept: ["nokta", "alan"], h2Accept: ["nokta"], h1Hint: "Nokta (Köy)", h2Hint: "Nokta (Köy)" },
      { id: "s2", label: "Yerleşmelerin nüfus miktarları", h1Accept: ["alan"], h2Accept: ["yok"], h1Hint: "Alan", h2Hint: "Yok" },
      { id: "s3", label: "Kara yolu ulaşım hatları", h1Accept: ["yok"], h2Accept: ["cizgi"], h1Hint: "Yok", h2Hint: "Çizgi" },
      { id: "s4", label: "Demir yolu ulaşım hattı", h1Accept: ["yok"], h2Accept: ["cizgi"], h1Hint: "Yok", h2Hint: "Çizgi" },
      { id: "s5", label: "Yerleşme alanı sınırları", h1Accept: ["cizgi", "alan"], h2Accept: ["yok", "cizgi"], h1Hint: "Çizgi / Alan", h2Hint: "Yok (veya ilçe sınırı çizgi)" },
      { id: "s6", label: "Demir yolu istasyonu", h1Accept: ["yok"], h2Accept: ["nokta"], h1Hint: "Yok", h2Hint: "Nokta" }
    ]
  },

  {
    id: "q6_dinar_fark",
    moduleId: "m5",
    type: "exam_q6",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 6 (s. 43)",
    title: "Soru 6: Haritalardaki Mekânsal Veri Farklılığının Nedenleri",
    maxPoints: 3,
    outcome: "Aynı sahanın farklı tematik haritalarında kullanılan mekânsal verilerin neden değiştiğini açıklama",
    recommendation: "Ders kitabı s. 42–43 (6. soru) bölümünü tekrar edin.",
    question: "6. Dinar'a ait iki haritada kullanılan mekânsal verilerdeki farklılığın nedenleri neler olabilir? Açıklayınız.",
    mcqOptions: [
      "Haritaların yapılış amaçlarının ve konularının farklı olması (1. Harita nüfus dağılışını, 2. Harita ulaşım ağını göstermek üzere tematik olarak hazırlanmıştır)",
      "İki haritanın ölçeklerinin birbirinden çok farklı olması",
      "Dinar ilçesinin coğrafi sınırlarının iki harita arasında değişmiş olması",
      "Haritalardan birinde yalnızca uydu fotoğrafı, diğerinde yalnız kroki kullanılması"
    ],
    correctMcq: 0,
    keywords: ["amaç", "konu", "kullanım", "hedef", "tematik", "nüfus", "ulaşım", "ihtiyaç", "farklı", "veri"]
  },

  {
    id: "q7_dinar_gunluk",
    moduleId: "m5",
    type: "exam_q7",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 7 (s. 43)",
    title: "Soru 7: Dinar Haritalarının Günlük Hayatta Kullanım Amaçları",
    maxPoints: 3,
    outcome: "Nüfus miktarı ve ulaşım hatları haritalarının günlük yaşam ve kamu planlamasındaki kullanım alanlarını açıklama",
    recommendation: "Ders kitabı s. 42–43 (7. soru) bölümünü tekrar edin.",
    question: "7. Dinar'a ait 1. Harita (Nüfus Miktarı) ve 2. Harita (Ulaşım Hatları) günlük hayatta hangi amaçlarla kullanılmaktadır? Ayrı ayrı açıklayınız.",
    h1Keywords: ["nüfus", "okul", "hastane", "sağlık", "yatırım", "belediye", "hizmet", "altyapı", "planlama", "yoğun", "yerleşim", "ticaret", "pazar", "dağılış", "demografi"],
    h2Keywords: ["ulaşım", "yol", "seyahat", "rota", "lojistik", "taşımacılık", "navigasyon", "ticaret", "tren", "demiryolu", "karayolu", "acil", "mesafe", "güzergâh", "erişim"]
  },

  {
    id: "q8_banaz_alanlar",
    moduleId: "m5",
    type: "exam_q8",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 8 (s. 44)",
    title: "Soru 8: Banaz Çayı Toprak Haritasının Kullanım Alanları",
    maxPoints: 2,
    outcome: "Toprak haritasının tarım, ormancılık, arazi kullanımı ve planlama alanlarındaki rolünü belirleme",
    recommendation: "Ders kitabı s. 44 (8–11. sorular: Banaz Çayı Yukarı Havzası Toprak Haritası) bölümünü tekrar edin.",
    intro: "8–11. soruları Uşak ili Banaz ilçesine ait mekânsal bilgi teknolojileri kullanılarak çizilmiş Banaz Çayı Yukarı Havzasının Toprak Haritasını inceleyerek cevaplayınız.",
    question: "8. Bu harita hangi alanlarda kullanılabilir?",
    checks: [
      { id: "ba1", text: "Tarım ve uygun ürün deseni / verimlilik planlaması", correct: true },
      { id: "ba2", text: "Ormancılık, mera yönetimi ve erozyonla mücadele", correct: true },
      { id: "ba3", text: "Arazi kullanımı, şehir/yerleşim planlama ve çevre-havza yönetimi", correct: true },
      { id: "ba4", text: "Denizcilik ve açık deniz akıntı yönü belirleme", correct: false }
    ],
    keywords: ["tarım", "orman", "arazi", "planlama", "erozyon", "çevre", "havza", "yerleşim", "sulama", "toprak", "ziraat", "inşaat", "hayvancılık"]
  },

  {
    id: "q9_banaz_veriler",
    moduleId: "m5",
    type: "exam_open",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 9 (s. 44)",
    title: "Soru 9: Banaz Toprak Haritasında Elde Edilen Mekânsal Veriler",
    maxPoints: 2,
    outcome: "Tematik toprak haritasının lejantını okuyarak haritada yer alan mekânsal veri türlerini listeleme",
    recommendation: "Ders kitabı s. 44 (9. soru ve Banaz Toprak Haritası lejantı) bölümünü tekrar edin.",
    imageFile: "s44_banaz_toprak.jpg",
    imageAlt: "Banaz Çayı Yukarı Havzasının Toprak Haritası (s. 44)",
    question: "9. Haritanın amaca uygun olarak oluşturulmasında hangi tür mekânsal veriler elde edilmiştir? (Lejantı inceleyerek yazınız.)",
    placeholder: "Örn: Toprak grupları (alüvyal, kolüvyal, hidromorfik, kahverengi orman, kestanerengi topraklar, çıplak kayalık), yerleşmeler (ilçe/şehir merkezi, köyler), sürekli ve mevsimlik akarsular, su yüzeyleri/göletler, havza sınırı ve yer şekilleri...",
    keywords: ["toprak", "alüvyal", "kolüvyal", "orman", "kestane", "yerleşme", "köy", "ilçe", "akarsu", "su", "gölet", "havza", "sınır", "kayalık", "dağ", "ova"]
  },

  {
    id: "q10_banaz_semboller",
    moduleId: "m5",
    type: "exam_q10",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 10 (s. 44)",
    title: "Soru 10: Banaz Toprak Haritasındaki Sembollerin Sınıflandırılması",
    maxPoints: 4,
    outcome: "Banaz toprak haritasındaki toprak türleri, yerleşme alanları, akarsular ve göletlerin sembol türlerini belirleme",
    recommendation: "Ders kitabı s. 44 (10. soru sembol tablosu) bölümünü tekrar edin.",
    question: "10. Elde edilen mekânsal verilerin haritadaki gösteriminde kullanılan sembollerin (nokta, çizgi, alan) ne olduğunu aşağıdaki tabloya işaretleyiniz.",
    rows: [
      { id: "bt1", label: "Toprak türleri", accept: ["alan"], hint: "Alan" },
      { id: "bt2", label: "Yerleşme alanları", accept: ["alan", "nokta"], hint: "Alan (Yerleşme/Şehir) · köyler nokta" },
      { id: "bt3", label: "Akarsular", accept: ["cizgi"], hint: "Çizgi" },
      { id: "bt4", label: "Göletler (Su yüzeyleri)", accept: ["alan"], hint: "Alan" }
    ]
  },

  {
    id: "q11_banaz_gunluk",
    moduleId: "m5",
    type: "exam_open",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 11 (s. 44)",
    title: "Soru 11: Banaz Toprak Haritasının Günlük Hayatta Kullanımı",
    maxPoints: 2,
    outcome: "Toprak haritalarının çiftçiler, plancılar ve yerel halk için günlük yaşamdaki pratik faydalarını açıklama",
    recommendation: "Ders kitabı s. 44 (11. soru) bölümünü tekrar edin.",
    imageFile: "s44_banaz_toprak.jpg",
    imageAlt: "Banaz Çayı Yukarı Havzasının Toprak Haritası (s. 44)",
    question: "11. İnsanlar, oluşturulan bu haritayı günlük hayatta hangi amaçlar doğrultusunda kullanabilir?",
    placeholder: "Örn: Çiftçiler toprak türüne en uygun tarım ürününü seçebilir, sulama ve gübrelemeyi planlayabilir; verimli alüvyal tarım toprakları yerleşim ve sanayi işgaline karşı korunabilir...",
    keywords: ["tarım", "ürün", "çiftçi", "verim", "ekim", "sulama", "gübre", "yerleşim", "koru", "inşaat", "planla", "orman", "mera", "hayvancılık", "arazi", "alüvyal"]
  },

  {
    id: "q12_banaz_topo",
    moduleId: "m5",
    type: "exam_q12",
    badge: "ÖLÇME VE DEĞERLENDİRME · SORU 12 (s. 45)",
    title: "Soru 12: Banaz Çayı Topoğrafya Haritası Kontrol Listesi",
    maxPoints: 4,
    outcome: "Banaz Çayı Yukarı Havzası topoğrafya haritasını amaç, mekânsal veri ve sembol doğruluğu açısından değerlendirme",
    recommendation: "Ders kitabı s. 45 (12. soru: Banaz Çayı Yukarı Havzası Topoğrafya Haritası kontrol listesi) bölümünü tekrar edin.",
    intro: "Banaz Çayı Yukarı Havzası'nın topoğrafya haritasını inceleyerek aşağıdaki kontrol listesini haritanın çizimi öncesinde sorulan sorulara (amaç, mekânsal veriler, semboller) uygunluk açısından doldurunuz.",
    statements: [
      { id: "st1", text: "Banaz Çayı Yukarı Havzası haritası yükselti basamaklarının dağılışını göstermeyi amaçlamıştır.", correct: "evet", explain: "Doğru (Evet): 20 m ve 100 m eş yükselti eğrileriyle yükselti basamakları gösterilmiştir." },
      { id: "st2", text: "Haritada havza sınırı içerisinde olan alanların yükselti değerleri, yerleşmeler, ulaşım yolları, akarsu ve göletlere ait mekânsal veriler yer almaktadır.", correct: "evet", explain: "Doğru (Evet): Lejanttaki tüm bu unsurlar haritada yer almaktadır." },
      { id: "st3", text: "Havzanın mekânsal verilerinden olan akarsu ve göletler, haritada aynı sembol ile gösterilmiştir.", correct: "hayir", explain: "Yanlış (Hayır): Akarsular çizgi, göletler (su yüzeyleri) alan sembolüyle gösterilmiştir." },
      { id: "st4", text: "Havzanın mekânsal verilerinden olan yerleşmeler, haritada nokta sembolü ile gösterilmiştir.", correct: "evet", explain: "Doğru (Evet): İlçe merkezi, köyler (ve yerleşim konumları) nokta/daire sembolleriyle gösterilmiştir." },
      { id: "st5", text: "Havzanın mekânsal verilerinden olan ulaşım yolları, haritada alan sembolü ile gösterilmiştir.", correct: "hayir", explain: "Yanlış (Hayır): Karayolu ve demiryolu çizgi sembolüyle gösterilmiştir." }
    ]
  }
];
