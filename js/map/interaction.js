// Ввод пользователя: зум (кнопки/колесо), перетаскивание, инерция, границы карты.

// Zoom functions
function zoom(direction) {
    if (isAnimating) return;
    hasUserInteracted = true;
    const step = currentTransform.scale * 0.1; // 10% of current scale
    let newScale = currentTransform.scale + (direction * step);

    // Limit zoom range (1.0-20.0)
    newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
    // Зум относительно визуального центра (с учётом панели)
    const zoomCenter = getEffectiveCenter();
    const scaleFactor = newScale / currentTransform.scale;
    currentTransform.x = zoomCenter.x - (zoomCenter.x - currentTransform.x) * scaleFactor;
    currentTransform.y = zoomCenter.y - (zoomCenter.y - currentTransform.y) * scaleFactor;

    currentTransform.scale = newScale;

    applyTransform();
    zoomLevel.textContent = `${Math.round(newScale / baseScale * 5)}%`;
}

function handleWheel(e) {
    if (isAnimating) return;
    e.preventDefault();
    hasUserInteracted = true;

    // Запоминаем позицию мыши от последнего события
    const rect = mapContainer.getBoundingClientRect();
    wheelMouseX = e.clientX - rect.left;
    wheelMouseY = e.clientY - rect.top;

    // Нормализуем delta: разные браузеры дают разные значения
    // deltaMode 0 = пиксели, 1 = строки (~16px), 2 = страницы (~600px)
    const delta = e.deltaMode === 0 ? e.deltaY :
                  e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY * 600;
    wheelAccum += delta;

    // Применяем зум один раз за кадр браузера — не чаще
    if (!wheelRafId) {
        wheelRafId = requestAnimationFrame(() => {
            if (!isAnimating && wheelAccum !== 0) {
                const direction = wheelAccum < 0 ? 1 : -1;
                // Чувствительность: 10% за одно "событие" (~120 пикселей delta)
                const zoomFactor = Math.pow(1.1, Math.abs(wheelAccum) / 120);
                let newScale = direction > 0
                    ? currentTransform.scale * zoomFactor
                    : currentTransform.scale / zoomFactor;
                newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));

                const scaleFactor = newScale / currentTransform.scale;
                currentTransform.x = wheelMouseX - (wheelMouseX - currentTransform.x) * scaleFactor;
                currentTransform.y = wheelMouseY - (wheelMouseY - currentTransform.y) * scaleFactor;
                currentTransform.scale = newScale;

                applyTransform();
                zoomLevel.textContent = `${Math.round(newScale / baseScale * 5)}%`;
            }
            wheelAccum = 0;
            wheelRafId = null;
        });
    }
}

// Прерывает активную CSS-инерцию без телепортации.
// Читает реальную визуальную позицию wrapper-а из computed style
// и записывает в currentTransform — карта остаётся там где была.
function cancelInertia() {
    if (!inertiaRafId) return;
    clearTimeout(inertiaRafId);
    inertiaRafId = null;

    // CSS transition ещё идёт — wrapper визуально на полпути.
    // currentTransform уже содержит КОНЕЧНУЮ позицию симуляции.
    // Читаем фактическую матрицу трансформации в момент прерывания.
    const anyWrapper = floorWrappers.values().next().value;
    if (anyWrapper) {
        const m = new DOMMatrix(getComputedStyle(anyWrapper).transform);
        // m.e = translateX, m.f = translateY, m.a = scaleX (= scaleY для uniform scale)
        if (isFinite(m.e) && isFinite(m.f) && m.a > 0) {
            currentTransform.x     = m.e;
            currentTransform.y     = m.f;
            currentTransform.scale = m.a;
        }
    }

    setWrapperTransition('');   // убираем transition
    setDragWillChange(false);
    applyTransform();           // фиксируем прочитанную позицию
}

// Dragging functions
function startDrag(e) {
    if (isAnimating) return;
    if (e.button !== 0) return;
    // Прерываем инерцию при новом захвате
    cancelInertia();
    velocityX = 0; velocityY = 0;
    pointerHistory.length = 0;
    isDragging = true;
    lastMousePosition = { x: e.clientX, y: e.clientY };
    lastDragTime = performance.now();
    // Записываем стартовую точку — даже без mousemove знаем откуда начали
    pointerHistory.push({ x: e.clientX, y: e.clientY, t: lastDragTime });
    setDragWillChange(true);
    document.getElementById('map-overlay').style.cursor = 'grabbing';
}

