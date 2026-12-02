/* 10. Sınıf Coğrafya 2. Ünite — Tek Dosya Paket (file:// ve HTTP uyumlu) */
(function () {
  "use strict";
  window.__GAS_CODE__ = "/**\n * 10. Sınıf Coğrafya — 2. Ünite: Mekânsal Bilgi Teknolojileri\n * Google E-Tablolar Canlı Veri Alıcısı (Puanlar + Öğrencinin Verdiği Tüm Cevaplar)\n *\n * Telif: Harun İNALCIK · Alvarlıefe Anadolu Lisesi Coğrafya Öğrenim Teknolojileri\n *\n * KURULUM:\n * 1. Google E-Tablonuzu açın -> Uzantılar -> Apps Script\n * 2. Bu kodun tamamını yapıştırıp kaydedin (Ctrl+S).\n * 3. Dağıt -> Yeni dağıtım -> Tür: Web uygulaması (Yürütme: Ben, Erişim: Herkes).\n * 4. Verilen \".../exec\" adresini web uygulamasındaki \"⚙️ E-Tablo\" ayarına veya js/config.js içine yapıştırın.\n */\n\nfunction doGet(e) {\n  return ContentService\n    .createTextOutput(JSON.stringify({\n      status: 'ok',\n      message: '10. Sinif Cografya 2. Unite Google Sheets baglantisi aktif.'\n    }))\n    .setMimeType(ContentService.MimeType.JSON);\n}\n\nfunction doPost(e) {\n  var lock = LockService.getScriptLock();\n  lock.tryLock(15000);\n\n  try {\n    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';\n    var payload = JSON.parse(raw);\n\n    var ss = SpreadsheetApp.getActiveSpreadsheet();\n    var summarySheet = ss.getSheetByName('Öğrenci Sonuçları') || ss.insertSheet('Öğrenci Sonuçları');\n    var detailSheet = ss.getSheetByName('Soru Bazlı Cevaplar') || ss.insertSheet('Soru Bazlı Cevaplar');\n\n    ensureHeaders_(summarySheet, [\n      'Tarih / Saat',\n      'Ad Soyad',\n      'Sınıf / Şube',\n      'Okul No',\n      'Toplam Puan (100)',\n      'Başarı Durumu',\n      'Modül 1: Başlarken (14)',\n      'Modül 2: CBS, AYDES & Etkinlik 1 (18)',\n      'Modül 3: Veri Aktarımı & Etkinlik 2 (12)',\n      'Modül 4: Performans Çalışması (18)',\n      'Modül 5: Ölçme & Değerlendirme 12 Soru (38)',\n      'Doğru Sayısı',\n      'Kısmi Doğru Sayısı',\n      'Yanlış / Boş Sayısı',\n      'Eksik Kazanımlar ve Hatalı Bölümler',\n      'Önerilen Tekrar Konuları',\n      'Performans & Öz Değerlendirme Özeti'\n    ]);\n\n    ensureHeaders_(detailSheet, [\n      'Tarih / Saat',\n      'Ad Soyad',\n      'Sınıf / Şube',\n      'Okul No',\n      'Modül',\n      'Görev / Soru',\n      'Kazanım',\n      'Alınan Puan',\n      'Tam Puan',\n      'Durum',\n      'Öğrencinin Verdiği Cevaplar (Tam Metin)',\n      'Özet Değerlendirme',\n      'Eksik / Düzeltme Notu'\n    ]);\n\n    var timestamp = payload.submittedAt || Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd HH:mm:ss');\n    var student = payload.student || {};\n    var scores = payload.scores || {};\n    var counts = payload.counts || {};\n\n    summarySheet.appendRow([\n      timestamp,\n      student.name || '',\n      student.className || '',\n      student.schoolNo || '',\n      Number(scores.total || 0),\n      payload.gradeLabel || '',\n      Number(scores.m1 || 0),\n      Number(scores.m2 || 0),\n      Number(scores.m3 || 0),\n      Number(scores.m4 || 0),\n      Number(scores.m5 || 0),\n      Number(counts.correct || 0),\n      Number(counts.partial || 0),\n      Number((counts.wrong || 0) + (counts.empty || 0)),\n      (payload.weakOutcomes || []).join(' | '),\n      (payload.recommendations || []).join(' | '),\n      payload.performanceSummary || ''\n    ]);\n\n    var items = payload.items || [];\n    if (items.length > 0) {\n      var rows = items.map(function(item) {\n        return [\n          timestamp,\n          student.name || '',\n          student.className || '',\n          student.schoolNo || '',\n          item.moduleTitle || '',\n          item.taskTitle || '',\n          item.outcome || '',\n          Number(item.earned || 0),\n          Number(item.max || 0),\n          item.statusLabel || '',\n          item.studentFullAnswer || '',\n          item.answerSummary || '',\n          item.feedback || ''\n        ];\n      });\n      var startRow = detailSheet.getLastRow() + 1;\n      detailSheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);\n    }\n\n    return ContentService\n      .createTextOutput(JSON.stringify({ status: 'success', timestamp: timestamp }))\n      .setMimeType(ContentService.MimeType.JSON);\n\n  } catch (err) {\n    return ContentService\n      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))\n      .setMimeType(ContentService.MimeType.JSON);\n  } finally {\n    lock.releaseLock();\n  }\n}\n\nfunction ensureHeaders_(sheet, headers) {\n  if (sheet.getLastRow() === 0) {\n    sheet.appendRow(headers);\n    sheet.getRange(1, 1, 1, headers.length)\n      .setFontWeight('bold')\n      .setBackground('#0f2b46')\n      .setFontColor('#ffffff');\n    sheet.setFrozenRows(1);\n  }\n}\n";

  // ===== js/config.js =====
/**
 * 10. Sınıf Coğrafya — 2. Ünite: Mekânsal Bilgi Teknolojileri
 * Yapılandırma ve Google E-Tablolar (Apps Script Web App) Bağlantısı
 */
const APP_CONFIG = {
  DEFAULT_APPS_SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwTqIVYNIe5XI0mhmK4TQ7O3dW6jHlTPhAxQF8o0Vz1GyTP0IekkEkBedJNa-bhbKk/exec",
  SPREADSHEET_URL: "https://docs.google.com/spreadsheets/d/16RtbP6acal86Of717HHWDF0hiLLulChIGc9awjeZkbs/edit",
  STORAGE_KEY: "mbt10_unite2_state_v1",
  WEBHOOK_STORAGE_KEY: "mbt10_unite2_webhook_url_v2"
};
function getActiveWebhookUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("sheet") || params.get("webhook");
    if (fromQuery && fromQuery.startsWith("https://")) {
      localStorage.setItem(APP_CONFIG.WEBHOOK_STORAGE_KEY, fromQuery);
      return fromQuery;
    }
    const saved = localStorage.getItem(APP_CONFIG.WEBHOOK_STORAGE_KEY);
    if (saved && saved.startsWith("https://")) return saved;
  } catch (_) {}
  return APP_CONFIG.DEFAULT_APPS_SCRIPT_URL || "";
}
function setActiveWebhookUrl(url) {
  const clean = (url || "").trim();
  try {
    if (clean) localStorage.setItem(APP_CONFIG.WEBHOOK_STORAGE_KEY, clean);
    else localStorage.removeItem(APP_CONFIG.WEBHOOK_STORAGE_KEY);
  } catch (_) {}
  return clean;
}

  // ===== js/data/unitData.js =====
/**
 * 10. Sınıf Coğrafya Ders Kitabı — 2. Ünite: Mekânsal Bilgi Teknolojileri (s. 28–45)
 * Toplam: 100 Puan (5 Modül · 18 İnteraktif Görev · 12 Orijinal Yüksek Çözünürlüklü Kitap Görseli)
 */
