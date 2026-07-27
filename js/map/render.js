// Рендер этажей карты: создание DOM/SVG-слоёв, переключение этажа/дизайна,
// применение transform, подгонка вида под контейнер.

// Create floor containers with inline SVG
function initFloorContainers() {
    mapContainer.innerHTML = '';
    floorWrappers.clear();

    Object.keys(svgImages).forEach(floor => {
        const container = document.createElement('div');
        container.className = 'floor-container';
        container.dataset.floor = floor;
        container.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;opacity:0;visibility:hidden;pointer-events:none;transition:opacity 0.5s ease-in-out;';

        // ОПТИМИЗАЦИЯ: единый div-обёртка для трансформаций.
        // Transform применяется к div, а не к SVG — браузер выносит его на отдельный
        // GPU-слой и двигает без перерисовки содержимого (compositing вместо painting).
        const wrapper = document.createElement('div');
        wrapper.className = 'map-transform-wrapper';
        // will-change заранее сообщает браузеру, что элемент будет трансформироваться —
        // GPU-слой создаётся сразу, а не в момент первого движения.
        // wrapper имеет фиксированный размер MAP_SIZE — SVG растеризуется
        // в этом разрешении. Начальное положение выставляется в resetViewToCenter().
        // transform:translateZ(0) — помещает wrapper на отдельный compositor-слой
        // без растеризации в фиксированную текстуру (в отличие от will-change:transform).
        // Браузер сам выбирает разрешение текстуры под текущий scale — качество не теряется.
        wrapper.style.cssText = `position:absolute;top:0;left:0;width:${MAP_SIZE}px;height:${MAP_SIZE}px;transform-origin:0 0;`;

        // Создаем два слоя для дизайнов
        const defaultSvg = createFloorSVG(floor, 'default');
        const alternativeSvg = createFloorSVG(floor, 'alternative');

        wrapper.appendChild(defaultSvg);
        wrapper.appendChild(alternativeSvg);
        container.appendChild(wrapper);
        mapContainer.appendChild(container);

        // Кэшируем ссылку на обёртку — querySelectorAll в каждом кадре не нужен
        floorWrappers.set(floor, wrapper);
    });

    // Add overlay
    const overlay = document.createElement('div');
    overlay.id = 'map-overlay';
    overlay.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;z-index:10;cursor:grab;';
    mapContainer.appendChild(overlay);

    // Show default floor
    showFloor(currentFloor);
}