// ── Границы ───────────────────────────────────────────────────
// Карта не может уйти дальше чем на MAP_SIZE*0.5 за пределы экрана.
// При нарушении границы — анимированный возврат.
function getBounds() {
    const cw = mapContainer.clientWidth;
    const ch = mapContainer.clientHeight;
    const s  = currentTransform.scale;
    const mapW = MAP_SIZE * s;
    const mapH = MAP_SIZE * s;
    const pad  = MAP_SIZE * 0.5 * s;

    // Мобильная раскладка: нижний лист занимает низ экрана, а не левый край
    if (isMobileLayout()) {
        return {
            minX: cw - mapW - pad,
            maxX: pad,
            minY: (ch - SHEET_PEEK) - mapH - pad,
            maxY: pad,
        };
    }

    // Левая граница сдвигается на ширину панели — карта не уходит под неё
    const panelOffset = isPanelOpen ? PANEL_WIDTH : 0;
    return {
        minX: panelOffset + (cw - panelOffset) - mapW - pad,
        maxX: panelOffset + pad,
        minY: ch - mapH - pad,
        maxY: pad,
    };
}

function clampToBounds(x, y) {
    const b = getBounds();
    return {
        x: Math.max(b.minX, Math.min(b.maxX, x)),
        y: Math.max(b.minY, Math.min(b.maxY, y)),
    };
}

function isOutOfBounds() {
    const b = getBounds();
    return currentTransform.x < b.minX || currentTransform.x > b.maxX ||
           currentTransform.y < b.minY || currentTransform.y > b.maxY;
}

// Возврат в границы — CSS transition на compositor thread.
// Не зависит от FPS, работает в GMod/WebView.
function animateReturnToBounds() {
    const clamped = clampToBounds(currentTransform.x, currentTransform.y);
    if (clamped.x === currentTransform.x && clamped.y === currentTransform.y) return;

    setDragWillChange(true);
    setWrapperTransition('transform 380ms cubic-bezier(0.25,0.46,0.45,0.94)');
    currentTransform.x = clamped.x;
    currentTransform.y = clamped.y;
    applyTransform();

    setTimeout(function() {
        setWrapperTransition('');
        setDragWillChange(false);
    }, 400);
}

function drag(e) {
    if (!isDragging || isAnimating) return;

    const now = performance.now();
    const dx = e.clientX - lastMousePosition.x;
    const dy = e.clientY - lastMousePosition.y;
    const dt = now - lastDragTime || 16;

    // Абсолютная позиция + timestamp. Удаляем старые, оставляем минимум 2
    // (начало и конец окна) чтобы не потерять вектор направления.
    pointerHistory.push({ x: e.clientX, y: e.clientY, t: now });
    while (pointerHistory.length > 2 &&
           now - pointerHistory[0].t > INERTIA_WINDOW) {
        pointerHistory.shift();
    }

    currentTransform.x += dx;
    currentTransform.y += dy;
    lastMousePosition = { x: e.clientX, y: e.clientY };
    lastDragTime = now;

    if (!dragRafId) {
        dragRafId = requestAnimationFrame(() => {
            applyTransform();
            dragRafId = null;
        });
    }
}

