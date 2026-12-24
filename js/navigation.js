// Переход к конкретной локации из панели: смена этажа, перелёт камеры
// и выделение элемента в списке.

let flightTimerId = null; // перелёт ждёт, пока сменится этаж

// Navigation to location with smooth animation.
// Всегда побеждает последний выбор: если этаж ещё меняется или камера ещё
// летит к другой локации, прежний переход отменяется.
function navigateToLocation(locationId) {
    const location = locations.find(l => l.id === locationId);
    if (!location) return;

    cancelFlight();
    stopCamera();
    isViewFitted = false;

    // Если этаж другой, сначала ждём, пока он проявится, — иначе камера
    // начинала бы двигаться по ещё невидимому этажу
    if (location.floor !== currentFloor) {
        switchFloor(location.floor);
        flightTimerId = setTimeout(() => flyToLocation(location), FLOOR_FADE_MS);
    } else {
        flyToLocation(location);
    }

    // Обновляем UI выбранной локации
    updateSelectedLocation(locationId);
}

function flyToLocation(location) {
    const targetScale = 10;

    // Позиция точки на холсте при cssScale=1, tx=ty=0
    const pt = svgToScreen(location.coordinates.x, location.coordinates.y, location.floor);
    if (!pt) return;

    // Центр относительно видимой области (с учётом панели слева)
    const ec = getEffectiveCenter();
    animateCamera({
        x: ec.x - pt.x * targetScale,
        y: ec.y - pt.y * targetScale,
        scale: targetScale,
    }, 600);
}

function cancelFlight() {
    clearTimeout(flightTimerId);
}

function updateSelectedLocation(locationId) {
    // Очищаем предыдущий таймер
    clearTimeout(selectionTimerId);

    // Выделяем выбранную локацию в списке и снимаем выделение с прежней
    document.querySelectorAll('.location-item-new').forEach(item => {
        item.classList.toggle('selected', Number(item.dataset.id) === locationId);
    });

    // Снимаем выделение через 5 секунд
    selectionTimerId = setTimeout(() => {
        document.querySelectorAll('.location-item-new.selected').forEach(item => {
            item.classList.remove('selected');
        });
    }, 5000);

    selectedLocationId = locationId;
    updateLocationHash(locationId);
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