// Создание слоя карты.
// Используем один SVG-элемент с двумя <image> внутри:
// - backgroundImage: сама карта (src = файл)
// - markerSvg: отдельный SVG для маркеров поверх
//
// SVG элемент занимает всё пространство wrapper-а (MAP_SIZE x MAP_SIZE),
// viewBox = "0 0 MAP_SIZE MAP_SIZE" чтобы пиксели wrapper = пиксели SVG.
// Карта (<image>) вписывается через preserveAspectRatio="xMidYMid meet".
// При CSS scale на wrapper-е браузер перерисовывает SVG-вектор в нужном
// разрешении — качество идеальное при любом приближении.
function createFloorSVG(floor, designType) {
    const wrapper = document.createElement('div');
    wrapper.classList.add('floor-svg', 'design-layer', `${designType}-design`);
    wrapper.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;';

    const designKey = designType === 'alternative' ? 'alternative' : 'default';
    const url = svgImages[floor][designKey];

    // Основной SVG — контейнер для карты и маркеров
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;overflow:hidden;';
    // viewBox совпадает с MAP_SIZE — координаты маркеров масштабируются правильно
    svg.setAttribute('viewBox', `0 0 ${MAP_SIZE} ${MAP_SIZE}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    // Фоновое изображение карты — занимает весь SVG с сохранением пропорций
    const bgImage = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    bgImage.setAttribute('href', url);
    bgImage.setAttribute('x', '0');
    bgImage.setAttribute('y', '0');
    bgImage.setAttribute('width', MAP_SIZE);
    bgImage.setAttribute('height', MAP_SIZE);
    bgImage.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    // decoding=async — браузер декодирует SVG в фоне, не блокируя main thread
    bgImage.setAttribute('decoding', 'async');

    svg.appendChild(bgImage);
    wrapper.appendChild(svg);

    // Слой маркеров — отдельный SVG, позиционированный поверх bgImage с учётом letterbox.
    // Координаты маркеров (0..1000) остаются в исходном viewBox этажа —
    // markerSvg получает тот же viewBox и позиционируется CSS-отступами ox/oy.
    const floorData = floors.find(f => f.id.toString() === floor);
    let vbW = 1000, vbH = 1000;
    if (floorData && floorData.viewBox) {
        const parts = floorData.viewBox.split(' ').map(Number);
        vbW = parts[2]; vbH = parts[3];
    }
    // bgImage с preserveAspectRatio="xMidYMid meet" внутри MAP_SIZE:
    //   fit = min(MAP_SIZE/vbW, MAP_SIZE/vbH)
    //   renderedW = vbW * fit, renderedH = vbH * fit
    //   offsetX = (MAP_SIZE - renderedW) / 2
    //   offsetY = (MAP_SIZE - renderedH) / 2
    const fit = Math.min(MAP_SIZE / vbW, MAP_SIZE / vbH);
    const rw = vbW * fit;
    const rh = vbH * fit;
    const ox = (MAP_SIZE - rw) / 2;
    const oy = (MAP_SIZE - rh) / 2;

    const markerSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    markerSvg.classList.add('marker-svg');
    // Позиционируем точно поверх bgImage (с учётом letterbox)
    markerSvg.style.cssText = `position:absolute;left:${ox}px;top:${oy}px;width:${rw}px;height:${rh}px;overflow:visible;pointer-events:none;`;
    markerSvg.setAttribute('viewBox', `0 0 ${vbW} ${vbH}`);
    markerSvg.setAttribute('preserveAspectRatio', 'none');

    wrapper.appendChild(markerSvg);
    return wrapper;
}

// Show specific floor — через opacity/visibility, без display:none
// display:none убирает элемент из render tree и сбрасывает GPU-слой,
// при следующем display:block браузер делает reflow и заново строит слой.
// opacity:0 + visibility:hidden сохраняет GPU-слой — переключение мгновенное.
function showFloor(floor) {
    const containers = document.querySelectorAll('.floor-container');
    containers.forEach(container => {
        const isTarget = container.dataset.floor === floor.toString();
        container.style.opacity = isTarget ? '1' : '0';
        container.style.visibility = isTarget ? 'visible' : 'hidden';
        container.style.pointerEvents = isTarget ? 'auto' : 'none';
        if (isTarget) {
            container.classList.add('active');
        } else {
            container.classList.remove('active');
        }
    });
    applyTransform();
}

// Load floor
function loadFloor(floor) {
    // Remove all temporary markers when switching floors
    removeAllTemporaryMarkers();
    showFloor(floor);
}

// Анимированное переключение этажа
function switchFloorWithAnimation(newFloor) {
    if (floorTransitionInProgress) return;
    floorTransitionInProgress = true;

    const currentFloorContainer = document.querySelector(`.floor-container[data-floor="${currentFloor}"]`);
    const newFloorContainer = document.querySelector(`.floor-container[data-floor="${newFloor}"]`);

    if (!currentFloorContainer || !newFloorContainer) {
        floorTransitionInProgress = false;
        return;
    }

    // Новый этаж уже имеет актуальный transform (applyTransform обновляет все wrapper-ы).
    // Просто переключаем opacity — никаких display:none/block, никакого reflow.
    newFloorContainer.style.zIndex = '2';
    currentFloorContainer.style.zIndex = '1';
    newFloorContainer.style.opacity = '1';
    newFloorContainer.style.visibility = 'visible';
    newFloorContainer.style.pointerEvents = 'auto';
    newFloorContainer.classList.add('active');

    setTimeout(() => {
        currentFloorContainer.style.opacity = '0';
        currentFloorContainer.style.visibility = 'hidden';
        currentFloorContainer.style.pointerEvents = 'none';
        currentFloorContainer.classList.remove('active');
        currentFloor = newFloor;
        floorTransitionInProgress = false;
    }, 500);
}

// Инициализация переключателя дизайна
function initDesignToggle() {
    const designToggle = document.getElementById('design-toggle');
    if (designToggle) {
        designToggle.addEventListener('change', function() {
            useAlternativeDesign = this.checked;
            switchDesignWithAnimation();
        });
    }
}

// Анимированное переключение дизайна
function switchDesignWithAnimation() {
    const allFloors = document.querySelectorAll('.floor-container');

    allFloors.forEach(container => {
        const defaultDesign = container.querySelector('.default-design');
        const alternativeDesign = container.querySelector('.alternative-design');

        if (useAlternativeDesign) {
            defaultDesign.classList.add('hidden');
            alternativeDesign.classList.add('active');
        } else {
            defaultDesign.classList.remove('hidden');
            alternativeDesign.classList.remove('active');
        }
    });
}

// Центрирование карты в контейнере при старте / после resize
// Карта (MAP_SIZE x MAP_SIZE) вписывается в контейнер с небольшим отступом
function resetViewToCenter() {
    const cw = mapContainer.clientWidth;
    const ch = mapContainer.clientHeight;

    // В некоторых браузерах (GMod Q-menu) размеры контейнера могут быть
    // 0 в момент первого вызова — layout ещё не посчитан.
    // Повторяем попытку: сначала через rAF, затем с задержкой 100/300мс.
    if (!cw || !ch) {
        requestAnimationFrame(() => {
            const cw2 = mapContainer.clientWidth;
            const ch2 = mapContainer.clientHeight;
            if (cw2 && ch2) { resetViewToCenter(); return; }
            setTimeout(() => {
                const cw3 = mapContainer.clientWidth;
                const ch3 = mapContainer.clientHeight;
                if (cw3 && ch3) { resetViewToCenter(); return; }
                setTimeout(resetViewToCenter, 300);
            }, 100);
        });
        return;
    }

    // Мобильная раскладка: панель — нижний лист, отступ снизу вместо слева
    if (isMobileLayout()) {
        const visH = ch - SHEET_PEEK;
        const fitScale = Math.min(cw / MAP_SIZE, visH / MAP_SIZE);
        baseScale = fitScale;
        MIN_SCALE = fitScale;
        currentTransform.scale = fitScale;
        currentTransform.x = (cw - MAP_SIZE * fitScale) / 2;
        currentTransform.y = (visH - MAP_SIZE * fitScale) / 2;
        applyTransform();
        zoomLevel.textContent = '5%';
        return;
    }

    // Вписываем карту в ВИДИМУЮ область (правее панели если она открыта)
    const left = isPanelOpen ? PANEL_WIDTH : 0;
    const visW = cw - left;
    const fitScale = Math.min(visW / MAP_SIZE, ch / MAP_SIZE);
    baseScale = fitScale;
    MIN_SCALE = fitScale;
    currentTransform.scale = fitScale;
    // Центр видимой области: отступ панели + половина оставшегося места
    currentTransform.x = left + (visW - MAP_SIZE * fitScale) / 2;
    currentTransform.y = (ch - MAP_SIZE * fitScale) / 2;
    applyTransform();
    zoomLevel.textContent = '5%';
}

// ── Автоподгонка при изменении размеров контейнера ──────────────
// GMod Q-menu (встроенный CEF-браузер) на первых кадрах иногда сообщает
// НЕНУЛЕВОЙ, но ещё неверный размер #map-container (например, размер
// экрана вместо размера вкладки), который чуть позже сам исправляется —
// без единого надёжного момента "точно готово". Проверки clientWidth===0
// в resetViewToCenter() для такого случая недостаточно: размер не нулевой,
// просто неправильный, из-за чего карта на старте оказывается сильно
// отдалена и смещена. Пока пользователь сам не тронул карту
// (hasUserInteracted), переподгоняем вид при каждом фактическом
// изменении размера контейнера — независимо от его причины.
function observeContainerResize() {
    if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => {
            if (hasUserInteracted || isAnimating) return;
            resetViewToCenter();
        });
        observer.observe(mapContainer);
        return;
    }

    // Фолбэк для старых CEF без ResizeObserver — короткий опрос на старте
    let attempts = 0;
    const pollId = setInterval(() => {
        attempts++;
        if (hasUserInteracted || attempts > 20) {
            clearInterval(pollId);
            return;
        }
        if (!isAnimating) resetViewToCenter();
    }, 250);
}

// Сброс вида
function resetView() {
    if (isAnimating) return;
    resetViewToCenter();
    zoomLevel.textContent = `${Math.round(currentTransform.scale / baseScale * 5)}%`;
    // Убираем все временные маркеры
    removeAllTemporaryMarkers();
}

// Handle window resize
function handleResize() {
    if (isAnimating) return;

    const newWidth = mapContainer.clientWidth;
    const newHeight = mapContainer.clientHeight;

    if (newWidth === containerSize.width && newHeight === containerSize.height) {
        return;
    }

    containerSize = { width: newWidth, height: newHeight };
    applyTransform();
}

// Apply current transform.
// Используем translate+scale без translate3d/translateZ:
// 3D-трансформация создаёт compositing layer с фиксированной растеризацией —
// при зуме браузер масштабирует текстуру вместо перерисовки SVG, отсюда blur.
// 2D transform не создаёт compositing layer → браузер рисует SVG векторно
// на каждый кадр → качество идеальное при любом масштабе.
function applyTransform() {
    const t = `translate(${currentTransform.x}px,${currentTransform.y}px) scale(${currentTransform.scale})`;
    floorWrappers.forEach(w => { w.style.transform = t; });
}

// will-change:transform включается ТОЛЬКО во время активного drag —
// в этот момент scale не меняется, браузер может безопасно
// закешировать текстуру и двигать её на GPU без перерисовки.
// При зуме (scale меняется) — will-change:auto, SVG рисуется заново.
function setDragWillChange(active) {
    floorWrappers.forEach(w => {
        w.style.willChange = active ? 'transform' : 'auto';
    });
}

// Включить CSS transition (для инерции и возврата к границам)
function setWrapperTransition(val) {
    floorWrappers.forEach(w => {
        w.style.transition = val;
        // Форсируем reflow сразу после назначения transition, ДО того как
        // вызывающий код в этом же тике поменяет transform (см. endDrag/
        // animateReturnToBounds в js/map/interaction.js). Без этого часть
        // WebKit/встроенных браузеров (iOS Safari, некоторые мобильные
        // WebView) не успевает "увидеть" новый transition к моменту смены
        // transform и применяет её мгновенно, без анимации — на десктопном
        // Chromium (в т.ч. CEF в GMod) это обычно проходит незаметно, а на
        // мобильных браузерах и даёт эффект "инерция телепортирует в конец".
        if (val) void w.offsetHeight;
    });
}