const MODULES = [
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
const TASKS = [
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

  // ===== js/maps/interactiveMaps.js =====
/**
 * 10. Sınıf Coğrafya — 2. Ünite: Orijinal Yüksek Çözünürlüklü Kitap Görselleri
 * Tüm görseller doğrudan 10. Sınıf Coğrafya Ders Kitabı PDF'inden değiştirilmeden çıkarılmıştır.
 */

function escXml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveMapSrc(file) {
  return (typeof window !== "undefined" && window.__EMBEDDED_MAPS__ && window.__EMBEDDED_MAPS__[file]) || `./assets/maps/${file}`;
}

// Orijinal kitap haritası / görseli + tam ekran büyütme butonu
function renderBookImage(file, alt, caption = "") {
  const src = resolveMapSrc(file);
  const zoomKey = `./assets/maps/${file}`;
  return `
    <div class="book-map-card">
      <div class="book-map-wrap">
        <img src="${src}" alt="${escXml(alt)}" class="book-map-img zoomable" data-zoom-src="${zoomKey}" data-zoom-alt="${escXml(alt)}" draggable="false" />
        <button type="button" class="zoom-fab" data-zoom-src="${zoomKey}" data-zoom-alt="${escXml(alt)}" title="Tam ekranda büyüt">🔍 Büyüt</button>
      </div>
      ${caption ? `<div class="book-map-caption">${escXml(caption)}</div>` : ""}
    </div>`;
}

/**
 * Etkileşimli Vektör Çizim Katmanı (Nokta, Çizgi, Alan)
 * Kitabın orijinal uydu görüntüsü (s30_uydu.jpg) veya öğrencinin yüklediği uydu görüntüsü
 * üzerine şeffaf vektör verileri (nokta, çizgi, alan) yerleştirir.
 */
function renderVectorStudio(ans, taskKind) {
  const points = ans.points || [];
  const lines = ans.lines || []; // [{ pts: [[x,y],[x,y]], label }]
  const areas = ans.areas || []; // [{ x, y, label }]
  const draftLine = ans.draftLine || null; // [x, y] first click of a line
  const activeTool = ans.tool || "nokta";
  const imgSrc = ans.customImage || resolveMapSrc("s30_uydu.jpg");
  const vw = 1000, vh = 641.4; // s30_uydu.jpg: 1584x1016

  const areasSvg = areas.map((a, i) => `
    <g class="map-clickable" data-vec-remove="areas:${i}" style="cursor:pointer">
      <rect x="${a.x - 52}" y="${a.y - 30}" width="104" height="60" rx="12" fill="rgba(22,163,74,0.38)" stroke="#15803d" stroke-width="3.2"/>
      <text x="${a.x}" y="${a.y + 5}" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" paint-order="stroke" stroke="#14532d" stroke-width="4">${escXml(a.label || "Alan")}</text>
      <title>Alan: ${escXml(a.label)} (Kaldırmak için tıklayın)</title>
    </g>`).join("");

  const linesSvg = lines.map((l, i) => {
    const [p1, p2] = l.pts;
    const mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
    return `
      <g class="map-clickable" data-vec-remove="lines:${i}" style="cursor:pointer">
        <line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="#0284c7" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="${p1[0]}" cy="${p1[1]}" r="6" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
        <circle cx="${p2[0]}" cy="${p2[1]}" r="6" fill="#ffffff" stroke="#0284c7" stroke-width="2.5"/>
        <text x="${mx}" y="${my - 10}" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" paint-order="stroke" stroke="#0c4a6e" stroke-width="4">${escXml(l.label || "Yol")}</text>
        <title>Çizgi: ${escXml(l.label)} (Kaldırmak için tıklayın)</title>
      </g>`;
  }).join("");

  const draftSvg = draftLine
    ? `<circle cx="${draftLine[0]}" cy="${draftLine[1]}" r="11" fill="#0284c7" stroke="#facc15" stroke-width="3.5"/>
       <text x="${draftLine[0]}" y="${draftLine[1] - 16}" text-anchor="middle" font-size="13" font-weight="800" fill="#facc15" paint-order="stroke" stroke="#0f2b46" stroke-width="3.5">Bitiş noktasına tıkla</text>`
    : "";

  const pointsSvg = points.map((p, i) => `
    <g class="map-clickable" data-vec-remove="points:${i}" style="cursor:pointer">
      <circle cx="${p.x}" cy="${p.y}" r="13" fill="#f97316" stroke="#ffffff" stroke-width="3"/>
      <text x="${p.x}" y="${p.y + 28}" text-anchor="middle" font-size="14" font-weight="800" fill="#ffffff" paint-order="stroke" stroke="#7c2d12" stroke-width="4">${escXml(p.label || "Nokta")}</text>
      <title>Nokta: ${escXml(p.label)} (Kaldırmak için tıklayın)</title>
    </g>`).join("");

  const legendOverlay = (taskKind === "performans" && ans.showLegend) ? `
    <g transform="translate(16, 16)">
      <rect x="0" y="0" width="206" height="114" rx="8" fill="rgba(255,255,255,0.93)" stroke="#0f2b46" stroke-width="1.6"/>
      <text x="12" y="24" font-size="15" font-weight="800" fill="#0f2b46">İşaretler (Lejant)</text>
      <circle cx="22" cy="46" r="7" fill="#f97316" stroke="#fff" stroke-width="1.5"/><text x="38" y="51" font-size="13" font-weight="700" fill="#0f2b46">Nokta (${points.length})</text>
      <line x1="12" y1="72" x2="32" y2="72" stroke="#0284c7" stroke-width="4.5"/><text x="38" y="77" font-size="13" font-weight="700" fill="#0f2b46">Çizgi (${lines.length})</text>
      <rect x="12" y="88" width="20" height="14" rx="3" fill="rgba(22,163,74,0.5)" stroke="#15803d" stroke-width="2"/><text x="38" y="100" font-size="13" font-weight="700" fill="#0f2b46">Alan (${areas.length})</text>
    </g>` : "";

  const northOverlay = (taskKind === "performans" && ans.showNorth) ? `
    <g transform="translate(946, 52)">
      <circle cx="0" cy="0" r="28" fill="rgba(255,255,255,0.92)" stroke="#0f2b46" stroke-width="1.6"/>
      <text x="0" y="-12" text-anchor="middle" font-size="13" font-weight="800" fill="#0f2b46">K</text>
      <polygon points="0,-10 9,14 0,8" fill="#dc2626" stroke="#0f2b46" stroke-width="1"/>
      <polygon points="0,-10 -9,14 0,8" fill="#ffffff" stroke="#0f2b46" stroke-width="1"/>
    </g>` : "";

  return `
    <div class="book-map-wrap">
      <img src="${imgSrc}" alt="Uydu Görüntüsü — Vektör Harita Çalışma Alanı" class="book-map-img" draggable="false" />
      <svg viewBox="0 0 ${vw} ${vh}" class="book-map-overlay" data-vec-canvas="${taskKind}" style="cursor:crosshair">
        ${areasSvg}${linesSvg}${draftSvg}${pointsSvg}${legendOverlay}${northOverlay}
      </svg>
    </div>`;
}

  // ===== js/grading.js =====
/**
 * 10. Sınıf Coğrafya — 2. Ünite: 100 Puanlık Değerlendirme Motoru
 * Her görev için puan, doğru/kısmi/yanlış/boş durumu, öğrencinin TAM CEVABI ve eksik kazanım analizi üretir.
 */

function trNorm(str) {
  return String(str || "").toLocaleLowerCase("tr-TR").trim();
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function scoreOpenText(text, keywords, maxPts, minLen = 16) {
  const clean = trNorm(text);
  if (!clean) return { pts: 0, hits: [], empty: true };
  const hits = keywords.filter(k => clean.includes(trNorm(k)));
  if (clean.length < minLen && hits.length === 0) return { pts: 0, hits: [], empty: false };
  const ratio = Math.min(1, hits.length >= 3 ? 1 : hits.length === 2 ? 0.85 : hits.length === 1 ? 0.6 : clean.length >= 35 ? 0.45 : 0.25);
  return { pts: round2(maxPts * ratio), hits, empty: false };
}

function classifyStatus(earned, max, isEmpty) {
  if (isEmpty) return { status: "empty", statusLabel: "Boş" };
  const ratio = max > 0 ? earned / max : 0;
  if (ratio >= 0.85) return { status: "correct", statusLabel: "Doğru" };
  if (ratio >= 0.35) return { status: "partial", statusLabel: "Kısmi Doğru" };
  return { status: "wrong", statusLabel: "Yanlış" };
}

const SYM_TR = { nokta: "Nokta", cizgi: "Çizgi", alan: "Alan", yok: "Yok", mekansal_degil: "Mekânsal Olmayan" };
function evaluateTask(task, ans = {}) {
  let earned = 0;
  let isEmpty = true;
  let summaryParts = [];
  let fullAnswerParts = [];
  let feedbackParts = [];

  switch (task.type) {
    case "baslarken_kroki": {
      const points = ans.points || [];
      const lines = ans.lines || [];
      const areas = ans.areas || [];
      if (points.length || lines.length || areas.length || ans.legNokta || ans.legCizgi || ans.legAlan) isEmpty = false;

      // Vector sketch: 3 pts (1 pt each for point, line, area placed) + 1 pt legend labels = 4 pts
      const drawPts = (points.length > 0 ? 1 : 0) + (lines.length > 0 ? 1 : 0) + (areas.length > 0 ? 1 : 0);
      const legCount = [ans.legNokta, ans.legCizgi, ans.legAlan].filter(v => trNorm(v).length >= 3).length;
      const legPts = (legCount / 3) * 1;

      // Table classification (6 items) = 4 pts
      let tblOk = 0;
      const tblLog = [];
      task.tableItems.forEach(it => {
        if (ans[it.id]) isEmpty = false;
        if (ans[it.id] === it.correct) tblOk++;
        tblLog.push(`${it.name.split(" (")[0]}: ${SYM_TR[ans[it.id]] || "Boş"}`);
      });
      const tblPts = (tblOk / task.tableItems.length) * 4;

      earned = drawPts + legPts + tblPts;
      summaryParts.push(`Kroki (N:${points.length}, Ç:${lines.length}, A:${areas.length}), Lejant: ${legCount}/3, Tablo: ${tblOk}/6`);
      fullAnswerParts.push(`Kroki Sembolleri -> Nokta(${points.length}), Çizgi(${lines.length}), Alan(${areas.length}) | Lejant: [Nokta: ${ans.legNokta || "-"}, Çizgi: ${ans.legCizgi || "-"}, Alan: ${ans.legAlan || "-"}] | Tablo: ${tblLog.join("; ")}`);
      if (drawPts < 3) feedbackParts.push("Uydu görüntüsü üzerinde nokta, çizgi ve alan sembollerinin her üçünden de en az birer örnek işaretleyiniz.");
      if (legCount < 3) feedbackParts.push("Kroki lejantındaki nokta, çizgi ve alan açıklamalarını doldurunuz.");
      if (tblOk < 6) feedbackParts.push("Yapılar Nokta, cadde/sokaklar Çizgi, park/spor tesisi/pazar yeri Alan sembolüyle gösterilir.");
      break;
    }

    case "konuya_baslarken": {
      let ok = 0;
      const mLog = [];
      task.matches.forEach(m => {
        if (ans[m.id]) isEmpty = false;
        if (ans[m.id] === m.correct) ok++;
        const lbl = task.matchOptions.find(o => o.id === ans[m.id])?.label.split(" — ")[0] || "Boş";
        mLog.push(`${m.label.split(" ")[1]}: ${lbl}`);
      });
      const q2 = scoreOpenText(ans.q2Open, task.q2Keywords, 1.5, 14);
      const q3 = scoreOpenText(ans.q3Open, task.q3Keywords, 1.5, 14);
      if (!q2.empty || !q3.empty) isEmpty = false;
      earned = (ok / 3) * 3 + q2.pts + q3.pts;
      summaryParts.push(`Harita eşleştirme: ${ok}/3, S2: ${q2.pts}/1.5, S3: ${q3.pts}/1.5`);
      fullAnswerParts.push(`Eşleştirme: ${mLog.join("; ")} | S2(Amaç): ${ans.q2Open || "-"} | S3(Kolaylık): ${ans.q3Open || "-"}`);
      if (ok < 3) feedbackParts.push("Sıcaklık/yağış → İklim, Elektrik dağıtım → Enerji, UNESCO → Kültürel miras olarak eşleştirilmelidir.");
      if (q2.pts < 1 || q3.pts < 1) feedbackParts.push("Haritaların kullanım amaçlarını (tarım, enerji, turizm) ve günlük kolaylıklarını detaylandırınız.");
      break;
    }

    case "aydes_app": {
      let mainOk = 0, modOk = 0;
      const logs = [];
      task.mainComponents.forEach((c, i) => {
        if (ans[c.id]) isEmpty = false;
        if (ans[c.id] === c.correct) mainOk++;
        logs.push(`Bileşen${i + 1}:${ans[c.id] || "-"}`);
      });
      task.moduleChecks.forEach(m => {
        if (ans[m.id]) isEmpty = false;
        if (ans[m.id] === m.correct) modOk++;
        logs.push(`${m.name}:${ans[m.id] || "-"}`);
      });
      earned = (mainOk / 3) * 3.5 + (modOk / 5) * 4.5;
      summaryParts.push(`AYDES 3 ana bileşen: ${mainOk}/3, Alt modüller: ${modOk}/5`);
      fullAnswerParts.push(logs.join(" | "));
      if (mainOk < 3) feedbackParts.push("AYDES 3 ana bileşeni: TAMP koordinasyonu → Olay Komuta, CBS sorgu/analiz → Mekânsal Bilgi Sistemi, afet sonrası hasar/hak sahipliği → İyileştirme Sistemi.");
      if (modOk < 5) feedbackParts.push("Sayfa 34–35'teki MBS alt bileşenleri ve modüller şemasını tekrar inceleyiniz.");
      break;
    }

    case "etkinlik1_mbt": {
      let mapOk = 0;
      const mLogs = [];
      task.fiveMaps.forEach((m, i) => {
        if (ans[m.id]) isEmpty = false;
        if (ans[m.id] === m.correct) mapOk++;
        mLogs.push(`H${i + 1}:${ans[m.id] || "-"}`);
      });
      const q1 = scoreOpenText(ans.q1Open, task.q1Keywords, 2, 14);
      const q2 = scoreOpenText(ans.q2Open, task.q2Keywords, 2, 14);
      const q3 = scoreOpenText(ans.q3Open, task.q3Keywords, 2, 14);
      if (!q1.empty || !q2.empty || !q3.empty) isEmpty = false;
      earned = (mapOk / 5) * 4 + q1.pts + q2.pts + q3.pts;
      summaryParts.push(`5 Harita sınıflandırma: ${mapOk}/5, Değerlendirme S1–S3: ${round2(q1.pts + q2.pts + q3.pts)}/6`);
      fullAnswerParts.push(`Sınıflandırma: ${mLogs.join(", ")} | S1(Kolaylık): ${ans.q1Open || "-"} | S2(Yeni Uygulama): ${ans.q2Open || "-"} | S3(Veri Güvenliği): ${ans.q3Open || "-"}`);
      if (mapOk < 5) feedbackParts.push("Gümüşhane & İstanbul → Afet Yönetimi, Fiziki → Yer Şekilleri/Arazi, Nükleer Santral → Risk/Güvenlik, Yağış → İklim/Su Kaynakları.");
      if (q3.pts < 1.3) feedbackParts.push("3. soruda konum verilerinin izinsiz paylaşımının gizlilik riski oluşturabileceğini ve bilinçli/güvenli kullanım gerektiğini açıklayınız.");
      break;
    }

    case "etkinlik2_harita": {
      let clsOk = 0;
      const cLogs = [];
      task.dataClassify.forEach((d, i) => {
        if (ans[d.id]) isEmpty = false;
        if (ans[d.id] === d.correct) clsOk++;
        cLogs.push(`V${i + 1}:${SYM_TR[ans[d.id]] || "-"}`);
      });
      let clFilled = 0, clYes = 0;
      const clLogs = [];
      task.checklistItems.forEach((c, i) => {
        if (ans[c.id]) { isEmpty = false; clFilled++; if (ans[c.id] === "evet") clYes++; }
        clLogs.push(`M${i + 1}:${ans[c.id] || "-"}`);
      });
      const planRes = scoreOpenText(ans.planNote, ["amaç", "nokta", "çizgi", "alan", "harita", "çevre", "okul", "park", "yol", "veri", "sembol", "dijital"], 2, 16);
      if (!planRes.empty) isEmpty = false;
      // 8 classify = 8 pts, checklist filled = 2 pts, plan = 2 pts => 12 pts
      earned = (clsOk / 8) * 8 + (clFilled / 6) * 2 + planRes.pts;
      summaryParts.push(`Veri tasnifi: ${clsOk}/8, Kontrol Listesi: ${clFilled}/6 (Evet:${clYes}), Plan: ${planRes.pts}/2`);
      fullAnswerParts.push(`Tasnif: ${cLogs.join(", ")} | Kontrol: ${clLogs.join(", ")} | Plan: ${ans.planNote || "-"}`);
      if (clsOk < 8) feedbackParts.push("Okul/durak → Nokta; yol/akarsu → Çizgi; park/orman/tarla → Alan; sayı/ad/telefon gibi tanıtıcı özellikler → Mekânsal Olmayan Veridir.");
      if (clFilled < 6) feedbackParts.push("Sayfa 38'deki Kontrol Listesinin tüm 6 maddesini işaretleyiniz.");
      break;
    }

    case "performans_harita": {
      const points = ans.points || [];
      const lines = ans.lines || [];
      const areas = ans.areas || [];
      const purpose = (ans.purpose || "").trim();
      const title = (ans.title || "").trim();
      const dailyBenefit = (ans.dailyBenefit || "").trim();
      if (points.length || lines.length || areas.length || purpose || title || dailyBenefit || ans.refl1 || ans.refl2 || ans.refl3) isEmpty = false;

      // Aligned with s.39 Analitik Dereceli Puanlama Anahtarı (100% -> 14 pts) + s.40 Öz Değerlendirme (4 pts) = 18 pts
      // 1. Amaca Uygunluk (20% -> 3.0 pts)
      const c1 = (title.length >= 4 ? 1.2 : 0) + (purpose.length >= 16 ? 1.8 : purpose.length >= 6 ? 0.9 : 0);
      // 2. Mekânsal Verilerin Yeterliliği (30% -> 4.2 pts): min 2 points, 1 line, 1 area
      const totalVec = points.length + lines.length + areas.length;
      const c2 = (points.length >= 2 ? 1.4 : points.length * 0.7) + (lines.length >= 1 ? 1.4 : 0) + (areas.length >= 1 ? 1.4 : 0);
      // 3. Yöntem & Araç Gereç Uygunluğu (30% -> 3.8 pts): using all 3 vector types + legend/north/coords toggles
      const typesUsed = (points.length > 0 ? 1 : 0) + (lines.length > 0 ? 1 : 0) + (areas.length > 0 ? 1 : 0);
      const elems = (ans.showLegend ? 1 : 0) + (ans.showNorth ? 1 : 0);
      const c3 = (typesUsed / 3) * 2.6 + (elems / 2) * 1.2;
      // 4. Günlük Hayatta Kullanım (20% -> 3.0 pts)
      const c4Res = scoreOpenText(dailyBenefit, ["günlük", "kolay", "ulaşım", "acil", "afet", "okul", "park", "hastane", "planlama", "yön", "rota", "hızlı", "bilgi", "çevre", "hizmet"], 3.0, 20);
      // 5. Öz Değerlendirme Formu (s.40 -> 4.0 pts)
      let seFilled = 0;
      const seLogs = [];
      task.selfEvalItems.forEach((it, i) => {
        if (ans[it.id]) { isEmpty = false; seFilled++; }
        seLogs.push(`ÖD${i + 1}:${ans[it.id] || "-"}`);
      });
      const reflFilled = [ans.refl1, ans.refl2, ans.refl3].filter(v => trNorm(v).length >= 8).length;
      const c5 = (seFilled / 5) * 2.0 + (reflFilled / 3) * 2.0;

      earned = c1 + c2 + c3 + c4Res.pts + c5;
      summaryParts.push(`Başlık:${title || "-"} | Vektör(N:${points.length}, Ç:${lines.length}, A:${areas.length}) | Rubrik:${round2(c1 + c2 + c3 + c4Res.pts)}/14 | Öz Değ.:${round2(c5)}/4`);
      fullAnswerParts.push(`Başlık: ${title || "-"} | Amaç: ${purpose || "-"} | Vektörler(${totalVec}): Nokta[${points.map(p => p.label).join(",")}], Çizgi[${lines.map(l => l.label).join(",")}], Alan[${areas.map(a => a.label).join(",")}] | Günlük Fayda: ${dailyBenefit || "-"} | Öz Değ.: ${seLogs.join(",")} | Öğrendiklerim: ${ans.refl1 || "-"} | Zorlandıklarım: ${ans.refl2 || "-"} | Yeniden Yapsam: ${ans.refl3 || "-"}`);
      if (c1 < 2.5) feedbackParts.push("Haritanıza açıklayıcı bir başlık ve amaç yazınız.");
      if (c2 < 4) feedbackParts.push("Uydu görüntüsü üzerinde en az 2 Nokta, 1 Çizgi ve 1 Alan vektör verisi oluşturunuz.");
      if (elems < 2) feedbackParts.push("Lejant ve Yön Oku bileşenlerini etkinleştiriniz.");
      if (c4Res.pts < 2) feedbackParts.push("Haritanızın günlük hayatta sağlayacağı kolaylıkları açıklayınız.");
      if (seFilled < 5 || reflFilled < 3) feedbackParts.push("Sayfa 40'taki Öz Değerlendirme Formunun 5 ölçütünü ve 3 yansıtma kutusunu tamamlayınız.");
      break;
    }

    case "exam_q1": {
      let ok = 0;
      const logs = [];
      task.rows.forEach(r => {
        if (ans[r.id]) isEmpty = false;
        if (ans[r.id] === r.correct) ok++;
        logs.push(`${r.label}:${ans[r.id] || "-"}`);
      });
      earned = (ok / task.rows.length) * task.maxPoints;
      summaryParts.push(`Eşleştirme: ${ok}/5 doğru`);
      fullAnswerParts.push(logs.join(" | "));
      if (ok < 5) feedbackParts.push("Doğru eşleştirme: Ulaşım→A, Hava durumu→Yok, Sağlık→B, Afet toplanma→Yok, Arazi sorgulama→C.");
      break;
    }

    case "exam_open": {
      const openRes = scoreOpenText(ans.text, task.keywords, task.maxPoints, 16);
      if (!openRes.empty) isEmpty = false;
      earned = openRes.pts;
      summaryParts.push(`Açık uçlu değerlendirme: ${openRes.pts}/${task.maxPoints} (Eşleşen kavram: ${openRes.hits.length})`);
      fullAnswerParts.push(ans.text || "(Boş)");
      if (openRes.pts < task.maxPoints * 0.8) feedbackParts.push(`Yanıtınızda temel coğrafi kavramları (${task.keywords.slice(0, 6).join(", ")} vb.) daha açık biçimde vurgulayın.`);
      break;
    }

    case "exam_q3": {
      const picked = ans.checks || [];
      if (picked.length || ans.text) isEmpty = false;
      const correctIds = task.examples.filter(e => e.correct).map(e => e.id);
      const right = picked.filter(id => correctIds.includes(id)).length;
      const wrong = picked.filter(id => !correctIds.includes(id)).length;
      const chkPts = Math.max(0, (right - wrong * 0.5) / correctIds.length) * 1.8;
      const openRes = scoreOpenText(ans.text, task.keywords, 1.2, 12);
      earned = chkPts + openRes.pts;
      summaryParts.push(`Örnek seçimi: ${right}/4 (yanlış:${wrong}), Kendi örneği: ${openRes.pts}/1.2`);
      fullAnswerParts.push(`Seçilenler: ${picked.join(",")} | Öğrenci Örnekleri: ${ans.text || "-"}`);
      if (right < 4 || wrong > 0) feedbackParts.push("Navigasyon, e-Devlet/AFAD toplanma alanı, HGM Küre/MGM ve kargo-teslimat uygulamaları CBS tabanlıdır.");
      break;
    }

    case "exam_q4": {
      let ok = 0;
      const logs = [];
      task.rows.forEach(r => {
        const h1 = !!ans[`${r.id}_h1`];
        const h2 = !!ans[`${r.id}_h2`];
        if (h1 || h2) isEmpty = false;
        // For Yerleşme alanı sınırları, accept H1-only (exact) or H1+H2 (since H2 has İlçe Sınırı)
        const exact = (h1 === r.expectH1 && h2 === r.expectH2);
        const altOk = (r.id === "d5" && h1 && h2);
        if (exact || altOk) ok++;
        logs.push(`${r.label}:[${h1 ? "1.Harita" : ""}${h1 && h2 ? "+" : ""}${h2 ? "2.Harita" : ""}${!h1 && !h2 ? "Boş" : ""}]`);
      });
      earned = (ok / task.rows.length) * task.maxPoints;
      summaryParts.push(`Harita tespiti: ${ok}/6 doğru`);
      fullAnswerParts.push(logs.join(" | "));
      if (ok < 6) feedbackParts.push("Yerleşmeler: Her iki haritada; Nüfus & Yerleşme alanı sınırları: 1. Haritada; Kara yolu, Demir yolu & İstasyon: 2. Haritada yer alır.");
      break;
    }

    case "exam_q5": {
      let cellOk = 0;
      const totalCells = task.rows.length * 2;
      const logs = [];
      task.rows.forEach(r => {
        const v1 = ans[`${r.id}_h1`];
        const v2 = ans[`${r.id}_h2`];
        if (v1 || v2) isEmpty = false;
        if (r.h1Accept.includes(v1)) cellOk++;
        if (r.h2Accept.includes(v2)) cellOk++;
        logs.push(`${r.label}:(H1=${SYM_TR[v1] || "-"}, H2=${SYM_TR[v2] || "-"})`);
      });
      earned = (cellOk / totalCells) * task.maxPoints;
      summaryParts.push(`Sembol tablosu: ${cellOk}/${totalCells} hücre doğru`);
      fullAnswerParts.push(logs.join(" | "));
      if (cellOk < totalCells) feedbackParts.push("1. Haritada Yerleşmeler=Nokta, Nüfus=Alan, Sınırlar=Çizgi/Alan; 2. Haritada Yerleşmeler=Nokta, Kara/Demir yolu=Çizgi, İstasyon=Nokta.");
      break;
    }

    case "exam_q6": {
      if (ans.mcq !== undefined || ans.text) isEmpty = false;
      const mcqOk = Number(ans.mcq) === task.correctMcq;
      const openRes = scoreOpenText(ans.text, task.keywords, 1.5, 14);
      earned = (mcqOk ? 1.5 : 0) + openRes.pts;
      summaryParts.push(`Temel neden: ${mcqOk ? "Doğru" : "Hatalı/Boş"}, Açıklama: ${openRes.pts}/1.5`);
      fullAnswerParts.push(`Seçenek:${ans.mcq ?? "-"} | Açıklama: ${ans.text || "-"}`);
      if (!mcqOk || openRes.pts < 1) feedbackParts.push("İki haritanın kullanım amaçları ve konuları (nüfus vs. ulaşım) farklı olduğu için farklı mekânsal veriler seçilmiştir.");
      break;
    }

    case "exam_q7": {
      const r1 = scoreOpenText(ans.h1Text, task.h1Keywords, 1.5, 14);
      const r2 = scoreOpenText(ans.h2Text, task.h2Keywords, 1.5, 14);
      if (!r1.empty || !r2.empty) isEmpty = false;
      earned = r1.pts + r2.pts;
      summaryParts.push(`1. Harita (Nüfus): ${r1.pts}/1.5, 2. Harita (Ulaşım): ${r2.pts}/1.5`);
      fullAnswerParts.push(`1. Harita: ${ans.h1Text || "-"} | 2. Harita: ${ans.h2Text || "-"}`);
      if (r1.pts < 1 || r2.pts < 1) feedbackParts.push("1. Harita okul/hastane/belediye yatırım ve nüfus planlamasında; 2. Harita seyahat, rota, lojistik ve taşımacılıkta kullanılır.");
      break;
    }

    case "exam_q8": {
      const picked = ans.checks || [];
      if (picked.length || ans.text) isEmpty = false;
      const correctIds = task.checks.filter(c => c.correct).map(c => c.id);
      const right = picked.filter(id => correctIds.includes(id)).length;
      const wrong = picked.filter(id => !correctIds.includes(id)).length;
      const chkPts = Math.max(0, (right - wrong * 0.6) / correctIds.length) * 1.2;
      const openRes = scoreOpenText(ans.text, task.keywords, 0.8, 10);
      earned = chkPts + openRes.pts;
      summaryParts.push(`Kullanım alanları: ${right}/3 doğru (yanlış:${wrong}), Açıklama: ${openRes.pts}/0.8`);
      fullAnswerParts.push(`Seçilenler:${picked.join(",")} | Açıklama: ${ans.text || "-"}`);
      if (right < 3 || wrong > 0) feedbackParts.push("Toprak haritası tarım, ormancılık, erozyonla mücadele, arazi kullanımı ve havza/yerleşim planlamasında kullanılır.");
      break;
    }

    case "exam_q10": {
      let ok = 0;
      const logs = [];
      task.rows.forEach(r => {
        if (ans[r.id]) isEmpty = false;
        if (r.accept.includes(ans[r.id])) ok++;
        logs.push(`${r.label}:${SYM_TR[ans[r.id]] || "-"}`);
      });
      earned = (ok / task.rows.length) * task.maxPoints;
      summaryParts.push(`Banaz sembol tablosu: ${ok}/4 doğru`);
      fullAnswerParts.push(logs.join(" | "));
      if (ok < 4) feedbackParts.push("Toprak türleri→Alan, Yerleşme alanları→Alan (veya Nokta), Akarsular→Çizgi, Göletler→Alan.");
      break;
    }

    case "exam_q12": {
      let ok = 0;
      const logs = [];
      const missed = [];
      task.statements.forEach((st, i) => {
        if (ans[st.id]) isEmpty = false;
        if (ans[st.id] === st.correct) ok++;
        else missed.push(`${i + 1}. madde (${st.correct === "evet" ? "Evet" : "Hayır"})`);
        logs.push(`M${i + 1}:${ans[st.id] || "-"}`);
      });
      earned = (ok / task.statements.length) * task.maxPoints;
      summaryParts.push(`Topoğrafya kontrol listesi: ${ok}/5 doğru`);
      fullAnswerParts.push(logs.join(" | "));
      if (missed.length) feedbackParts.push(`Düzeltilecek maddeler: ${missed.join(", ")}. (Akarsu çizgi, gölet alan; ulaşım yolları çizgi sembolüdür.)`);
      break;
    }
  }

  earned = round2(Math.min(task.maxPoints, Math.max(0, earned)));
  const { status, statusLabel } = classifyStatus(earned, task.maxPoints, isEmpty);

  return {
    taskId: task.id,
    moduleId: task.moduleId,
    taskTitle: task.title,
    outcome: task.outcome,
    recommendation: task.recommendation,
    earned,
    max: task.maxPoints,
    status,
    statusLabel,
    studentFullAnswer: fullAnswerParts.join(" | "),
    answerSummary: summaryParts.join(" · "),
    feedback: feedbackParts.length ? feedbackParts.join(" ") : "Tebrikler! Tüm kriterleri eksiksiz tamamladınız."
  };
}
function evaluateAll(answersByTask) {
  const items = TASKS.map(t => {
    const res = evaluateTask(t, answersByTask[t.id] || {});
    const mod = MODULES.find(m => m.id === t.moduleId);
    return { ...res, moduleTitle: mod ? mod.title : t.moduleId };
  });

  const moduleScores = {};
  MODULES.forEach(m => {
    const mItems = items.filter(i => i.moduleId === m.id);
    moduleScores[m.id] = round2(mItems.reduce((s, x) => s + x.earned, 0));
  });

  const total = round2(items.reduce((s, x) => s + x.earned, 0));
  const counts = {
    correct: items.filter(i => i.status === "correct").length,
    partial: items.filter(i => i.status === "partial").length,
    wrong: items.filter(i => i.status === "wrong").length,
    empty: items.filter(i => i.status === "empty").length
  };

  let gradeLabel = "Geliştirilmeli";
  let gradeColor = "#dc2626";
  if (total >= 85) { gradeLabel = "Pekiyi (Çok İyi)"; gradeColor = "#059669"; }
  else if (total >= 70) { gradeLabel = "İyi"; gradeColor = "#0e7490"; }
  else if (total >= 50) { gradeLabel = "Orta (Geçer)"; gradeColor = "#d97706"; }

  const weakItems = items.filter(i => i.status !== "correct");
  const weakOutcomes = weakItems.map(i => `${i.taskTitle} (${i.earned}/${i.max}): ${i.outcome}`);
  const recommendations = [...new Set(weakItems.map(i => i.recommendation))];
  const perfItem = items.find(i => i.taskId === "g6_performans");

  return {
    total,
    gradeLabel,
    gradeColor,
    scores: {
      total,
      m1: moduleScores.m1 || 0,
      m2: moduleScores.m2 || 0,
      m3: moduleScores.m3 || 0,
      m4: moduleScores.m4 || 0,
      m5: moduleScores.m5 || 0
    },
    counts,
    items,
    weakOutcomes,
    recommendations,
    performanceSummary: perfItem ? perfItem.answerSummary : ""
  };
}

  // ===== js/sheets.js =====
/**
 * 10. Sınıf Coğrafya — 2. Ünite: Google E-Tablolar Canlı Gönderim & CSV Dışa Aktarma
 * Hem 100 puanlık sonuçları hem de öğrencinin verdiği TÜM cevapları anlık gönderir.
 */
function buildSubmissionPayload(student, evaluation) {
  const now = new Date();
  const submittedAt = now.toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });

  return {
    submittedAt,
    student: {
      name: (student.name || "").trim(),
      className: (student.className || "").trim(),
      schoolNo: (student.schoolNo || "").trim()
    },
    gradeLabel: evaluation.gradeLabel,
    scores: evaluation.scores,
    counts: evaluation.counts,
    weakOutcomes: evaluation.weakOutcomes,
    recommendations: evaluation.recommendations,
    performanceSummary: evaluation.performanceSummary,
    items: evaluation.items.map(i => ({
      moduleTitle: i.moduleTitle,
      taskTitle: i.taskTitle,
      outcome: i.outcome,
      earned: i.earned,
      max: i.max,
      statusLabel: i.statusLabel,
      studentFullAnswer: i.studentFullAnswer || "",
      answerSummary: i.answerSummary,
      feedback: i.feedback
    }))
  };
}
async function submitToGoogleSheets(student, evaluation) {
  const webhookUrl = getActiveWebhookUrl();
  if (!webhookUrl) {
    return {
      ok: false,
      reason: "NO_URL",
      message: "Google E-Tablo Web Uygulaması URL'si henüz tanımlanmamış. Üstteki ⚙️ E-Tablo butonundan URL ekleyin veya raporu CSV olarak indirin."
    };
  }

  const payload = buildSubmissionPayload(student, evaluation);

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      mode: "cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    if (response.ok) {
      let data = null;
      try { data = await response.json(); } catch (_) {}
      return {
        ok: true,
        message: "Sonuçlarınız ve tüm cevaplarınız Google E-Tabloya anlık olarak kaydedildi!",
        data
      };
    }
    throw new Error(`HTTP ${response.status}`);
  } catch (_) {
    try {
      await fetch(webhookUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload)
      });
      return {
        ok: true,
        fallback: true,
        message: "Sonuçlarınız ve cevaplarınız Google E-Tabloya gönderildi! Öğretmeniniz e-tablo ekranında anlık görebilir."
      };
    } catch (err2) {
      return {
        ok: false,
        reason: "NETWORK",
        message: `Gönderim sırasında ağ hatası oluştu (${err2.message}). İnternet bağlantınızı kontrol edin veya CSV indirin.`
      };
    }
  }
}
function exportEvaluationCsv(student, evaluation) {
  const payload = buildSubmissionPayload(student, evaluation);
  const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  const lines = [
    ["Tarih", "Ad Soyad", "Sınıf", "Okul No", "Modül", "Görev / Soru", "Kazanım", "Alınan Puan", "Tam Puan", "Durum", "Öğrencinin Verdiği Cevaplar", "Özet", "Eksik / Geri Bildirim"].map(esc).join(";")
  ];

  payload.items.forEach(i => {
    lines.push([
      payload.submittedAt,
      payload.student.name,
      payload.student.className,
      payload.student.schoolNo,
      i.moduleTitle,
      i.taskTitle,
      i.outcome,
      String(i.earned).replace(".", ","),
      String(i.max).replace(".", ","),
      i.statusLabel,
      i.studentFullAnswer,
      i.answerSummary,
      i.feedback
    ].map(esc).join(";"));
  });

  lines.push("");
  lines.push(["GENEL TOPLAM", payload.student.name, payload.student.className, payload.student.schoolNo, "", "TOPLAM PUAN", payload.gradeLabel, String(payload.scores.total).replace(".", ","), "100", `Doğru:${payload.counts.correct} Kısmi:${payload.counts.partial} Yanlış/Boş:${payload.counts.wrong + payload.counts.empty}`, "", "", payload.recommendations.join(" | ")].map(esc).join(";"));

  const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const safeName = (student.name || "ogrenci").replace(/[^a-zA-Z0-9ğüşıöçĞÜŞİÖÇ_-]/g, "_");
  a.href = url;
  a.download = `10Sinif_Unite2_Sonuc_${safeName}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

  // ===== js/app.js =====
/**
 * 10. Sınıf Coğrafya — 2. Ünite: Mekânsal Bilgi Teknolojileri
 * Ana Uygulama Denetleyicisi
 * Telif: Harun İNALCIK · Alvarlıefe Anadolu Lisesi Coğrafya Öğrenim Teknolojileri
 */





const defaultState = () => ({
  student: { name: "", className: "", schoolNo: "" },
  started: false,
  currentView: "task",
  currentTaskId: TASKS[0].id,
  answers: {},
  checkedTasks: {},
  lastSubmitMsg: ""
});

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch (_) {}
  return defaultState();
}

function saveState() {
  try { localStorage.setItem(APP_CONFIG.STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
}

function getAns(taskId) {
  if (!state.answers[taskId]) state.answers[taskId] = {};
  return state.answers[taskId];
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// DOM Refs
const elWelcome = document.getElementById("welcomeScreen");
const elShell = document.getElementById("appShell");
const elSidebar = document.getElementById("sidebar");
const elSidebarNav = document.getElementById("sidebarNav");
const elTaskContainer = document.getElementById("taskContainer");
const elProgressText = document.getElementById("progressText");
const elProgressFill = document.getElementById("progressFill");
const elLiveScore = document.getElementById("liveScoreBadge");
const elStudentPill = document.getElementById("studentPill");
const elStudentPillText = document.getElementById("studentPillText");
const elWebhookBanner = document.getElementById("webhookStatusBanner");
const elModal = document.getElementById("teacherModal");
const elZoomModal = document.getElementById("zoomModal");

function init() {
  getActiveWebhookUrl();
  bindGlobalEvents();

  if (state.student.name) {
    document.getElementById("inputName").value = state.student.name;
    document.getElementById("inputClass").value = state.student.className;
    document.getElementById("inputSchoolNo").value = state.student.schoolNo;
    document.getElementById("btnResumeDemo").classList.remove("hidden");
  }

  updateWebhookBanner();
  if (state.started && state.student.name) showApp();
  else showWelcome();
}

function updateWebhookBanner() {
  const url = getActiveWebhookUrl();
  if (url) {
    elWebhookBanner.className = "status-banner ok";
    elWebhookBanner.innerHTML = "✅ Google E-Tablolar bağlantısı aktif. Sonuçlarınız ve tüm cevaplarınız anlık olarak öğretmeninizin tablosuna aktarılacaktır.";
  } else {
    elWebhookBanner.className = "status-banner warn";
    elWebhookBanner.innerHTML = "ℹ️ Google E-Tablo bağlantısı için sağ üstteki <strong>⚙️ E-Tablo</strong> butonundan Apps Script URL'sini kaydedebilirsiniz (veya sonuçları CSV indirebilirsiniz).";
  }
}

function showWelcome() {
  elWelcome.classList.remove("hidden");
  elShell.classList.add("hidden");
  updateWebhookBanner();
  updateTopbar();
}

function showApp() {
  state.started = true;
  saveState();
  elWelcome.classList.add("hidden");
  elShell.classList.remove("hidden");
  elStudentPill.classList.remove("hidden");
  elStudentPillText.textContent = `${state.student.name} · ${state.student.className} (#${state.student.schoolNo})`;
  renderAll();
}

function renderAll() {
  updateTopbar();
  renderSidebar();
  if (state.currentView === "summary") renderSummaryView();
  else renderCurrentTask();
}

function updateTopbar() {
  const ev = evaluateAll(state.answers);
  const done = ev.items.filter(i => i.status !== "empty").length;
  elProgressText.textContent = `Tamamlanan: ${done} / ${TASKS.length} Görev`;
  elProgressFill.style.width = `${Math.round((done / TASKS.length) * 100)}%`;
  elLiveScore.textContent = `Anlık Puan: ${ev.total} / 100`;
}

function renderSidebar() {
  const ev = evaluateAll(state.answers);
  const byId = Object.fromEntries(ev.items.map(i => [i.taskId, i]));

  let html = "";
  MODULES.forEach(mod => {
    const mTasks = TASKS.filter(t => t.moduleId === mod.id);
    const mEarned = ev.scores[mod.id] || 0;
    html += `
      <div class="mod-group">
        <div class="mod-header" style="border-left: 4px solid ${mod.color}">
          <span>${esc(mod.shortTitle)}</span>
          <span>${mEarned}/${mod.maxPoints}</span>
        </div>
        ${mTasks.map(t => {
          const r = byId[t.id];
          const isAct = state.currentView === "task" && state.currentTaskId === t.id;
          return `
            <button class="nav-item ${isAct ? "active" : ""}" data-nav-task="${t.id}">
              <span class="nav-dot ${r.status}"></span>
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(t.title)}</span>
              <span class="nav-pts">${r.status === "empty" ? `${t.maxPoints}p` : `${r.earned}/${t.maxPoints}`}</span>
            </button>`;
        }).join("")}
      </div>`;
  });

  html += `
    <div style="margin-top:16px;padding:0 4px;">
      <button class="btn btn-primary" style="width:100%;" data-nav-summary="1">📊 100 Puanlık Karne & Gönder</button>
    </div>`;

  elSidebarNav.innerHTML = html;
}