function endDrag(e) {
    if (!isDragging) return;
    isDragging = false;
    setDragWillChange(false);
    document.getElementById('map-overlay').style.cursor = 'grab';
    cancelInertia();

    const now2 = performance.now();
    // Финальная позиция: из события mouseup если есть, иначе из последнего drag
    const finalX = (e && e.clientX) ? e.clientX : lastMousePosition.x;
    const finalY = (e && e.clientY) ? e.clientY : lastMousePosition.y;
    pointerHistory.push({ x: finalX, y: finalY, t: now2 });

    // Берём точки за последние INERTIA_WINDOW мс.
    // Если все точки уложились в окно (короткий флик) — берём все.
    const cutoff = now2 - INERTIA_WINDOW;
    const recent = pointerHistory.filter(p => p.t >= cutoff);
    pointerHistory.length = 0;

    if (recent.length >= 2) {
        // Скорость в пикселях/секунду — не зависит от FPS.
        // При низком FPS (GMod ~20fps) dt большой, но скорость та же.
        const first = recent[0];
        const last  = recent[recent.length - 1];
        const dt = Math.max(last.t - first.t, 8); // мс, минимум 8
        velocityX = (last.x - first.x) / dt * 1000; // px/сек
        velocityY = (last.y - first.y) / dt * 1000;
    } else {
        velocityX = 0;
        velocityY = 0;
    }

    // Максимальная скорость броска: 1500 px/сек
    const MAX_VEL = 1500;
    const speed = Math.hypot(velocityX, velocityY);
    if (speed > MAX_VEL) {
        velocityX = velocityX / speed * MAX_VEL;
        velocityY = velocityY / speed * MAX_VEL;
    }

    // Минимальный порог: < 50 px/сек = случайный микросдвиг
    if (speed < 50) {
        velocityX = 0; velocityY = 0;
        animateReturnToBounds();
        return;
    }

    // Симулируем затухание численно — чистый JS, без DOM.
    // Находим конечную точку и длительность ЗАРАНЕЕ,
    // затем делаем один вызов CSS transition.
    // Браузер анимирует на compositor thread — 0 JS-кадров во время броска,
    // работает одинаково при любом FPS.
    const FRICTION_PER_SEC = 0.002;
    const STOP_PX_SEC = 30;
    const SIM_STEP_MS = 16;
    const frictionPerStep = Math.pow(FRICTION_PER_SEC, SIM_STEP_MS / 1000);
    let simX = currentTransform.x, simY = currentTransform.y;
    let simVx = velocityX, simVy = velocityY;
    let simMs = 0;
    while (Math.hypot(simVx, simVy) > STOP_PX_SEC && simMs < 3000) {
        simVx *= frictionPerStep;
        simVy *= frictionPerStep;
        simX  += simVx * SIM_STEP_MS / 1000;
        simY  += simVy * SIM_STEP_MS / 1000;
        simMs += SIM_STEP_MS;
    }
    const endPos = clampToBounds(simX, simY);

    // GPU-слой на время анимации: браузер двигает текстуру без перерисовки SVG
    setDragWillChange(true);
    setWrapperTransition('transform ' + simMs + 'ms cubic-bezier(0.25,0.46,0.45,0.94)');
    currentTransform.x = endPos.x;
    currentTransform.y = endPos.y;
    applyTransform();

    // По завершении — снимаем GPU-слой (качество восстанавливается)
    inertiaRafId = setTimeout(function() {
        inertiaRafId = null;
        setWrapperTransition('');
        setDragWillChange(false);
        velocityX = 0; velocityY = 0;
    }, simMs + 32);
}

// ── Мультитач: pinch-zoom и маршрутизация Pointer Events ────────────
// startDrag/drag/endDrag выше написаны в терминах clientX/clientY/button —
// у Pointer Events те же поля, что и у мыши, так что однопальцевый drag
// использует их без изменений. Здесь — только диспетчеризация 1 vs 2 пальца
// и сама логика pinch (её у mouse-версии не было в принципе).

function getPinchDistance() {
    const pts = [...activePointers.values()];
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
}

function getPinchMidpoint() {
    const pts = [...activePointers.values()];
    const rect = mapContainer.getBoundingClientRect();
    return {
        x: (pts[0].x + pts[1].x) / 2 - rect.left,
        y: (pts[0].y + pts[1].y) / 2 - rect.top,
    };
}

function startPinch() {
    isPinching = true;
    isDragging = false;
    cancelInertia();
    pinchStartDistance = getPinchDistance();
    pinchStartScale = currentTransform.scale;
}

function updatePinch() {
    if (!isPinching || pinchStartDistance < 1) return;
    const dist = getPinchDistance();
    const mid = getPinchMidpoint();

    let newScale = pinchStartScale * (dist / pinchStartDistance);
    newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));

    const scaleFactor = newScale / currentTransform.scale;
    currentTransform.x = mid.x - (mid.x - currentTransform.x) * scaleFactor;
    currentTransform.y = mid.y - (mid.y - currentTransform.y) * scaleFactor;
    currentTransform.scale = newScale;

    applyTransform();
    zoomLevel.textContent = `${Math.round(newScale / baseScale * 5)}%`;
}

function handlePointerDown(e) {
    if (isAnimating) return;
    hasUserInteracted = true;

    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (e.target.setPointerCapture) {
        try { e.target.setPointerCapture(e.pointerId); } catch (err) { /* палец уже отпущен */ }
    }

    if (activePointers.size === 2) {
        startPinch();
    } else if (activePointers.size === 1) {
        startDrag(e);
    }
}

function handlePointerMove(e) {
    if (!activePointers.has(e.pointerId)) return;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointers.size >= 2) {
        updatePinch();
        return;
    }
    if (isPinching) return; // второй палец отпущен — ждём pointerup, не дёргаем drag
    drag(e);
}

function handlePointerUp(e) {
    activePointers.delete(e.pointerId);

    if (isPinching) {
        if (activePointers.size < 2) {
            isPinching = false;
            // Если остался один палец — продолжаем им обычный drag с текущей точки
            const remaining = activePointers.values().next().value;
            if (remaining) {
                isDragging = true;
                lastMousePosition = { x: remaining.x, y: remaining.y };
                lastDragTime = performance.now();
                pointerHistory.length = 0;
                pointerHistory.push({ x: remaining.x, y: remaining.y, t: lastDragTime });
            }
        }
        return;
    }

    if (activePointers.size === 0) {
        endDrag(e);
    }
}
