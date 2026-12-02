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
export function renderBookImage(file, alt, caption = "") {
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
export function renderVectorStudio(ans, taskKind) {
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