// ===================== TASK RENDERING =====================
function renderCurrentTask() {
  const task = TASKS.find(t => t.id === state.currentTaskId) || TASKS[0];
  const idx = TASKS.findIndex(t => t.id === task.id);
  const ans = getAns(task.id);
  const res = evaluateTask(task, ans);
  const showFb = !!state.checkedTasks[task.id];

  let bodyHtml = "";
  switch (task.type) {
    case "baslarken_kroki": bodyHtml = renderBaslarkenKroki(task, ans); break;
    case "konuya_baslarken": bodyHtml = renderKonuyaBaslarken(task, ans); break;
    case "aydes_app": bodyHtml = renderAydes(task, ans); break;
    case "etkinlik1_mbt": bodyHtml = renderEtkinlik1(task, ans); break;
    case "etkinlik2_harita": bodyHtml = renderEtkinlik2(task, ans); break;
    case "performans_harita": bodyHtml = renderPerformans(task, ans); break;
    case "exam_q1": bodyHtml = renderExamQ1(task, ans); break;
    case "exam_open": bodyHtml = renderExamOpen(task, ans); break;
    case "exam_q3": bodyHtml = renderExamQ3(task, ans); break;
    case "exam_q4": bodyHtml = renderExamQ4(task, ans); break;
    case "exam_q5": bodyHtml = renderExamQ5(task, ans); break;
    case "exam_q6": bodyHtml = renderExamQ6(task, ans); break;
    case "exam_q7": bodyHtml = renderExamQ7(task, ans); break;
    case "exam_q8": bodyHtml = renderExamQ8(task, ans); break;
    case "exam_q10": bodyHtml = renderExamQ10(task, ans); break;
    case "exam_q12": bodyHtml = renderExamQ12(task, ans); break;
  }

  const prevTask = idx > 0 ? TASKS[idx - 1] : null;
  const nextTask = idx < TASKS.length - 1 ? TASKS[idx + 1] : null;

  elTaskContainer.innerHTML = `
    <article class="task-card">
      <div class="task-top">
        <div>
          <span class="task-badge">${esc(task.badge)} · Görev ${idx + 1}/${TASKS.length}</span>
          <h2 class="task-title">${esc(task.title)}</h2>
          <p class="task-outcome"><strong>Kazanım:</strong> ${esc(task.outcome)}</p>
        </div>
        <div class="task-pts-box">
          <strong>${res.earned} / ${task.maxPoints}</strong>
          <span>PUAN</span>
        </div>
      </div>

      ${task.intro ? `<div class="task-intro">${esc(task.intro)}</div>` : ""}
      <div>${bodyHtml}</div>

      ${showFb ? `
        <div class="feedback-box ${res.status}">
          <strong>${res.statusLabel} (${res.earned} / ${task.maxPoints} Puan):</strong> ${esc(res.feedback)}
          <div style="margin-top:6px;font-size:0.84rem;opacity:0.9;">Özet: ${esc(res.answerSummary)}</div>
        </div>` : ""}

      <div class="task-footer">
        <div>${prevTask ? `<button class="btn btn-outline" data-nav-task="${prevTask.id}">← Önceki Görev</button>` : ""}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-success" data-check-task="${task.id}">✓ Bu Görevi Kontrol Et</button>
          ${nextTask
            ? `<button class="btn btn-primary" data-nav-task="${nextTask.id}">Sonraki Görev →</button>`
            : `<button class="btn btn-primary" data-nav-summary="1">📊 Karneyi Gör & Gönder →</button>`}
        </div>
      </div>
    </article>`;
}

