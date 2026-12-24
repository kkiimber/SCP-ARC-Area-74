// ================================================================
// Система координат карты.
// Все координаты локаций хранятся в SVG-пространстве (viewBox, обычно 0..1000).
// Три пространства, между которыми идёт пересчёт:
//
// холст (#map-stage): MAP_SIZE × MAP_SIZE пикселей, в него вписаны слои карты
// координаты локаций: 0..vbW × 0..vbH (viewBox этажа в js/data/floors.js,
//   обычно 0..1000), вписаны в холст с отступами ox, oy
// экран: холст после CSS transform (см. applyTransform в js/map/render.js)
//
// Цепочка: SVG coords → холст → экранные coords
//   svgX → px = svgX * fit + ox   (fit = rw/vbW = rh/vbH)
//   px   → screenX = px * cssScale + tx
//
// Координаты локаций (0..1000) НЕЗАВИСИМЫ от размера окна —
// они всегда в SVG-пространстве viewBox.
// ================================================================

function getSVGRenderParams(floorId) {
    const floorData = floors.find(f => f.id === floorId);
    if (!floorData || !floorData.viewBox) return null;
    const [, , vbW, vbH] = floorData.viewBox.split(' ').map(Number);
    // Вписываем в MAP_SIZE × MAP_SIZE с сохранением пропорций
    const fit = Math.min(MAP_SIZE / vbW, MAP_SIZE / vbH);
    const rw = vbW * fit;
    const rh = vbH * fit;
    // Отступы от краёв холста (содержимое центрируется в MAP_SIZE)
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
    // Инверсия: экран → холст → SVG
    const svgX = ((screenX - tx) / s - ox) / fit;
    const svgY = ((screenY - ty) / s - oy) / fit;
    return { x: svgX, y: svgY };
}

// SVG координаты → координаты на холсте (пиксели MAP_SIZE, при cssScale=1 tx=ty=0)
// Используется для расчёта целевой позиции навигации
function svgToScreen(svgX, svgY, floorId) {
    const p = getSVGRenderParams(floorId);
    if (!p) return null;
    const { fit, ox, oy } = p;
    // Позиция на холсте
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

// ── Видимая область карты ────────────────────────────────────
// Часть экрана, не закрытая интерфейсом: на десктопе — правее открытой панели
// локаций, в мобильной раскладке — выше "выглядывающей" части нижнего листа.
function getVisibleArea() {
    const width = mapContainer.clientWidth;
    const height = mapContainer.clientHeight;

    if (isMobileLayout()) {
        return { left: 0, width, height: height - SHEET_PEEK };
    }

    const left = isPanelOpen ? PANEL_WIDTH : 0;
    return { left, width: width - left, height };
}

// Центр видимой области: сюда прилетает камера и отсюда считается зум кнопками
function getEffectiveCenter() {
    const area = getVisibleArea();
    return {
        x: area.left + area.width / 2,
        y: area.height / 2,
    };
}

// Где на холсте находится сам рисунок, без пустых полей файла
function getContentBounds() {
    const bounds = mapContentBounds[useAlternativeDesign ? 'alternative' : 'default'];
    const fit = MAP_SIZE / Math.max(mapCanvas.width, mapCanvas.height);
    const ox = (MAP_SIZE - mapCanvas.width * fit) / 2;
    const oy = (MAP_SIZE - mapCanvas.height * fit) / 2;
    return {
        x: ox + bounds.x * fit,
        y: oy + bounds.y * fit,
        width: bounds.width * fit,
        height: bounds.height * fit,
    };
}
