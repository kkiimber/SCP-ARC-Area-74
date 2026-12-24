// Точка входа: связывает все модули, вешает обработчики событий, стартует приложение.

// Инициализация нового UI
function initNewUI() {
    initNewPanel();
    renderCategories();
    setupSearch();
    setupHotkeys();
    updatePanelHandlers();
    setupInfoModal();
    setupNotice();
    initBottomSheet();
}

// Настройка горячих клавиш: R — сброс вида, / — фокус на поиск,
// Esc — очистить поиск (или снять с него фокус, если он уже пуст).
// R и / не должны перехватываться, пока пользователь печатает в поле —
// иначе, например, буква "r" в поисковом запросе сбрасывала бы вид.
function setupHotkeys() {
    document.addEventListener('keydown', (e) => {
        const activeTag = document.activeElement && document.activeElement.tagName;
        const isTyping = activeTag === 'INPUT' || activeTag === 'TEXTAREA';

        if ((e.key === 'r' || e.key === 'R' || e.key === 'К' || e.key === 'к') && !isTyping) {
            e.preventDefault();
            resetView();
            return;
        }

        if (e.key === '/' && !isTyping) {
            e.preventDefault();
            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.focus();
            return;
        }

        if (e.key === 'Escape' && document.activeElement && document.activeElement.id === 'search-input') {
            const searchInput = document.activeElement;
            if (searchQuery) {
                searchInput.value = '';
                searchQuery = '';
                filterLocations();
            } else {
                searchInput.blur();
            }
        }
    });
}

// Счётчик координат под курсором. Обновляется не чаще 10 раз в секунду:
// GMod заново копирует в игру весь кадр страницы при любом её изменении, и на
// каждое движение мыши это заметно грузит процессор.
const COORDINATES_INTERVAL_MS = 100;

function setupCoordinatesDisplay(mapOverlay) {
    const display = document.getElementById('coordinates-display');
    let pointer = null;
    let timerId = null;

    const show = (text) => {
        if (display.textContent !== text) display.textContent = text;
    };

    mapOverlay.addEventListener('mousemove', (e) => {
        pointer = { x: e.clientX, y: e.clientY };
        if (timerId) return;

        timerId = setTimeout(() => {
            timerId = null;
            if (isAnimating || !pointer) return;

            const rect = mapContainer.getBoundingClientRect();
            const coords = screenToSVG(pointer.x - rect.left, pointer.y - rect.top, currentFloor);
            if (coords) show(`X: ${Math.round(coords.x)}, Y: ${Math.round(coords.y)}`);
        }, COORDINATES_INTERVAL_MS);
    });

    // Мышь ушла со страницы
    document.addEventListener('mouseleave', () => {
        pointer = null;
        show('X: 0, Y: 0');
    });
}

// Initialize
function init() {
    // Во встроенном браузере GMod кнопки "полный экран" и "скопировать ссылку"
    // не работают — css/style.css прячет их по этому классу
    document.documentElement.classList.toggle('in-game', IS_IN_GAME);

    // Инициализация нового UI
    initNewUI();

    // Холст карты со слоями всех этажей
    initMapStage();

    // Event listeners for zoom controls
    zoomInBtn.addEventListener('click', () => zoom(2));
    zoomOutBtn.addEventListener('click', () => zoom(-2));

    // Event listeners for floor controls
    floorBtns.forEach(btn => {
        btn.addEventListener('click', () => switchFloor(parseInt(btn.dataset.floor)));
    });

    // Map dragging events
    const mapOverlay = document.getElementById('map-overlay');
    setupCoordinatesDisplay(mapOverlay);

    // Pan (мышь/тач одним пальцем) и pinch-zoom (тач двумя пальцами) —
    // Pointer Events унифицируют ввод, реальная логика в js/map/interaction.js
    mapOverlay.addEventListener('pointerdown', (e) => {
        if (isAnimating) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        e.preventDefault();
        handlePointerDown(e);
    });
    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);
    document.addEventListener('pointercancel', handlePointerUp);
    document.addEventListener('mouseleave', () => endDrag());

    // Zoom with mouse wheel
    mapContainer.addEventListener('wheel', handleWheel, { passive: false });

    // Вписываем карту в экран сейчас и дальше при каждом изменении размеров
    handleResize();
    observeContainerResize();

    // Инициализация переключателя дизайна
    initDesignToggle();

    // Версия — единственный источник: SITE_VERSION в js/state.js
    const versionInfo = document.getElementById('version-info');
    if (versionInfo) versionInfo.textContent = `V ${SITE_VERSION}`;

    // Полноэкранный режим
    const fullscreenBtn = document.getElementById('fullscreen-btn');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', () => {
            if (document.fullscreenElement) {
                document.exitFullscreen();
            } else if (document.documentElement.requestFullscreen) {
                document.documentElement.requestFullscreen().catch(() => { /* браузер отказал — просто игнорируем */ });
            }
        });
    }

    // Кнопка "поделиться ссылкой на текущий вид"
    const shareBtn = document.getElementById('share-view-btn');
    if (shareBtn) {
        shareBtn.addEventListener('click', () => copyLocationLink(shareBtn));
    }

    // Ссылка на конкретную локацию в URL (#loc=<id>) — если есть, летим к ней
    applyLocationFromURL();
}

// Initialize the app
window.addEventListener('DOMContentLoaded', init);