// ---------- TASK RENDERERS ----------

function renderVectorControls(ans, kind) {
  const tool = ans.tool || "nokta";
  const pCnt = (ans.points || []).length;
  const lCnt = (ans.lines || []).length;
  const aCnt = (ans.areas || []).length;
  return `
    <div class="map-toolbar">
      <button class="tool-btn ${tool === "nokta" ? "active" : ""}" data-vec-tool="nokta">🟠 Nokta Ekle (${pCnt})</button>
      <button class="tool-btn ${tool === "cizgi" ? "active" : ""}" data-vec-tool="cizgi">➖ Çizgi Çiz — 2 Tık (${lCnt})</button>
      <button class="tool-btn ${tool === "alan" ? "active" : ""}" data-vec-tool="alan">🟩 Alan İşaretle (${aCnt})</button>
      <input type="text" id="vecLabelInput" data-field="draftLabel" value="${esc(ans.draftLabel || (tool === "nokta" ? "İlkokul" : tool === "cizgi" ? "Atatürk Cad." : "Oyun Parkı"))}" placeholder="Etiket adı..." style="padding:6px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.84rem;min-width:150px;" />
      <button class="tool-btn" data-vec-clear="1">🗑️ Çizimleri Temizle</button>
    </div>
    ${renderVectorStudio(ans, kind)}
    <div class="muted" style="margin-top:6px;">
      💡 <strong>Kullanım:</strong> Araç seçip etiket yazın → uydu görüntüsü üzerine tıklayın (<em>Çizgi</em> için başlangıç ve bitiş noktasına tıklayın; kaldırmak için sembole tıklayın).
    </div>`;
}

