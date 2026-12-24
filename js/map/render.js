// Холст карты и "камера": создание холста, применение transform, вписывание
// карты в экран, перелёты, реакция на изменение размеров окна и панели.

// Единственный элемент, который двигается и масштабируется. Внутри — все слои
// карты (js/map/layers.js). Размер фиксированный, MAP_SIZE × MAP_SIZE.
let mapStage = null;

function initMapStage() {
    mapStage = document.createElement('div');
    mapStage.id = 'map-stage';
    mapStage.setAttribute('aria-hidden', 'true');
    mapStage.style.width = `${MAP_SIZE}px`;
    mapStage.style.height = `${MAP_SIZE}px`;

    // Прозрачный слой поверх карты, который ловит мышь и касания
    const overlay = document.createElement('div');
    overlay.id = 'map-overlay';

    mapContainer.innerHTML = '';
    mapContainer.appendChild(mapStage);
    mapContainer.appendChild(overlay);

    initMapLayers(mapStage);
}

// Применяет currentTransform к холсту и обновляет шкалу зума.
// Только 2D translate+scale и без постоянного will-change: тогда браузер
// перерисовывает вектор под каждый масштаб и подписи остаются чёткими даже
// во время зума. С 3D-трансформацией он растягивал бы готовую картинку,
// отсюда размытие.
function applyTransform() {
    const { x, y, scale } = currentTransform;
    mapStage.style.transform = `translate(${x}px,${y}px) scale(${scale})`;

    const zoomText = `${Math.round(scale / baseScale * 5)}%`;
    if (zoomLevel.textContent !== zoomText) zoomLevel.textContent = zoomText;
}

// will-change:transform включается ТОЛЬКО пока карту тащат или она докатывается:
// масштаб в это время не меняется, и браузер может двигать готовую картинку
// без перерисовки. При зуме — auto, SVG рисуется заново.
function setDragWillChange(active) {
    mapStage.style.willChange = active ? 'transform' : 'auto';
}

// Включить CSS transition (для инерции и возврата к границам)
function setStageTransition(val) {
    mapStage.style.transition = val;
    // Форсируем reflow сразу после назначения transition, ДО того как
    // вызывающий код в этом же тике поменяет transform (см. glideTo
    // в js/map/interaction.js). Без этого часть WebKit/встроенных браузеров
    // (iOS Safari, некоторые мобильные WebView) не успевает "увидеть" новый
    // transition к моменту смены transform и применяет её мгновенно, без
    // анимации — отсюда эффект "инерция телепортирует в конец".
    if (val) void mapStage.offsetHeight;
}

// ── Исходный вид: карта вписана в экран ───────────────────────
// Отступы рисунка от краёв видимой области. Справа больше: там столбец кнопок.
// На телефоне место важнее, а под кнопки попадает только пустой край карты.
const FIT_PADDING = 20;
const FIT_PADDING_RIGHT = 70;

function getFittedTransform() {
    const area = getVisibleArea();
    const content = getContentBounds();
    const width = area.width - FIT_PADDING - (isMobileLayout() ? FIT_PADDING : FIT_PADDING_RIGHT);
    const height = area.height - FIT_PADDING * 2;

    const scale = Math.max(MIN_SCALE, Math.min(width / content.width, height / content.height));
    return {
        x: area.left + FIT_PADDING + width / 2 - (content.x + content.width / 2) * scale,
        y: FIT_PADDING + height / 2 - (content.y + content.height / 2) * scale,
        scale,
    };
}

// ── Подгонка вида под видимую область ─────────────────────────
// Вызывается, когда область изменилась: окно, панель, дизайн карты.
// Если карта стоит в исходном положении — вписывает её заново, иначе
// сдвигает так, чтобы в центре осталось то же место, что и было.
let viewCenter = null; // центр видимой области при прошлой подгонке

function updateView(animate) {
    cancelGlide();

    const area = getVisibleArea();
    const prevCenter = viewCenter;
    viewCenter = getEffectiveCenter();

    // Отдалить можно до размера, при котором виден весь холст, включая пустые
    // поля: небольшой запас вокруг рисунка
    baseScale = MIN_SCALE = Math.max(1, Math.min(area.width, area.height)) / MAP_SIZE;

    // Если камера сейчас в полёте, поправляем точку, куда она летит
    const base = cameraTarget || currentTransform;
    if (!prevCenter || base.scale < MIN_SCALE) isViewFitted = true;

    const target = isViewFitted ? getFittedTransform() : {
        x: base.x + viewCenter.x - prevCenter.x,
        y: base.y + viewCenter.y - prevCenter.y,
        scale: base.scale,
    };

    if (animate || cameraTarget) {
        animateCamera(target, 300);
    } else {
        Object.assign(currentTransform, target);
        applyTransform();
    }
}

// Сброс вида (клавиша R)
function resetView() {
    cancelFlight();
    stopCamera();
    isViewFitted = true;
    updateView(false);
}

// ── Изменение размеров контейнера ─────────────────────────────
// GMod Q-menu (встроенный CEF-браузер) создаёт страницу размером 512×512 и
// только потом даёт ей настоящий размер вкладки, а в первый момент размер
// вообще может быть нулевым. Единого надёжного момента "точно готово" нет,
// поэтому просто следим за контейнером и подгоняем вид при каждом изменении.
function handleResize() {
    const width = mapContainer.clientWidth;
    const height = mapContainer.clientHeight;
    if (!width || !height) return;
    if (width === containerSize.width && height === containerSize.height) return;

    containerSize = { width, height };
    updateView(false);
}

function observeContainerResize() {
    window.addEventListener('resize', handleResize);
    window.addEventListener('load', handleResize);
    if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(handleResize).observe(mapContainer);
    }
}

// ── Перелёт камеры ────────────────────────────────────────────
// Новый перелёт отменяет предыдущий и начинается с того места, где камера сейчас
let cameraTarget = null; // куда летим, null — камера стоит
let cameraFrameId = null;

function animateCamera(target, duration) {
    stopCamera();
    releaseDrag();
    cancelGlide();
    isAnimating = true;
    cameraTarget = target;

    const from = { ...currentTransform };
    const startTime = performance.now();

    const step = (now) => {
        const progress = Math.max(0, Math.min((now - startTime) / duration, 1));
        const eased = easeInOutCubic(progress);

        currentTransform.x = from.x + (target.x - from.x) * eased;
        currentTransform.y = from.y + (target.y - from.y) * eased;
        currentTransform.scale = from.scale + (target.scale - from.scale) * eased;
        applyTransform();

        if (progress < 1) {
            cameraFrameId = requestAnimationFrame(step);
        } else {
            stopCamera();
        }
    };
    cameraFrameId = requestAnimationFrame(step);
}

function stopCamera() {
    cancelAnimationFrame(cameraFrameId);
    cameraFrameId = null;
    cameraTarget = null;
    isAnimating = false;
}

// Easing function
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
