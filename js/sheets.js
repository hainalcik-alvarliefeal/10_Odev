/**
 * 10. Sınıf Coğrafya — 2. Ünite: Google E-Tablolar Canlı Gönderim & CSV Dışa Aktarma
 * Hem 100 puanlık sonuçları hem de öğrencinin verdiği TÜM cevapları anlık gönderir.
 */
import { getActiveWebhookUrl } from "./config.js";

export function buildSubmissionPayload(student, evaluation) {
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

export async function submitToGoogleSheets(student, evaluation) {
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

export function exportEvaluationCsv(student, evaluation) {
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
