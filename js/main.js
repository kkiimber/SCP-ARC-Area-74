// Точка входа: связывает все модули, вешает обработчики событий, стартует приложение.

// Инициализация нового UI
function initNewUI() {
    initNewPanel();
    setupSearch();
    setupCategories();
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

// Initialize
function init() {
    // Инициализация нового UI
    initNewUI();

    // Create floor containers
    initFloorContainers();

    // Store initial container size
    containerSize = {
        width: mapContainer.clientWidth,
        height: mapContainer.clientHeight
    };

    // Event listeners for zoom controls
    zoomInBtn.addEventListener('click', () => zoom(2));
    zoomOutBtn.addEventListener('click', () => zoom(-2));

    // Event listeners for floor controls
    floorBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            hasUserInteracted = true;
            const floor = parseInt(btn.dataset.floor);
            if (floor !== currentFloor && !floorTransitionInProgress) {
                switchFloorWithAnimation(floor);

                floorBtns.forEach(b => {
                    b.classList.remove('active');
                    b.removeAttribute('aria-pressed');
                });
                btn.classList.add('active');
                btn.setAttribute('aria-pressed', 'true');
            }
        });
    });

    // Map dragging events
    const mapOverlay = document.getElementById('map-overlay');
    const coordinatesDisplay = document.getElementById('coordinates-display');

    mapOverlay.addEventListener('mousemove', (e) => {
        if (isAnimating) return;

        const rect = mapContainer.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const svgCoords = screenToSVG(mouseX, mouseY, currentFloor);
        if (svgCoords) {
            coordinatesDisplay.textContent = `X: ${Math.round(svgCoords.x)}, Y: ${Math.round(svgCoords.y)}`;
        }
    });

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
    document.addEventListener('mouseleave', () => {
        endDrag();
        coordinatesDisplay.textContent = 'X: 0, Y: 0';
    });

    // Zoom with mouse wheel
    mapContainer.addEventListener('wheel', handleWheel, { passive: false });

    // Центрируем карту при старте
    resetViewToCenter();

    // Переподгонка вида, пока GMod Q-menu (CEF) не устаканит реальный размер
    // вкладки — см. комментарий у observeContainerResize в js/map/render.js
    observeContainerResize();

    // Handle window resize
    window.addEventListener('resize', handleResize);

    // Преобразование структуры
    migrateToNewStructure();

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

    // Дополнительный сброс вида после полной загрузки страницы.
    // Нужен для браузеров которые считают layout после DOMContentLoaded
    // (GMod Q-menu browser, некоторые встроенные WebView).
    window.addEventListener('load', () => {
        // Сбрасываем только если размеры успели посчитаться и пользователь
        // ещё не начал сам управлять картой
        if (!hasUserInteracted && !isAnimating && mapContainer.clientWidth && mapContainer.clientHeight) {
            resetViewToCenter();
        }
    });
}

// Initialize the app
window.addEventListener('DOMContentLoaded', init);
