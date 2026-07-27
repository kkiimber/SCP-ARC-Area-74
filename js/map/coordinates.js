// ================================================================
// Система координат карты.
// Все координаты локаций хранятся в SVG-пространстве (viewBox, обычно 0..1000).
// Три пространства, между которыми идёт пересчёт:
//
// wrapper: MAP_SIZE × MAP_SIZE пикселей (физическое пространство)
// bgImage: вписан в wrapper с preserveAspectRatio="xMidYMid meet"
//   → letterbox отступы ox, oy
//   → реальный размер карты: rw × rh
// SVG viewBox (пространство маркеров): 0..vbW × 0..vbH (обычно 0..1000)
//
// Цепочка: SVG coords → wrapper coords → экранные coords
//   svgX → px = svgX * fit + ox   (fit = rw/vbW = rh/vbH)
//   px   → screenX = px * cssScale + tx
//
// Координаты маркеров (0..1000) НЕЗАВИСИМЫ от размера окна —
// они всегда в SVG-пространстве viewBox.
// ================================================================

function getSVGRenderParams(floorId) {
    const floorData = floors.find(f => f.id === floorId);
    if (!floorData || !floorData.viewBox) return null;
    const [, , vbW, vbH] = floorData.viewBox.split(' ').map(Number);
    // bgImage вписывается в MAP_SIZE × MAP_SIZE с сохранением пропорций
    const fit = Math.min(MAP_SIZE / vbW, MAP_SIZE / vbH);
    const rw = vbW * fit;
    const rh = vbH * fit;
    // Letterbox отступы (bgImage центрируется в MAP_SIZE)
    const ox = (MAP_SIZE - rw) / 2;
    const oy = (MAP_SIZE - rh) / 2;
    return { vbW, vbH, fit, rw, rh, ox, oy };
}

// Экранные координаты → SVG координаты (0..vbW × 0..vbH)
// Результат не зависит от размера окна
function screenToSVG(screenX, screenY, floorId) {
    const p = getSVGRenderParams(floorId);
    if (!p) return null;
    const { fit, ox, oy } = p;
    const tx = currentTransform.x;
    const ty = currentTransform.y;
    const s  = currentTransform.scale;
    // Инверсия: screen → wrapper → SVG
    const svgX = ((screenX - tx) / s - ox) / fit;
    const svgY = ((screenY - ty) / s - oy) / fit;
    return { x: svgX, y: svgY };
}

// SVG координаты → wrapper-координаты (пиксели MAP_SIZE, при cssScale=1 tx=ty=0)
// Используется для расчёта целевой позиции навигации
function svgToScreen(svgX, svgY, floorId) {
    const p = getSVGRenderParams(floorId);
    if (!p) return null;
    const { fit, ox, oy } = p;
    // Позиция в wrapper-пространстве
    const px = svgX * fit + ox;
    const py = svgY * fit + oy;
    return { x: px, y: py };
}

// ── Мобильная раскладка ──────────────────────────────────────
// На узких экранах боковая панель становится нижним листом (bottom sheet,
// см. js/ui/sheet.js) — он всегда занимает как минимум SHEET_PEEK внизу,
// поэтому "видимая" область карты отсчитывается от верха, а не от левого края.
function isMobileLayout() {
    return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT}px)`).matches;
}

// ── Эффективный центр экрана ─────────────────────────────────
// Учитывает ширину панели локаций (десктоп) или высоту нижнего листа
// (мобильная раскладка): визуальный центр карты смещается от занятой области.
function getEffectiveCenter() {
    const cw = mapContainer.clientWidth;
    const ch = mapContainer.clientHeight;

    if (isMobileLayout()) {
        return { x: cw / 2, y: (ch - SHEET_PEEK) / 2 };
    }

    // Если панель открыта — левый край видимой области = PANEL_WIDTH
    const left = isPanelOpen ? PANEL_WIDTH : 0;
    return {
        x: left + (cw - left) / 2,
        y: ch / 2,
    };
}
