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

// Настройка горячих клавиш
function setupHotkeys() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'r' || e.key === 'R') {
            e.preventDefault();
            resetView();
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

                floorBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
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
