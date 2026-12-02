/**
 * 10. Sınıf Coğrafya — 2. Ünite: Mekânsal Bilgi Teknolojileri
 * Ana Uygulama Denetleyicisi
 * Telif: Harun İNALCIK · Alvarlıefe Anadolu Lisesi Coğrafya Öğrenim Teknolojileri
 */
import { APP_CONFIG, getActiveWebhookUrl, setActiveWebhookUrl } from "./config.js";
import { MODULES, TASKS } from "./data/unitData.js";
import { evaluateTask, evaluateAll } from "./grading.js";
import { submitToGoogleSheets, exportEvaluationCsv } from "./sheets.js";
import { renderBookImage, renderVectorStudio } from "./maps/interactiveMaps.js";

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
