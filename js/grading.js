/**
 * 10. Sınıf Coğrafya — 2. Ünite: 100 Puanlık Değerlendirme Motoru
 * Her görev için puan, doğru/kısmi/yanlış/boş durumu, öğrencinin TAM CEVABI ve eksik kazanım analizi üretir.
 */
import { MODULES, TASKS } from "./data/unitData.js";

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

export function evaluateTask(task, ans = {}) {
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

export function evaluateAll(answersByTask) {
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
