// Переход к конкретной локации из панели: смена этажа, анимация камеры,
// выделение элемента в списке и временный маркер на карте.

// Navigation to location with smooth animation
function navigateToLocation(locationId) {
    if (isAnimating) return;
    hasUserInteracted = true;

    const location = locations.find(l => l.id === locationId);
    if (!location) return;

    // Switch floor if needed first
    const floorChanged = location.floor !== currentFloor && !floorTransitionInProgress;
    if (floorChanged) {
        switchFloorWithAnimation(location.floor);

        floorBtns.forEach(b => {
            b.classList.toggle('active', parseInt(b.dataset.floor) === location.floor);
        });
    }

    const flyToLocation = () => {
        const targetScale = 10;

        // Позиция точки в wrapper-пространстве при cssScale=1, tx=ty=0
        const pt = svgToScreen(location.coordinates.x, location.coordinates.y, location.floor);
        if (!pt) return;

        // Центр относительно видимой области (с учётом панели слева)
        const ec = getEffectiveCenter();
        const targetX = ec.x - pt.x * targetScale;
        const targetY = ec.y - pt.y * targetScale;

        animateNavigation(targetX, targetY, targetScale);
    };

    if (floorChanged) {
        // Ждём ровно столько, сколько идёт crossfade этажей (0.5s, см.
        // switchFloorWithAnimation/.floor-container transition в css/style.css) —
        // без этого камера начинала бы двигаться по ещё невидимому этажу.
        setTimeout(flyToLocation, 500);
    } else {
        // Этаж тот же — ждать нечего, летим сразу
        flyToLocation();
    }

    // Обновляем UI выбранной локации
    updateSelectedLocation(locationId);
}

function updateSelectedLocation(locationId) {
    // Очищаем предыдущий таймер для этой локации
    if (selectionTimers.has(locationId)) {
        clearTimeout(selectionTimers.get(locationId));
        selectionTimers.delete(locationId);
    }

    // Убираем выделение со всех локаций
    document.querySelectorAll('.location-item-new').forEach(item => {
        item.classList.remove('selected');
    });

    // Выделяем выбранную локацию (и подсвечиваем в каждой копии — например,
    // одновременно в основном списке и в "Недавних", если она там тоже есть)
    const selectedItems = document.querySelectorAll(`.location-item-new[data-id="${locationId}"]`);
    if (selectedItems.length) {
        selectedItems.forEach(item => item.classList.add('selected'));

        // Устанавливаем таймер для снятия выделения через 5 секунд
        const timer = setTimeout(() => {
            selectedItems.forEach(item => item.classList.remove('selected'));
            selectionTimers.delete(locationId);
        }, 5000);

        selectionTimers.set(locationId, timer);
    }

    selectedLocationId = locationId;
    updateLocationHash(locationId);
    addToRecentLocations(locationId);
}

// ── Ссылка на локацию (#loc=<id>) ────────────────────────────────
// Работает на чистом статическом хостинге (в т.ч. GitHub Pages): hash
// никогда не уходит на сервер, это целиком клиентская логика на одной
// странице — никакой серверной маршрутизации не требуется.

// Обновляет URL без перезагрузки страницы и без замусоривания истории браузера
// (replaceState, а не pushState — иначе "назад" листал бы каждую локацию).
function updateLocationHash(locationId) {
    if (!window.history || !window.history.replaceState) return;
    const url = new URL(window.location.href);
    url.hash = `loc=${locationId}`;
    window.history.replaceState(null, '', url);
}

// Читает #loc=<id> из URL при старте и летит камерой к этой локации.
function applyLocationFromURL() {
    const match = window.location.hash.match(/#loc=(\d+)/);
    if (!match) return;
    const id = parseInt(match[1], 10);
    if (locations.some(l => l.id === id)) {
        navigateToLocation(id);
    }
}

// Копирует ссылку на текущую выбранную локацию (или просто на карту,
// если ничего не выбрано) в буфер обмена.
function copyLocationLink(buttonEl) {
    if (!navigator.clipboard || !navigator.clipboard.writeText) return;

    const url = new URL(window.location.href);
    if (selectedLocationId !== null) {
        url.hash = `loc=${selectedLocationId}`;
    }

    navigator.clipboard.writeText(url.toString()).then(() => {
        if (!buttonEl) return;
        buttonEl.classList.add('copied');
        setTimeout(() => buttonEl.classList.remove('copied'), 1500);
    }).catch(() => { /* буфер обмена недоступен (например, страница открыта без HTTPS) */ });
}

// Animate navigation
function animateNavigation(targetX, targetY, targetScale) {
    isAnimating = true;

    const startX = currentTransform.x;
    const startY = currentTransform.y;
    const startScale = currentTransform.scale;

    const startTime = performance.now();
    const duration = 600;

    function step(timestamp) {
        if (!isAnimating) return;

        const elapsed = timestamp - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeProgress = easeInOutCubic(progress);

        currentTransform.x = startX + (targetX - startX) * easeProgress;
        currentTransform.y = startY + (targetY - startY) * easeProgress;
        currentTransform.scale = startScale + (targetScale - startScale) * easeProgress;

        applyTransform();
        zoomLevel.textContent = `${Math.round(currentTransform.scale / baseScale * 5)}%`;

        if (progress < 1) {
            animationFrameId = requestAnimationFrame(step);
        } else {
            isAnimating = false;
            animationFrameId = null;
        }
    }

    animationFrameId = requestAnimationFrame(step);
}

// Easing function
function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
