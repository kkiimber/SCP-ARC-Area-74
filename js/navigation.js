// Переход к конкретной локации из панели: смена этажа, анимация камеры,
// выделение элемента в списке и временный маркер на карте.

// Navigation to location with smooth animation
function navigateToLocation(locationId) {
    if (isAnimating) return;
    hasUserInteracted = true;

    const location = locations.find(l => l.id === locationId);
    if (!location) return;

    // Switch floor if needed first
    if (location.floor !== currentFloor && !floorTransitionInProgress) {
        switchFloorWithAnimation(location.floor);

        floorBtns.forEach(b => {
            b.classList.toggle('active', parseInt(b.dataset.floor) === location.floor);
        });
    }

    // Wait for floor to load before calculating position
    setTimeout(() => {
        const targetScale = 10;
        const cw = mapContainer.clientWidth;
        const ch = mapContainer.clientHeight;

        // Позиция точки в wrapper-пространстве при cssScale=1, tx=ty=0
        const pt = svgToScreen(location.coordinates.x, location.coordinates.y, location.floor);
        if (!pt) return;

        // Центр относительно видимой области (с учётом панели слева)
        const ec = getEffectiveCenter();
        const targetX = ec.x - pt.x * targetScale;
        const targetY = ec.y - pt.y * targetScale;

        animateNavigation(targetX, targetY, targetScale);
    }, 700);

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

    // Выделяем выбранную локацию
    const selectedItem = document.querySelector(`.location-item-new[data-id="${locationId}"]`);
    if (selectedItem) {
        selectedItem.classList.add('selected');

        // Устанавливаем таймер для снятия выделения через 5 секунд
        const timer = setTimeout(() => {
            selectedItem.classList.remove('selected');
            selectionTimers.delete(locationId);
        }, 5000);

        selectionTimers.set(locationId, timer);
    }
}

// Animate navigation
function animateNavigation(targetX, targetY, targetScale) {
    isAnimating = true;

    const startX = currentTransform.x;
    const startY = currentTransform.y;
    const startScale = currentTransform.scale;

    const startTime = performance.now();
    const duration = 1000;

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