function renderBaslarkenKroki(task, ans) {
  return `
    <div class="map-frame">
      ${renderVectorControls(ans, "baslarken")}
    </div>
    <div class="q-block">
      <p class="q-title">1. Kroki Lejantı — Mekânsal Unsurların Gösterimi (s. 30):</p>
      <div class="grid-3">
        <label class="field"><span>🟠 Nokta Sembolü Neyi Gösterir?</span><input type="text" data-field="legNokta" value="${esc(ans.legNokta || "")}" placeholder="Örn: Okul, hastane, kültür merkezi"/></label>
        <label class="field"><span>➖ Çizgi Sembolü Neyi Gösterir?</span><input type="text" data-field="legCizgi" value="${esc(ans.legCizgi || "")}" placeholder="Örn: Cadde ve sokaklar (yollar)"/></label>
        <label class="field"><span>🟩 Alan Sembolü Neyi Gösterir?</span><input type="text" data-field="legAlan" value="${esc(ans.legAlan || "")}" placeholder="Örn: Oyun parkı, spor tesisi, pazar yeri"/></label>
      </div>
    </div>
    <div class="q-block">
      <p class="q-title">2. Uydu Görüntüsündeki Mekânsal Unsurların Sembol Tablosu (s. 30):</p>
      <table class="data-table">
        <thead><tr><th>Mekânsal Unsur</th><th style="width:220px;">Kullanılan Sembol</th></tr></thead>
        <tbody>
          ${task.tableItems.map(it => `
            <tr>
              <td>${esc(it.name)}</td>
              <td>
                <select data-field="${it.id}">
                  <option value="">Sembol seçiniz...</option>
                  <option value="nokta" ${ans[it.id] === "nokta" ? "selected" : ""}>Nokta</option>
                  <option value="cizgi" ${ans[it.id] === "cizgi" ? "selected" : ""}>Çizgi</option>
                  <option value="alan" ${ans[it.id] === "alan" ? "selected" : ""}>Alan</option>
                </select>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderKonuyaBaslarken(task, ans) {
  return `
    <div class="map-frame">${renderBookImage("s31_haritalar.jpg", "Türkiye Sıcaklık-Yağış, Elektrik Dağıtım ve UNESCO Dünya Mirası Haritaları (s. 31)")}</div>
    <div class="q-block">
      <p class="q-title">1. Haritalarda hangi coğrafi unsurların dağılışı ön plana çıkmıştır? Eşleştiriniz:</p>
      <table class="data-table">
        <tbody>
          ${task.matches.map(m => `
            <tr>
              <td style="width:45%;"><strong>${esc(m.label)}</strong></td>
              <td>
                <select data-field="${m.id}">
                  <option value="">Ön plana çıkan coğrafi unsuru seçiniz...</option>
                  ${task.matchOptions.map(o => `<option value="${o.id}" ${ans[m.id] === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
                </select>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="grid-2">
      <div class="q-block">
        <label class="field">
          <span>2. Haritalarda dağılışı yapılan coğrafi unsurlardan hareketle haritaların kullanım amaçları ne olabilir?</span>
          <textarea rows="3" data-field="q2Open" placeholder="Örn: Tarımsal ve iklimsel planlama, enerji dağıtım yönetimi ve kültürel turizm rotası oluşturma...">${esc(ans.q2Open || "")}</textarea>
        </label>
      </div>
      <div class="q-block">
        <label class="field">
          <span>3. Belirlenen amaçlara göre hazırlanmış haritalar, insanların günlük hayatında ne gibi kolaylıklar sağlayabilir?</span>
          <textarea rows="3" data-field="q3Open" placeholder="Örn: Hava durumuna göre önlem alma, seyahat ve gezi planlama, elektrik arıza/hizmet bilgisine hızla ulaşma...">${esc(ans.q3Open || "")}</textarea>
        </label>
      </div>
    </div>`;
}

function renderAydes(task, ans) {
  const tab = ans.imgTab || "s32";
  const imgMap = {
    s32: { f: "s32_aydes.jpg", t: "AYDES Sistem Bileşenleri (s. 32)" },
    s33: { f: "s33_tamp.jpg", t: "Olay Komuta Sistemi / TAMP (s. 33)" },
    s34: { f: "s34_mbs.jpg", t: "Mekânsal Bilgi Sistemi 12 Alt Bileşeni (s. 34)" },
    s35: { f: "s35_moduller.jpg", t: "Mekânsal Bilgi Sistemleri Modülleri ve İyileştirme Sistemi (s. 35)" }
  };
  const cur = imgMap[tab] || imgMap.s32;

  return `
    <div class="map-frame">
      <div class="map-toolbar">
        <button class="tool-btn ${tab === "s32" ? "active" : ""}" data-aydes-tab="s32">s.32 AYDES Genel</button>
        <button class="tool-btn ${tab === "s33" ? "active" : ""}" data-aydes-tab="s33">s.33 Olay Komuta</button>
        <button class="tool-btn ${tab === "s34" ? "active" : ""}" data-aydes-tab="s34">s.34 MBS Alt Bileşenleri</button>
        <button class="tool-btn ${tab === "s35" ? "active" : ""}" data-aydes-tab="s35">s.35 Modüller</button>
      </div>
      ${renderBookImage(cur.f, cur.t, cur.t)}
    </div>
    <div class="q-block">
      <p class="q-title">1. AYDES'in 3 Ana Bileşenini Açıklamalarıyla Eşleştiriniz:</p>
      <table class="data-table">
        <tbody>
          ${task.mainComponents.map(c => `
            <tr>
              <td>${esc(c.desc)}</td>
              <td style="width:230px;">
                <select data-field="${c.id}">
                  <option value="">Ana bileşen seçiniz...</option>
                  ${task.mainOptions.map(o => `<option value="${o.id}" ${ans[c.id] === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
                </select>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="q-block">
      <p class="q-title">2. AYDES Mekânsal Bilgi Sistemi Modüllerini ve Alt Bileşenlerini Eşleştiriniz:</p>
      <table class="data-table">
        <tbody>
          ${task.moduleChecks.map(m => `
            <tr>
              <td style="width:36%;"><strong>${esc(m.name)}</strong></td>
              <td>
                <select data-field="${m.id}">
                  <option value="">Görevi seçiniz...</option>
                  ${task.moduleOptions.map(o => `<option value="${o.id}" ${ans[m.id] === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
                </select>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderEtkinlik1(task, ans) {
  return `
    <div class="map-frame">${renderBookImage("s36_haritalar.jpg", "Etkinlik 1 — 5 Dijital Harita (s. 36)")}</div>
    <div class="q-block">
      <p class="q-title">A) 5. Adım — Verilen 5 Haritayı Kullanım Alanlarına Göre Sınıflandırınız:</p>
      <table class="data-table">
        <tbody>
          ${task.fiveMaps.map(m => `
            <tr>
              <td style="width:52%;"><strong>${esc(m.name)}</strong></td>
              <td>
                <select data-field="${m.id}">
                  <option value="">Kullanım alanı seçiniz...</option>
                  ${task.domainOptions.map(o => `<option value="${o.id}" ${ans[m.id] === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
                </select>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="q-block">
      <p class="q-title">B) Değerlendirme Soruları (s. 36):</p>
      <label class="field" style="margin-bottom:12px;">
        <span>1. İncelediğiniz haritalar, günlük hayatı hangi açılardan kolaylaştırmaktadır?</span>
        <textarea rows="2" data-field="q1Open" placeholder="Örn: Afet anında en yakın toplanma ve tahliye alanlarını hızla bulmayı, yağış/tarım planlamasını kolaylaştırır...">${esc(ans.q1Open || "")}</textarea>
      </label>
      <label class="field" style="margin-bottom:12px;">
        <span>2. İncelediğiniz haritalardan yola çıkarak sosyal, kültürel ve ekonomik hayatı kolaylaştırıcı ne tür uygulamalar üretilebilir?</span>
        <textarea rows="2" data-field="q2Open" placeholder="Örn: Akıllı şehir ulaşım/otopark, tarımsal verim ve sulama takibi, tarihî-kültürel gezi rehberi uygulamaları...">${esc(ans.q2Open || "")}</textarea>
      </label>
      <label class="field">
        <span>3. Mekânsal bilgi teknolojileriyle üretilmiş harita ve uygulamalar, kişisel verilerin güvenliği açısından bir tehdit unsuru mudur? Açıklayınız.</span>
        <textarea rows="3" data-field="q3Open" placeholder="Örn: Konum verilerinin izinsiz paylaşılması kişisel gizlilik riski oluşturabilir; bu yüzden konum izinleri kontrollü ve bilinçli kullanılmalıdır...">${esc(ans.q3Open || "")}</textarea>
      </label>
    </div>`;
}

function renderEtkinlik2(task, ans) {
  return `
    <div class="q-block">
      <p class="q-title">1. Mekânsal Veri (Nokta, Çizgi, Alan) ve Mekânsal Olmayan Veri Tasnifi (s. 37):</p>
      <table class="data-table">
        <tbody>
          ${task.dataClassify.map(d => `
            <tr>
              <td>${esc(d.text)}</td>
              <td style="width:270px;">
                <select data-field="${d.id}">
                  <option value="">Sınıf seçiniz...</option>
                  ${task.classifyOptions.map(o => `<option value="${o.id}" ${ans[d.id] === o.id ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
                </select>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>
    <div class="q-block">
      <label class="field">
        <span>2. Yakın Çevreniz İçin Oluşturmayı Planladığınız Haritanın Amacı ve Sembol Planı:</span>
        <textarea rows="2" data-field="planNote" placeholder="Örn: Okul çevresindeki parkları alan, yaya yollarını çizgi, okul ve durakları nokta sembolüyle gösteren dijital harita...">${esc(ans.planNote || "")}</textarea>
      </label>
    </div>
    <div class="q-block">
      <p class="q-title">3. Kontrol Listesi (s. 38) — Her madde için Evet veya Hayır işaretleyiniz:</p>
      <table class="data-table">
        <thead><tr><th>Ölçütler</th><th style="width:160px;text-align:center;">Seçim</th></tr></thead>
        <tbody>
          ${task.checklistItems.map(c => `
            <tr>
              <td>${esc(c.text)}</td>
              <td>
                <div style="display:flex;gap:10px;justify-content:center;">
                  <label><input type="radio" name="cl_${c.id}" value="evet" data-field="${c.id}" ${ans[c.id] === "evet" ? "checked" : ""}/> Evet</label>
                  <label><input type="radio" name="cl_${c.id}" value="hayir" data-field="${c.id}" ${ans[c.id] === "hayir" ? "checked" : ""}/> Hayır</label>
                </div>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderPerformans(task, ans) {
  return `
    <div class="q-block">
      <div class="grid-2">
        <label class="field">
          <span>Haritanızın Başlığı:</span>
          <input type="text" data-field="title" value="${esc(ans.title || "")}" placeholder="Örn: Okul Çevresi Afet ve Ulaşım Haritası"/>
        </label>
        <label class="field">
          <span>Haritanızın Amacı (1. Adım):</span>
          <input type="text" data-field="purpose" value="${esc(ans.purpose || "")}" placeholder="Örn: Yakın çevredeki okul, hastane, yol ve parkları göstermek"/>
        </label>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-top:12px;">
        <label class="opt-item ${ans.showLegend ? "selected" : ""}" style="padding:6px 12px;"><input type="checkbox" data-bool="showLegend" ${ans.showLegend ? "checked" : ""}/> Lejant Göster</label>
        <label class="opt-item ${ans.showNorth ? "selected" : ""}" style="padding:6px 12px;"><input type="checkbox" data-bool="showNorth" ${ans.showNorth ? "checked" : ""}/> Yön Oku (K) Göster</label>
        <label class="btn btn-outline btn-sm" style="cursor:pointer;">
          📁 Kendi Uydu Görüntünü Yükle (İsteğe bağlı)
          <input type="file" accept="image/*" id="perfUploadInput" style="display:none;" />
        </label>
      </div>
    </div>

    <div class="map-frame">
      ${renderVectorControls(ans, "performans")}
    </div>

    <div class="q-block">
      <label class="field">
        <span>2. Adım (s. 38) — Oluşturduğunuz haritanın günlük hayatta sağlayacağı kolaylıklar nelerdir?</span>
        <textarea rows="3" data-field="dailyBenefit" placeholder="Örn: Mahalle sakinlerinin en yakın hastane, okul, toplanma alanı ve güvenli yaya güzergâhlarını hızla bulmasını sağlar...">${esc(ans.dailyBenefit || "")}</textarea>
      </label>
    </div>

    <div class="q-block">
      <p class="q-title">Öz Değerlendirme Formu (s. 40)</p>
      <table class="data-table">
        <thead><tr><th>Değerlendirme Ölçütleri</th><th style="width:230px;text-align:center;">Evet / Kısmen / Hayır</th></tr></thead>
        <tbody>
          ${task.selfEvalItems.map(it => `
            <tr>
              <td>${esc(it.text)}</td>
              <td>
                <div style="display:flex;gap:8px;justify-content:center;font-size:0.84rem;">
                  <label><input type="radio" name="se_${it.id}" value="Evet" data-field="${it.id}" ${ans[it.id] === "Evet" ? "checked" : ""}/> Evet</label>
                  <label><input type="radio" name="se_${it.id}" value="Kısmen" data-field="${it.id}" ${ans[it.id] === "Kısmen" ? "checked" : ""}/> Kısmen</label>
                  <label><input type="radio" name="se_${it.id}" value="Hayır" data-field="${it.id}" ${ans[it.id] === "Hayır" ? "checked" : ""}/> Hayır</label>
                </div>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
      <div class="grid-3" style="margin-top:12px;">
        <label class="field"><span>Çalışmam sırasında öğrendiğim bilgiler:</span><textarea rows="2" data-field="refl1" placeholder="Örn: Vektör verilerin nokta/çizgi/alan olarak ayrılması...">${esc(ans.refl1 || "")}</textarea></label>
        <label class="field"><span>Çalışmam sırasında zorlandığım yerler:</span><textarea rows="2" data-field="refl2" placeholder="Örn: Alan sınırlarını hassas belirlemek...">${esc(ans.refl2 || "")}</textarea></label>
        <label class="field"><span>Yeniden yapacak olsaydım dikkat edeceğim hususlar:</span><textarea rows="2" data-field="refl3" placeholder="Örn: Daha fazla mekânsal veri ve detaylı lejant eklerdim...">${esc(ans.refl3 || "")}</textarea></label>
      </div>
    </div>`;
}

function renderExamQ1(task, ans) {
  return `
    <div class="map-frame">${renderBookImage("s41_uygulamalar.jpg", "A: Otobüsüm Nerede?, B: Eczane Ara, C: Tapu ve Kadastro Parsel Sorgu (s. 41)")}</div>
    <div class="q-block">
      <p class="q-title">1. Görselleri verilen uygulamaların aşağıdaki alanlardan hangisinde kullanıldığını belirleyip harfini (A, B, C veya Yok) seçiniz:</p>
      <table class="data-table">
        <tbody>
          ${task.rows.map(r => `
            <tr>
              <td><strong>${esc(r.label)}</strong></td>
              <td style="width:240px;">
                <select data-field="${r.id}">
                  <option value="">Seçiniz...</option>
                  <option value="A" ${ans[r.id] === "A" ? "selected" : ""}>A — Otobüsüm Nerede?</option>
                  <option value="B" ${ans[r.id] === "B" ? "selected" : ""}>B — Eczane Ara (TEB)</option>
                  <option value="C" ${ans[r.id] === "C" ? "selected" : ""}>C — Tapu ve Kadastro</option>
                  <option value="YOK" ${ans[r.id] === "YOK" ? "selected" : ""}>Görsellerde Yok (—)</option>
                </select>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderExamOpen(task, ans) {
  return `
    ${task.imageFile ? `<div class="map-frame">${renderBookImage(task.imageFile, task.imageAlt || task.title)}</div>` : ""}
    <div class="q-block">
      <label class="field">
        <span style="font-size:0.96rem;">${esc(task.question)}</span>
        <textarea rows="4" data-field="text" placeholder="${esc(task.placeholder)}">${esc(ans.text || "")}</textarea>
      </label>
    </div>`;
}

function renderExamQ3(task, ans) {
  const picked = ans.checks || [];
  return `
    <div class="q-block">
      <p class="q-title">${esc(task.question)}</p>
      <div class="opt-list">
        ${task.examples.map(e => `
          <label class="opt-item ${picked.includes(e.id) ? "selected" : ""}">
            <input type="checkbox" data-check-array="checks" value="${e.id}" ${picked.includes(e.id) ? "checked" : ""}/>
            <span>${esc(e.text)}</span>
          </label>`).join("")}
      </div>
      <label class="field" style="margin-top:12px;">
        <span>Kendi Örneklerinizi Yazınız:</span>
        <textarea rows="3" data-field="text" placeholder="Örn: Google Haritalar, Yandex Navigasyon, AFAD Deprem/Toplanma Alanı, HGM Küre, MGM Hava Durumu, kargo takip...">${esc(ans.text || "")}</textarea>
      </label>
    </div>`;
}

function renderDinarPair() {
  return `
    <div class="map-frame">
      <div class="grid-2">
        ${renderBookImage("s42_dinar_nufus.jpg", "1. Harita: Dinar ve Çevresinin Nüfus Miktarı Haritası (s. 42)", "1. Harita: Nüfus Miktarı (Tıklayıp büyütün)")}
        ${renderBookImage("s42_dinar_ulasim.jpg", "2. Harita: Dinar ve Çevresinin Ulaşım Hatları Haritası (s. 42)", "2. Harita: Ulaşım Hatları (Tıklayıp büyütün)")}
      </div>
    </div>`;
}

function renderExamQ4(task, ans) {
  return `
    ${renderDinarPair()}
    <div class="q-block">
      <p class="q-title">4. Aşağıda verilen mekânsal verilerin hangi haritada kullanıldığını belirleyip ilgili kutucuğu işaretleyiniz:</p>
      <table class="data-table">
        <thead><tr><th>Mekânsal Veriler</th><th style="width:120px;text-align:center;">1. Harita</th><th style="width:120px;text-align:center;">2. Harita</th></tr></thead>
        <tbody>
          ${task.rows.map(r => `
            <tr>
              <td><strong>${esc(r.label)}</strong></td>
              <td style="text-align:center;"><input type="checkbox" style="width:18px;height:18px;accent-color:var(--teal);" data-bool="${r.id}_h1" ${ans[`${r.id}_h1`] ? "checked" : ""}/></td>
              <td style="text-align:center;"><input type="checkbox" style="width:18px;height:18px;accent-color:var(--teal);" data-bool="${r.id}_h2" ${ans[`${r.id}_h2`] ? "checked" : ""}/></td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderExamQ5(task, ans) {
  const symOpts = [
    { v: "", l: "Seçiniz..." },
    { v: "nokta", l: "Nokta" },
    { v: "cizgi", l: "Çizgi" },
    { v: "alan", l: "Alan" },
    { v: "yok", l: "Bu haritada yok (—)" }
  ];
  return `
    ${renderDinarPair()}
    <div class="q-block">
      <p class="q-title">5. Mekânsal verilerin 1. Harita ve 2. Haritada gösteriminde kullanılan sembolleri seçiniz:</p>
      <table class="data-table">
        <thead><tr><th>Mekânsal Veriler</th><th>1. Harita (Nüfus)</th><th>2. Harita (Ulaşım)</th></tr></thead>
        <tbody>
          ${task.rows.map(r => `
            <tr>
              <td><strong>${esc(r.label)}</strong></td>
              <td><select data-field="${r.id}_h1">${symOpts.map(o => `<option value="${o.v}" ${ans[`${r.id}_h1`] === o.v ? "selected" : ""}>${o.l}</option>`).join("")}</select></td>
              <td><select data-field="${r.id}_h2">${symOpts.map(o => `<option value="${o.v}" ${ans[`${r.id}_h2`] === o.v ? "selected" : ""}>${o.l}</option>`).join("")}</select></td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderExamQ6(task, ans) {
  return `
    ${renderDinarPair()}
    <div class="q-block">
      <p class="q-title">${esc(task.question)}</p>
      <div class="opt-list">
        ${task.mcqOptions.map((o, i) => `
          <label class="opt-item ${String(ans.mcq) === String(i) ? "selected" : ""}">
            <input type="radio" name="q6_mcq" value="${i}" data-field="mcq" ${String(ans.mcq) === String(i) ? "checked" : ""}/>
            <span>${esc(o)}</span>
          </label>`).join("")}
      </div>
      <label class="field" style="margin-top:12px;">
        <span>Kendi Açıklamanız:</span>
        <textarea rows="3" data-field="text" placeholder="Örn: İki haritanın hazırlanış amacı ve konusu farklıdır; biri nüfus dağılışını diğeri ulaşım ağını göstermek için tematik olarak üretilmiştir...">${esc(ans.text || "")}</textarea>
      </label>
    </div>`;
}

function renderExamQ7(task, ans) {
  return `
    ${renderDinarPair()}
    <div class="q-block">
      <p class="q-title">${esc(task.question)}</p>
      <div class="grid-2">
        <label class="field">
          <span>1. Harita (Dinar Nüfus Miktarı Haritası):</span>
          <textarea rows="4" data-field="h1Text" placeholder="Örn: Okul, hastane, altyapı ve belediye yatırımlarının nüfusun yoğun olduğu mahalle ve köylere göre planlanmasında kullanılır...">${esc(ans.h1Text || "")}</textarea>
        </label>
        <label class="field">
          <span>2. Harita (Dinar Ulaşım Hatları Haritası):</span>
          <textarea rows="4" data-field="h2Text" placeholder="Örn: Seyahat, en kısa rota seçimi, kara yolu ve demir yolu lojistiği, taşımacılık ve acil ulaşım planlamasında kullanılır...">${esc(ans.h2Text || "")}</textarea>
        </label>
      </div>
    </div>`;
}

function renderExamQ8(task, ans) {
  const picked = ans.checks || [];
  return `
    <div class="map-frame">${renderBookImage("s44_banaz_toprak.jpg", "Banaz Çayı Yukarı Havzasının Toprak Haritası (s. 44)", "Banaz Çayı Yukarı Havzasının Toprak Haritası (Tıklayıp büyütün)")}</div>
    <div class="q-block">
      <p class="q-title">${esc(task.question)}</p>
      <div class="opt-list">
        ${task.checks.map(c => `
          <label class="opt-item ${picked.includes(c.id) ? "selected" : ""}">
            <input type="checkbox" data-check-array="checks" value="${c.id}" ${picked.includes(c.id) ? "checked" : ""}/>
            <span>${esc(c.text)}</span>
          </label>`).join("")}
      </div>
      <label class="field" style="margin-top:12px;">
        <span>Kısa Açıklamanız:</span>
        <textarea rows="2" data-field="text" placeholder="Örn: Tarım, ormancılık, erozyonla mücadele, arazi kullanımı ve havza planlamasında kullanılabilir...">${esc(ans.text || "")}</textarea>
      </label>
    </div>`;
}

function renderExamQ10(task, ans) {
  return `
    <div class="map-frame">${renderBookImage("s44_banaz_toprak.jpg", "Banaz Çayı Yukarı Havzasının Toprak Haritası (s. 44)")}</div>
    <div class="q-block">
      <p class="q-title">${esc(task.question)}</p>
      <table class="data-table">
        <thead><tr><th>Mekânsal Veriler</th><th style="width:240px;">Kullanılan Sembol</th></tr></thead>
        <tbody>
          ${task.rows.map(r => `
            <tr>
              <td><strong>${esc(r.label)}</strong></td>
              <td>
                <div style="display:flex;gap:12px;">
                  ${["nokta","cizgi","alan"].map(v => `
                    <label><input type="radio" name="q10_${r.id}" value="${v}" data-field="${r.id}" ${ans[r.id] === v ? "checked" : ""}/> ${v === "nokta" ? "Nokta" : v === "cizgi" ? "Çizgi" : "Alan"}</label>`).join("")}
                </div>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

function renderExamQ12(task, ans) {
  return `
    <div class="map-frame">${renderBookImage("s45_banaz_topo.jpg", "Banaz Çayı Yukarı Havzasının Topoğrafya Haritası (s. 45)", "Banaz Çayı Yukarı Havzasının Topoğrafya Haritası (Tıklayıp büyütün)")}</div>
    <div class="q-block">
      <p class="q-title">12. Banaz Çayı Yukarı Havzası Topoğrafya Haritası Kontrol Listesi (s. 45):</p>
      <table class="data-table">
        <thead><tr><th>Değerlendirme İfadeleri</th><th style="width:170px;text-align:center;">Evet / Hayır</th></tr></thead>
        <tbody>
          ${task.statements.map((st, i) => `
            <tr>
              <td><strong>${i + 1}.</strong> ${esc(st.text)}</td>
              <td>
                <div style="display:flex;gap:12px;justify-content:center;">
                  <label><input type="radio" name="q12_${st.id}" value="evet" data-field="${st.id}" ${ans[st.id] === "evet" ? "checked" : ""}/> Evet</label>
                  <label><input type="radio" name="q12_${st.id}" value="hayir" data-field="${st.id}" ${ans[st.id] === "hayir" ? "checked" : ""}/> Hayır</label>
                </div>
              </td>
            </tr>`).join("")}
        </tbody>
      </table>
    </div>`;
}

// ===================== 100-POINT SUMMARY / KARNE =====================
function renderSummaryView() {
  const ev = evaluateAll(state.answers);
  const webhookUrl = getActiveWebhookUrl();

  elTaskContainer.innerHTML = `
    <article class="task-card">
      <div class="report-hero">
        <div>
          <span class="hero-tag">10. SINIF COĞRAFYA · 2. ÜNİTE DEĞERLENDİRME KARNESİ</span>
          <h2 style="margin:0 0 6px;">${esc(state.student.name)} (${esc(state.student.className)} · No: ${esc(state.student.schoolNo)})</h2>
          <p style="margin:0;color:#bae6fd;font-size:0.95rem;">Başarı Düzeyi: <strong style="color:#fde68a;">${esc(ev.gradeLabel)}</strong></p>
        </div>
        <div class="score-ring" style="border-color:${ev.gradeColor}">
          <strong>${ev.total}</strong>
          <span>/ 100 PUAN</span>
        </div>
      </div>

      <div class="kpi-row">
        <div class="kpi-card"><strong style="color:var(--emerald)">${ev.counts.correct}</strong><span>Doğru Görev</span></div>
        <div class="kpi-card"><strong style="color:var(--amber)">${ev.counts.partial}</strong><span>Kısmi Doğru</span></div>
        <div class="kpi-card"><strong style="color:var(--rose)">${ev.counts.wrong}</strong><span>Yanlış Görev</span></div>
        <div class="kpi-card"><strong style="color:var(--muted)">${ev.counts.empty}</strong><span>Boş Görev</span></div>
      </div>

      <div class="q-block">
        <p class="q-title">Modül Bazlı Puan Dağılımı (100 Puan)</p>
        ${MODULES.map(m => {
          const val = ev.scores[m.id] || 0;
          const pct = Math.round((val / m.maxPoints) * 100);
          return `
            <div style="margin-bottom:10px;">
              <div style="display:flex;justify-content:space-between;font-size:0.88rem;font-weight:700;margin-bottom:3px;">
                <span>${esc(m.code)}: ${esc(m.title)}</span>
                <span>${val} / ${m.maxPoints} Puan (%${pct})</span>
              </div>
              <div class="progress-track" style="background:#e2e8f0;height:9px;">
                <div class="progress-fill" style="width:${pct}%;background:${m.color};"></div>
              </div>
            </div>`;
        }).join("")}
      </div>

      <div class="q-block no-print" style="background:var(--teal-soft);border-color:#67e8f9;">
        <p class="q-title" style="margin-bottom:6px;">📤 Sonuçları ve Tüm Cevapları Google E-Tabloya Gönder</p>
        <p class="muted" style="margin:0 0 12px;">
          ${webhookUrl
            ? "Bağlantı aktif! Butona tıkladığınızda 100 üzerinden puanınız, doğrularınız/yanlışlarınız ve verdiğiniz tüm cevaplar anlık olarak öğretmeninizin Google E-Tablosuna kaydedilir."
            : "Google E-Tablo Web Uygulaması URL'si henüz girilmemiş. Sağ üstteki ⚙️ E-Tablo ayarından URL eklediğinizde anlık gönderebilirsiniz; şimdilik CSV olarak indirebilirsiniz."}
        </p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <button id="btnSubmitSheets" class="btn btn-primary btn-lg">📤 Sonuçları ve Cevapları E-Tabloya Gönder</button>
          <button id="btnExportCsv" class="btn btn-outline">📥 CSV Raporu İndir</button>
          <button id="btnPrintReport" class="btn btn-outline">🖨️ Yazdır / PDF Kaydet</button>
        </div>
        <div id="submitStatusMsg" style="margin-top:10px;font-weight:700;font-size:0.9rem;">${esc(state.lastSubmitMsg || "")}</div>
      </div>

      <div class="q-block">
        <p class="q-title">🎯 Eksik Kazanımlar ve Tekrar Önerileri</p>
        ${ev.weakOutcomes.length === 0
          ? `<div style="color:var(--emerald);font-weight:700;">🌟 Tebrikler! 10. Sınıf 2. Ünitedeki tüm kazanımlarda tam başarı sağladınız.</div>`
          : `<ul style="margin:0 0 10px;padding-left:20px;font-size:0.89rem;">
              ${ev.weakOutcomes.map(w => `<li style="margin-bottom:4px;">${esc(w)}</li>`).join("")}
             </ul>
             <div style="background:var(--amber-soft);padding:10px 14px;border-radius:10px;font-size:0.87rem;">
               <strong>📚 Önerilen Tekrar Bölümleri:</strong>
               <ul style="margin:6px 0 0;padding-left:18px;">
                 ${ev.recommendations.map(r => `<li>${esc(r)}</li>`).join("")}
               </ul>
             </div>`}
      </div>

      <div class="q-block">
        <p class="q-title">Görev ve Soru Bazlı Ayrıntılı Sonuçlar ve Cevaplarınız (${TASKS.length} Görev)</p>
        <div style="overflow-x:auto;">
          <table class="data-table">
            <thead>
              <tr>
                <th>Görev / Soru</th>
                <th>Durum</th>
                <th>Puan</th>
                <th>Verdiğiniz Cevap & Geri Bildirim</th>
                <th class="no-print">İşlem</th>
              </tr>
            </thead>
            <tbody>
              ${ev.items.map(it => `
                <tr>
                  <td><strong>${esc(it.taskTitle)}</strong><div class="muted" style="font-size:0.76rem;">${esc(it.moduleTitle)}</div></td>
                  <td><span class="badge-status badge-${it.status}">${esc(it.statusLabel)}</span></td>
                  <td class="mono" style="font-weight:800;white-space:nowrap;">${it.earned} / ${it.max}</td>
                  <td style="font-size:0.82rem;">
                    <div><strong>Cevap:</strong> ${esc(it.studentFullAnswer || "(Boş)")}</div>
                    ${it.status !== "correct" ? `<div style="color:#b91c1c;margin-top:3px;">→ ${esc(it.feedback)}</div>` : ""}
                  </td>
                  <td class="no-print"><button class="btn btn-outline btn-sm" data-nav-task="${it.taskId}">Düzenle</button></td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </article>`;
}

// ===================== EVENTS =====================
function bindGlobalEvents() {
  document.getElementById("studentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.student = {
      name: document.getElementById("inputName").value.trim(),
      className: document.getElementById("inputClass").value.trim(),
      schoolNo: document.getElementById("inputSchoolNo").value.trim()
    };
    if (!state.student.name) return;
    showApp();
  });

  document.getElementById("btnResumeDemo").addEventListener("click", () => { if (state.student.name) showApp(); });
  elStudentPill.addEventListener("click", showWelcome);
  document.getElementById("btnSidebarToggle").addEventListener("click", () => elSidebar.classList.toggle("open"));

  document.getElementById("btnShowSummary").addEventListener("click", () => {
    if (!state.started) return;
    state.currentView = "summary";
    saveState(); renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.getElementById("btnResetAll").addEventListener("click", () => {
    if (confirm("Tüm yanıtlarınız silinip baştan başlansın mı?")) {
      const stu = state.student;
      state = defaultState();
      state.student = stu;
      state.started = true;
      saveState(); renderAll();
    }
  });

  // Zoom Lightbox
  document.getElementById("btnCloseZoom").addEventListener("click", () => elZoomModal.classList.add("hidden"));
  elZoomModal.addEventListener("click", (e) => { if (e.target === elZoomModal) elZoomModal.classList.add("hidden"); });

  // Teacher Modal
  document.getElementById("btnTeacherModal").addEventListener("click", openTeacherModal);
  document.getElementById("btnCloseModal").addEventListener("click", () => elModal.classList.add("hidden"));
  elModal.addEventListener("click", (e) => { if (e.target === elModal) elModal.classList.add("hidden"); });

  document.getElementById("btnSaveWebhook").addEventListener("click", () => {
    const val = document.getElementById("inputWebhookUrl").value.trim();
    setActiveWebhookUrl(val);
    document.getElementById("webhookTestResult").textContent = val ? "✅ Web uygulaması URL'si kaydedildi." : "URL temizlendi.";
    updateWebhookBanner();
    if (state.currentView === "summary") renderSummaryView();
  });

  document.getElementById("btnTestWebhook").addEventListener("click", async () => {
    const val = document.getElementById("inputWebhookUrl").value.trim();
    const out = document.getElementById("webhookTestResult");
    if (!val) { out.textContent = "⚠️ Önce bir URL yapıştırın."; return; }
    out.textContent = "⏳ Bağlantı test ediliyor...";
    try {
      const r = await fetch(val);
      const txt = await r.text();
      out.textContent = r.ok ? `✅ Bağlantı başarılı! Yanıt: ${txt.slice(0, 120)}` : `⚠️ HTTP ${r.status}`;
    } catch (_) {
      out.textContent = "ℹ️ Tarayıcı CORS politikası GET yanıtını gizledi; dağıtım izni 'Herkes' ise POST gönderimi sorunsuz çalışır.";
    }
  });

  document.getElementById("btnCopyShareLink").addEventListener("click", async () => {
    const val = document.getElementById("inputWebhookUrl").value.trim() || getActiveWebhookUrl();
    const out = document.getElementById("webhookTestResult");
    if (!val) { out.textContent = "⚠️ Önce Apps Script URL'sini kaydedin."; return; }
    const shareUrl = `${window.location.origin}${window.location.pathname}?sheet=${encodeURIComponent(val)}`;
    try { await navigator.clipboard.writeText(shareUrl); out.textContent = "✅ Öğrenci paylaşım bağlantısı panoya kopyalandı!"; }
    catch (_) { prompt("Öğrenci paylaşım bağlantısı:", shareUrl); }
  });

  document.getElementById("btnCopyGasCode").addEventListener("click", async () => {
    const out = document.getElementById("webhookTestResult");
    try {
      let code = window.__GAS_CODE__ || "";
      if (!code) { const r = await fetch("./google-apps-script.gs"); code = await r.text(); }
      await navigator.clipboard.writeText(code);
      out.textContent = "✅ google-apps-script.gs kodu panoya kopyalandı!";
    } catch (_) {
      out.textContent = "ℹ️ Klasördeki google-apps-script.gs dosyasını açıp kopyalayabilirsiniz.";
    }
  });

  document.addEventListener("click", handleDelegatedClick);
  document.addEventListener("input", handleDelegatedInput);
  document.addEventListener("change", handleDelegatedChange);
}

function openTeacherModal() {
  document.getElementById("inputWebhookUrl").value = getActiveWebhookUrl();
  document.getElementById("sheetRefWrap").innerHTML = `<a href="${APP_CONFIG.SPREADSHEET_URL}" target="_blank" rel="noopener" style="color:var(--teal);font-weight:700;">10. Sınıf Google E-Tablosunu Aç ↗</a>`;
  elModal.classList.remove("hidden");
}

function handleDelegatedClick(e) {
  // Zoom Lightbox
  const zoomBtn = e.target.closest("[data-zoom-src]");
  if (zoomBtn) {
    const rawSrc = zoomBtn.dataset.zoomSrc || "";
    const key = rawSrc.replace(/^\.\/assets\/maps\//, "");
    document.getElementById("zoomImg").src = (window.__EMBEDDED_MAPS__ && window.__EMBEDDED_MAPS__[key]) || rawSrc;
    document.getElementById("zoomCaption").textContent = zoomBtn.dataset.zoomAlt || "";
    elZoomModal.classList.remove("hidden");
    return;
  }

  const navTask = e.target.closest("[data-nav-task]");
  if (navTask) {
    state.currentView = "task";
    state.currentTaskId = navTask.dataset.navTask;
    elSidebar.classList.remove("open");
    saveState(); renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  if (e.target.closest("[data-nav-summary]")) {
    state.currentView = "summary";
    elSidebar.classList.remove("open");
    saveState(); renderAll();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const chk = e.target.closest("[data-check-task]");
  if (chk) {
    state.checkedTasks[chk.dataset.checkTask] = true;
    saveState(); renderAll();
    return;
  }

  if (e.target.closest("#btnSubmitSheets")) { handleSheetsSubmit(); return; }
  if (e.target.closest("#btnExportCsv")) { exportEvaluationCsv(state.student, evaluateAll(state.answers)); return; }
  if (e.target.closest("#btnPrintReport")) { window.print(); return; }

  if (state.currentView !== "task") return;
  const ans = getAns(state.currentTaskId);

  // AYDES image switcher
  const ayTab = e.target.closest("[data-aydes-tab]");
  if (ayTab) { ans.imgTab = ayTab.dataset.aydesTab; saveAndRefresh(); return; }

  // Vector studio controls (used in Başlarken s.30 & Performans s.38)
  const vTool = e.target.closest("[data-vec-tool]");
  if (vTool) {
    ans.tool = vTool.dataset.vecTool;
    ans.draftLine = null;
    ans.draftLabel = ans.tool === "nokta" ? "İlkokul" : ans.tool === "cizgi" ? "Atatürk Cad." : "Oyun Parkı";
    saveAndRefresh(); return;
  }
  if (e.target.closest("[data-vec-clear]")) {
    ans.points = []; ans.lines = []; ans.areas = []; ans.draftLine = null;
    saveAndRefresh(); return;
  }
  const vRem = e.target.closest("[data-vec-remove]");
  if (vRem) {
    const [arrKey, idxStr] = vRem.dataset.vecRemove.split(":");
    if (Array.isArray(ans[arrKey])) ans[arrKey].splice(Number(idxStr), 1);
    saveAndRefresh(); return;
  }
  const vCanvas = e.target.closest("[data-vec-canvas]");
  if (vCanvas) {
    const pt = svgClickCoords(vCanvas, e);
    if (!pt) return;
    const x = Math.round(pt.x), y = Math.round(pt.y);
    const tool = ans.tool || "nokta";
    const inp = document.getElementById("vecLabelInput");
    const label = (inp?.value || ans.draftLabel || tool).trim().slice(0, 22);
    if (tool === "nokta") {
      if (!Array.isArray(ans.points)) ans.points = [];
      ans.points.push({ x, y, label });
    } else if (tool === "alan") {
      if (!Array.isArray(ans.areas)) ans.areas = [];
      ans.areas.push({ x, y, label });
    } else if (tool === "cizgi") {
      if (!ans.draftLine) {
        ans.draftLine = [x, y];
      } else {
        if (!Array.isArray(ans.lines)) ans.lines = [];
        ans.lines.push({ pts: [ans.draftLine, [x, y]], label });
        ans.draftLine = null;
      }
    }
    saveAndRefresh(); return;
  }
}

function handleDelegatedInput(e) {
  if (state.currentView !== "task") return;
  const ans = getAns(state.currentTaskId);
  if (e.target.matches("[data-field]") && (e.target.tagName === "TEXTAREA" || (e.target.tagName === "INPUT" && !["radio","checkbox","file"].includes(e.target.type)))) {
    ans[e.target.dataset.field] = e.target.value;
    saveState(); updateTopbar(); renderSidebar();
  }
}

function handleDelegatedChange(e) {
  if (state.currentView !== "task") return;
  const ans = getAns(state.currentTaskId);

  if (e.target.id === "perfUploadInput" && e.target.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => { ans.customImage = reader.result; saveAndRefresh(); };
    reader.readAsDataURL(e.target.files[0]);
    return;
  }

  if (e.target.matches("[data-bool]")) {
    ans[e.target.dataset.bool] = e.target.checked;
    saveAndRefresh(); return;
  }

  if (e.target.matches("[data-check-array]")) {
    const key = e.target.dataset.checkArray;
    const val = e.target.value;
    if (!Array.isArray(ans[key])) ans[key] = [];
    if (e.target.checked) { if (!ans[key].includes(val)) ans[key].push(val); }
    else ans[key] = ans[key].filter(x => x !== val);
    saveAndRefresh(); return;
  }

  if (e.target.matches("[data-field]")) {
    ans[e.target.dataset.field] = e.target.value;
    saveAndRefresh(); return;
  }
}

function saveAndRefresh() {
  saveState();
  renderAll();
}

function svgClickCoords(svgEl, event) {
  const rect = svgEl.getBoundingClientRect();
  const vb = svgEl.viewBox.baseVal;
  if (!rect.width || !rect.height || !vb.width) return null;
  return {
    x: ((event.clientX - rect.left) / rect.width) * vb.width,
    y: ((event.clientY - rect.top) / rect.height) * vb.height
  };
}

async function handleSheetsSubmit() {
  const btn = document.getElementById("btnSubmitSheets");
  const msg = document.getElementById("submitStatusMsg");
  if (!btn || !msg) return;
  btn.disabled = true;
  btn.textContent = "⏳ Gönderiliyor...";
  msg.style.color = "var(--navy)";
  msg.textContent = "Sonuçlarınız ve tüm cevaplarınız Google E-Tabloya aktarılıyor...";

  const res = await submitToGoogleSheets(state.student, evaluateAll(state.answers));
  btn.disabled = false;
  btn.textContent = "📤 Sonuçları ve Cevapları E-Tabloya Gönder";

  if (res.ok) {
    state.lastSubmitMsg = `✅ ${res.message}`;
    msg.style.color = "var(--emerald)";
  } else {
    state.lastSubmitMsg = `⚠️ ${res.message}`;
    msg.style.color = "var(--rose)";
  }
  msg.textContent = state.lastSubmitMsg;
  saveState();
}

init();

})();
