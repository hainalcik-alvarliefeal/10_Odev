/**
 * 10. Sınıf Coğrafya — 2. Ünite: Mekânsal Bilgi Teknolojileri
 * Google E-Tablolar Canlı Veri Alıcısı (Puanlar + Öğrencinin Verdiği Tüm Cevaplar)
 *
 * Telif: Harun İNALCIK · Alvarlıefe Anadolu Lisesi Coğrafya Öğrenim Teknolojileri
 *
 * KURULUM:
 * 1. Google E-Tablonuzu açın -> Uzantılar -> Apps Script
 * 2. Bu kodun tamamını yapıştırıp kaydedin (Ctrl+S).
 * 3. Dağıt -> Yeni dağıtım -> Tür: Web uygulaması (Yürütme: Ben, Erişim: Herkes).
 * 4. Verilen ".../exec" adresini web uygulamasındaki "⚙️ E-Tablo" ayarına veya js/config.js içine yapıştırın.
 */

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status: 'ok',
      message: '10. Sinif Cografya 2. Unite Google Sheets baglantisi aktif.'
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(15000);

  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    var payload = JSON.parse(raw);

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var summarySheet = ss.getSheetByName('Öğrenci Sonuçları') || ss.insertSheet('Öğrenci Sonuçları');
    var detailSheet = ss.getSheetByName('Soru Bazlı Cevaplar') || ss.insertSheet('Soru Bazlı Cevaplar');

    ensureHeaders_(summarySheet, [
      'Tarih / Saat',
      'Ad Soyad',
      'Sınıf / Şube',
      'Okul No',
      'Toplam Puan (100)',
      'Başarı Durumu',
      'Modül 1: Başlarken (14)',
      'Modül 2: CBS, AYDES & Etkinlik 1 (18)',
      'Modül 3: Veri Aktarımı & Etkinlik 2 (12)',
      'Modül 4: Performans Çalışması (18)',
      'Modül 5: Ölçme & Değerlendirme 12 Soru (38)',
      'Doğru Sayısı',
      'Kısmi Doğru Sayısı',
      'Yanlış / Boş Sayısı',
      'Eksik Kazanımlar ve Hatalı Bölümler',
      'Önerilen Tekrar Konuları',
      'Performans & Öz Değerlendirme Özeti'
    ]);

    ensureHeaders_(detailSheet, [
      'Tarih / Saat',
      'Ad Soyad',
      'Sınıf / Şube',
      'Okul No',
      'Modül',
      'Görev / Soru',
      'Kazanım',
      'Alınan Puan',
      'Tam Puan',
      'Durum',
      'Öğrencinin Verdiği Cevaplar (Tam Metin)',
      'Özet Değerlendirme',
      'Eksik / Düzeltme Notu'
    ]);

    var timestamp = payload.submittedAt || Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd HH:mm:ss');
    var student = payload.student || {};
    var scores = payload.scores || {};
    var counts = payload.counts || {};

    summarySheet.appendRow([
      timestamp,
      student.name || '',
      student.className || '',
      student.schoolNo || '',
      Number(scores.total || 0),
      payload.gradeLabel || '',
      Number(scores.m1 || 0),
      Number(scores.m2 || 0),
      Number(scores.m3 || 0),
      Number(scores.m4 || 0),
      Number(scores.m5 || 0),
      Number(counts.correct || 0),
      Number(counts.partial || 0),
      Number((counts.wrong || 0) + (counts.empty || 0)),
      (payload.weakOutcomes || []).join(' | '),
      (payload.recommendations || []).join(' | '),
      payload.performanceSummary || ''
    ]);

    var items = payload.items || [];
    if (items.length > 0) {
      var rows = items.map(function(item) {
        return [
          timestamp,
          student.name || '',
          student.className || '',
          student.schoolNo || '',
          item.moduleTitle || '',
          item.taskTitle || '',
          item.outcome || '',
          Number(item.earned || 0),
          Number(item.max || 0),
          item.statusLabel || '',
          item.studentFullAnswer || '',
          item.answerSummary || '',
          item.feedback || ''
        ];
      });
      var startRow = detailSheet.getLastRow() + 1;
      detailSheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'success', timestamp: timestamp }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'error', message: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function ensureHeaders_(sheet, headers) {
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold')
      .setBackground('#0f2b46')
      .setFontColor('#ffffff');
    sheet.setFrozenRows(1);
  }
}
