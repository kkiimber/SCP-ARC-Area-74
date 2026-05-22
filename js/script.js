// Data
const floors = [
    { id: -2, name: "-2", viewBox: "0 0 1000 1000" },
    { id: -1, name: "-1", viewBox: "0 0 1000 1000" },
    { id: 0, name: "0", viewBox: "0 0 1000 1000" },
    { id: 1, name: "1", viewBox: "0 0 1000 1000" },
    { id: 2, name: "2", viewBox: "0 0 1000 1000" },
    { id: 3, name: "3", viewBox: "0 0 1000 1000" },
    { id: 4, name: "4", viewBox: "0 0 1000 1000" }
];

const locations = [
    { id: 1, name: "SCP-012", floor: 1, coordinates: { x: 417.5, y: 492 }, description: "Скверная мелодия", category: "research" },
    { id: 2, name: "SCP-035", floor: -2, coordinates: { x: 193.5, y: 698.5 }, description: "Маска одержимости", category: "research" },
    { id: 3, name: "SCP-049", floor: 1, coordinates: { x: 664, y: 422 }, description: "Чумной доктор", category: "research" },
    { id: 4, name: "SCP-066", floor: 1, coordinates: { x: 545, y: 517 }, description: "Игрушка эрика", category: "research" },
    { id: 5, name: "SCP-096", floor: 1, coordinates: { x: 706.5, y: 441.5 }, description: "Скромник", category: "research" },
    { id: 7, name: "SCP-106", floor: 1, coordinates: { x: 584, y: 309 }, description: "Старик", category: "research" },
    { id: 8, name: "SCP-173", floor: 1, coordinates: { x: 419.5, y: 432 }, description: "Скульптура", category: "research" },
    { id: 9, name: "SCP-294", floor: 2, coordinates: { x: 610, y: 675 }, description: "Кофейный автомат", category: "research" },
    { id: 10, name: "SCP-330", floor: 1, coordinates: { x: 523, y: 524 }, description: "Не берите больше двух", category: "research" },
    { id: 11, name: "SCP-682", floor: 0, coordinates: { x: 196, y: 407.5 }, description: "Неуязвимая рептилия", category: "research" },
    { id: 12, name: "SCP-797", floor: 1, coordinates: { x: 312.5, y: 488 }, description: "Любопытный полтергейст", category: "research" },
    { id: 13, name: "SCP-914", floor: 1, coordinates: { x: 372.5, y: 498 }, description: "Часовой механизм", category: "research" },
    { id: 14, name: "SCP-939", floor: 0, coordinates: { x: 123, y: 575 }, description: "Со множеством голосов", category: "research" },
    { id: 15, name: "SCP-966", floor: 1, coordinates: { x: 572, y: 459 }, description: "Бессонники", category: "research" },
    { id: 16, name: "SCP-999", floor: 1, coordinates: { x: 481, y: 433.5 }, description: "Щекоточный монстр", category: "research" },
    { id: 17, name: "SCP-1025", floor: 1, coordinates: { x: 518.5, y: 511 }, description: "Энциклопедия заболеваний", category: "research" },
    
    { id: 18, name: "D-Блок", floor: 1, coordinates: { x: 393, y: 320 }, description: " ", category: "common" },
    { id: 19, name: "Карцер", floor: 0, coordinates: { x: 429, y: 342.5 }, description: " ", category: "common" },
    { id: 20, name: "Кабинет НСБ", floor: 2, coordinates: { x: 384, y: 366 }, description: " ", category: "common" },
    { id: 21, name: "Центр переподготовки", floor: 3, coordinates: { x: 426, y: 352 }, description: " ", category: "common" },
    
    { id: 22, name: "LCZ", floor: 1, coordinates: { x: 369, y: 397 }, description: "Шелтер D-Блока", category: "shelter" },
    { id: 23, name: "EZ №1", floor: 1, coordinates: { x: 531, y: 557 }, description: "Шелтер ТГ", category: "shelter" },
    { id: 24, name: "EZ №2", floor: 2, coordinates: { x: 509, y: 694 }, description: "Шелтер ГП", category: "shelter" },
    { id: 42, name: "HCZ-A", floor: 1, coordinates: { x: 358, y: 556 }, description: "Шелтер Кетер зоны", category: "shelter" },
    
    { id: 25, name: "Казармы СБ", floor: 1, coordinates: { x: 377, y: 466 }, description: " ", category: "common" },
    { id: 26, name: "Казармы ТГ", floor: 1, coordinates: { x: 544, y: 560 }, description: " ", category: "common" },
    { id: 27, name: "Кабинет ДЗ", floor: 1, coordinates: { x: 560, y: 659 }, description: " ", category: "common" },
    { id: 28, name: "Комната допроса", floor: 1, coordinates: { x: 583, y: 586 }, description: " ", category: "common" },
    
    { id: 29, name: "LCZ - HCZ-A №1", floor: 1, coordinates: { x: 292, y: 442 }, description: " ", category: "checkpoint" },
    { id: 30, name: "LCZ - HCZ-A №2", floor: 1, coordinates: { x: 349, y: 499 }, description: " ", category: "checkpoint" },
    { id: 31, name: "LCZ - EZ", floor: 1, coordinates: { x: 462, y: 536 }, description: "Быстрый чекпоинт", category: "checkpoint" },
    { id: 32, name: "LCZ - HCZ-B", floor: 1, coordinates: { x: 559, y: 479 }, description: " ", category: "checkpoint" },
    { id: 33, name: "EZ - HCZ-B", floor: 1, coordinates: { x: 559, y: 555 }, description: " ", category: "checkpoint" },
    { id: 34, name: "EZ - HCZ-A", floor: 1, coordinates: { x: 443, y: 631 }, description: " ", category: "checkpoint" },
    
    { id: 35, name: "Блок исследований", floor: 1, coordinates: { x: 537, y: 712 }, description: " ", category: "common" },
    { id: 36, name: "Кабинет ГП", floor: 2, coordinates: { x: 537, y: 697 }, description: " ", category: "common" },
    { id: 37, name: "Кафетерий", floor: 2, coordinates: { x: 607, y: 655 }, description: " ", category: "common" },
    { id: 38, name: "Склад", floor: -1, coordinates: { x: 559, y: 538 }, description: " ", category: "common" },
    { id: 40, name: "Gate-A", floor: 3, coordinates: { x: 722, y: 644 }, description: " ", category: "common" },
    { id: 41, name: "Gate-B", floor: -1, coordinates: { x: 409, y: 684 }, description: " ", category: "common" },
];

// SVG images - обновлено для поддержки двух дизайнов
const svgImages = {
    '-2': {
        default: 'maps/map_-2.svg',
        alternative: 'maps/zone_-2.svg'
    },
    '-1': {
        default: 'maps/map_-1.svg',
        alternative: 'maps/zone_-1.svg'
    },
    '0': {
        default: 'maps/map_0.svg',
        alternative: 'maps/zone_0.svg'
    },
    '1': {
        default: 'maps/map_1.svg',
        alternative: 'maps/zone_1.svg'
    },
    '2': {
        default: 'maps/map_2.svg',
        alternative: 'maps/zone_2.svg'
    },
    '3': {
        default: 'maps/map_3.svg',
        alternative: 'maps/zone_3.svg'
    },
    '4': {
        default: 'maps/map_4.svg',
        alternative: 'maps/zone_4.svg'
    }
};

// State
let currentFloor = 1;
let currentTransform = {
    x: 0,
    y: 0,
    scale: 1
};
let isDragging = false;
let lastMousePosition = { x: 0, y: 0 };
let isAnimating = false;
let animationFrameId = null;
let containerSize = { width: 0, height: 0 };
let activeMarkers = new Map();
let activePopup = null;

// Кэш DOM-элементов трансформируемых обёрток (заполняется при initFloorContainers)
// Ключ: строка floor, значение: div-обёртка с will-change: transform
const floorWrappers = new Map();

// ID pending RAF-запроса для drag (чтобы не накапливать лишние кадры)
let dragRafId = null;

// MAP_SIZE — размер виртуального холста карты в пикселях.
// SVG (<img>) рендерится именно в этом разрешении при CSS scale=1.
// Это гарантирует высокое качество при любом приближении —
// браузер масштабирует уже высококачественный растр, а не мелкий.
// 4000px = достаточно для зума до x5 без потери чёткости.
// MAP_SIZE: размер виртуального холста. 2000px = баланс между
// качеством при зуме и размером GPU-текстуры при отдалении.
const MAP_SIZE = 2000;
let MIN_SCALE = 0.05;    // задаётся динамически в resetViewToCenter = fitScale
const MAX_SCALE = 50.0;  // максимальный зум
const ZOOM_SENSITIVITY = 0.12;
let baseScale = 1; // масштаб при котором карта вписана в экран (= 5% в шкале)

// Новое состояние
let searchQuery = '';
let isPanelOpen = true;
let collapsedCategories = new Set();
let selectionTimers = new Map();
let useAlternativeDesign = false; // Новое состояние для альтернативного дизайна
let floorTransitionInProgress = false; // Флаг для отслеживания анимации перехода

// DOM Elements
const mapContainer = document.getElementById('map-container');
const zoomInBtn = document.getElementById('zoom-in');
const zoomOutBtn = document.getElementById('zoom-out');
const zoomLevel = document.getElementById('zoom-level');
const floorBtns = document.querySelectorAll('.floor-btn');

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

    mapOverlay.addEventListener('mousedown', (e) => {
        if (isAnimating) return;
        e.preventDefault();
        startDrag(e);
    });
    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', endDrag);
    document.addEventListener('mouseleave', () => {
        endDrag();
        coordinatesDisplay.textContent = 'X: 0, Y: 0';
    });
    
    // Zoom with mouse wheel
    mapContainer.addEventListener('wheel', handleWheel, { passive: false });
    
    // Центрируем карту при старте
    resetViewToCenter();
    
    // Handle window resize
    window.addEventListener('resize', handleResize);
    
    // Преобразование структуры
    migrateToNewStructure();
    
    // Инициализация переключателя дизайна
    initDesignToggle();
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

// Инициализация нового UI
function initNewUI() {
    initNewPanel();
    setupSearch();
    setupCategories();
    setupHotkeys();
    updatePanelHandlers();
    setupInfoModal();
    setupNotice();
}

// ── Модальное окно информации ──────────────────────────────
function setupInfoModal() {
    const btn     = document.getElementById('info-btn');
    const overlay = document.getElementById('info-overlay');
    const close   = document.getElementById('info-close');
    if (!btn || !overlay) return;

    function openModal() {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        close && close.focus();
    }
    function closeModal() {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
    }

    btn.addEventListener('click', openModal);
    close && close.addEventListener('click', closeModal);

    // Клик по затемнённому фону (вне модала) — закрывает
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    // Escape — закрывает
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
    });
}

// ── Уведомление при запуске ────────────────────────────────
function setupNotice() {
    const notice = document.getElementById('location-notice');
    const close  = document.getElementById('notice-close');
    if (!notice || !close) return;
    close.addEventListener('click', () => {
        notice.style.opacity = '0';
        notice.style.transition = 'opacity 0.2s ease';
        setTimeout(() => { notice.style.display = 'none'; }, 200);
    });
}

// Инициализация новой панели
function initNewPanel() {
    // Удаляем старую структуру, если она существует
    const oldList = document.getElementById('locations-list');
    if (oldList) {
        oldList.remove();
    }
    
    // Инициализируем состояние панели
    updatePanelVisibility();
}

// Настройка поиска
function setupSearch() {
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            filterLocations();
        });
    }
}

// Настройка категорий
function setupCategories() {
    updateCategoryHandlers();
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

// Обновление обработчиков кнопок панели
function updatePanelHandlers() {
    const toggleBtn = document.getElementById('toggle-panel');
    const expandBtn = document.getElementById('expand-panel');
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            isPanelOpen = !isPanelOpen;
            updatePanelVisibility();
        });
    }
    
    if (expandBtn) {
        expandBtn.addEventListener('click', () => {
            isPanelOpen = true;
            updatePanelVisibility();
        });
    }
}

// Фильтрация локаций
function filterLocations() {
    const locationItems = document.querySelectorAll('.location-item-new');
    const categories = document.querySelectorAll('.category-group');
    
    let hasVisibleItems = false;
    
    categories.forEach(category => {
        const categoryLocations = category.querySelectorAll('.location-item-new');
        let categoryHasVisible = false;
        
        categoryLocations.forEach(item => {
            const locationName = item.querySelector('.location-name').textContent.toLowerCase();
            const locationDesc = item.querySelector('.location-desc')?.textContent.toLowerCase() || '';
            const isVisible = !searchQuery || locationName.includes(searchQuery) || locationDesc.includes(searchQuery);
            
            item.style.display = isVisible ? 'flex' : 'none';
            
            if (isVisible) {
                categoryHasVisible = true;
                hasVisibleItems = true;
            }
        });
        
        // Показываем/скрываем категорию в зависимости от наличия видимых элементов
        category.style.display = categoryHasVisible ? 'block' : 'none';
    });
    
    // Показываем сообщение, если ничего не найдено
    showNoResultsMessage(!hasVisibleItems && searchQuery);
}

// Показать сообщение "нет результатов"
function showNoResultsMessage(show) {
    let noResults = document.getElementById('no-results-message');
    
    if (show && !noResults) {
        noResults = document.createElement('div');
        noResults.id = 'no-results-message';
        noResults.className = 'no-results';
        noResults.textContent = 'Локации не найдены';
        noResults.style.cssText = `
            text-align: center;
            color: rgba(255,255,255,0.5);
            padding: 20px;
            font-size: 14px;
        `;
        
        const categoriesList = document.getElementById('categories-list');
        if (categoriesList) {
            categoriesList.appendChild(noResults);
        }
    } else if (!show && noResults) {
        noResults.remove();
    }
}

// Обновление обработчиков категорий
function updateCategoryHandlers() {
    // Добавляем обработчики для нового дизайна
    const newHeaders = document.querySelectorAll('.category-header-new');
    newHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const category = header.dataset.category;
            toggleCategory(category);
        });
    });
    
    // Обновляем обработчики для элементов локаций
    updateLocationItemHandlers();
}

// Обновление обработчиков элементов локаций
function updateLocationItemHandlers() {
    const locationItems = document.querySelectorAll('.location-item-new');
    
    locationItems.forEach(item => {
        const locationId = parseInt(item.dataset.id);
        
        // Обработчик клика по локации
        item.addEventListener('click', (e) => {
            navigateToLocation(locationId);
        });
    });
}

// Переключение категории
function toggleCategory(category) {
    if (collapsedCategories.has(category)) {
        collapsedCategories.delete(category);
    } else {
        collapsedCategories.add(category);
    }
    
    // Обновляем отображение
    updateCategoryDisplay(category);
}

// Обновление отображения категории
function updateCategoryDisplay(category) {
    const header = document.querySelector(`.category-header-new[data-category="${category}"]`);
    const locations = document.querySelector(`.category-locations[data-category="${category}"]`);
    
    if (header && locations) {
        const isCollapsed = collapsedCategories.has(category);
        header.classList.toggle('collapsed', isCollapsed);
        locations.classList.toggle('collapsed', isCollapsed);
    }
}

// Центрирование карты в контейнере при старте / после resize
// Карта (MAP_SIZE x MAP_SIZE) вписывается в контейнер с небольшим отступом
function resetViewToCenter() {
    const cw = mapContainer.clientWidth;
    const ch = mapContainer.clientHeight;
    // fitScale: карта точно вписывается в экран
    const fitScale = Math.min(cw / MAP_SIZE, ch / MAP_SIZE);
    // baseScale и MIN_SCALE = fitScale: минимальный зум = карта целиком в экране
    baseScale = fitScale;
    MIN_SCALE = fitScale;
    currentTransform.scale = fitScale;
    currentTransform.x = (cw - MAP_SIZE * fitScale) / 2;
    currentTransform.y = (ch - MAP_SIZE * fitScale) / 2;
    applyTransform();
    zoomLevel.textContent = '5%'; // стартовый зум всегда 5%
}

// Сброс вида
function resetView() {
    if (isAnimating) return;
    resetViewToCenter();
    zoomLevel.textContent = `${Math.round(currentTransform.scale / baseScale * 5)}%`;
    // Убираем все временные маркеры
    removeAllTemporaryMarkers();
}

// Обновление видимости панели
function updatePanelVisibility() {
    const panel = document.getElementById('locations-panel');
    const collapsedPanel = document.getElementById('collapsed-panel');
    
    if (panel && collapsedPanel) {
        if (isPanelOpen) {
            panel.classList.remove('collapsed');
            collapsedPanel.style.display = 'none';
        } else {
            panel.classList.add('collapsed');
            collapsedPanel.style.display = 'block';
        }
    }
}

// Функция для преобразования старой структуры в новую
function migrateToNewStructure() {
    const categories = [
        { id: 'common', name: 'Общие помещения', color: 'category-color-common', iconColor: 'location-icon-common' },
        { id: 'shelter', name: 'Шелтеры', color: 'category-color-shelter', iconColor: 'location-icon-shelter' },
        { id: 'checkpoint', name: 'Чекпоинты', color: 'category-color-checkpoint', iconColor: 'location-icon-checkpoint' },
        { id: 'research', name: 'Объекты SCP', color: 'category-color-research', iconColor: 'location-icon-research' }
    ];
    
    const categoriesList = document.getElementById('categories-list');
    if (!categoriesList) return;
    
    let newHTML = '';
    
    categories.forEach(category => {
        const categoryLocations = locations.filter(loc => loc.category === category.id);
        
        newHTML += `
            <div class="category-group">
                <div class="category-header-new" data-category="${category.id}">
                    <div class="category-dot ${category.color}"></div>
                    <span class="category-name">${category.name}</span>
                    <span class="category-count">${categoryLocations.length}</span>
                    <svg class="category-arrow-new" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M6 9l6 6 6-6"/>
                    </svg>
                </div>
                <div class="category-locations" data-category="${category.id}">
                    ${categoryLocations.map(location => `
                        <div class="location-item-new" data-id="${location.id}">
                            <svg class="location-icon ${category.iconColor}" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                                <circle cx="12" cy="10" r="3"/>
                            </svg>
                            <div class="location-info">
                                <div class="location-name">${location.name}</div>
                                <div class="location-floor">Этаж: ${location.floor}</div>
                                ${location.description && location.description.trim() ? `<div class="location-desc">${location.description}</div>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    });
    
    categoriesList.innerHTML = newHTML;
    
    // Обновляем обработчики после преобразования
    updateCategoryHandlers();
    updateLocationItemHandlers();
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

    // Слой маркеров — <g> внутри того же SVG.
    // Координаты маркеров (0..1000) нужно привести к системе MAP_SIZE.
    // Используем <g> с transform="scale(MAP_SIZE/1000)" внутри основного SVG.
    const floorData = floors.find(f => f.id.toString() === floor);
    let vbW = 1000, vbH = 1000;
    if (floorData && floorData.viewBox) {
        const parts = floorData.viewBox.split(' ').map(Number);
        vbW = parts[2]; vbH = parts[3];
    }
    // Группа маркеров: трансформируем из пространства 0..vbW в пространство 0..MAP_SIZE.
    // Маркеры рисуются в SVG-координатах (0..1000), а внутри MAP_SIZE-пространства
    // они масштабируются пропорционально.
    // НО: bgImage уже имеет preserveAspectRatio="xMidYMid meet" внутри MAP_SIZE,
    // значит реальная карта начинается с отступа. Маркерная группа должна
    // учитывать те же отступы что и bgImage.
    //
    // Проще: сделать markerSvg отдельным SVG с тем же viewBox что у этажа,
    // но positioned поверх bgImage с учётом letterbox.
    // Ещё проще: убрать MAP_SIZE из координат маркеров — пусть markerSvg
    // имеет тот же viewBox и те же размеры что bgImage (позиция через CSS).
    //
    // ФИНАЛЬНОЕ РЕШЕНИЕ: markerSvg отдельный элемент (не внутри основного SVG),
    // с viewBox этажа (0..1000), позиционируется CSS чтобы совпасть с bgImage.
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

// Show temporary marker at location
function showTemporaryMarker(location) {
    // Remove existing marker for this location
    removeTemporaryMarker(location.id);
    
    const floorContainer = document.querySelector(`.floor-container[data-floor="${location.floor}"]`);
    if (!floorContainer) return;
    
    const activeDesign = useAlternativeDesign ? 
        floorContainer.querySelector('.alternative-design') : 
        floorContainer.querySelector('.default-design');
    
    if (!activeDesign) return;
    
    // Маркеры добавляются в SVG-слой внутри wrapper-div
    const markerTarget = activeDesign.querySelector('.marker-svg') || activeDesign;
    
    // Create marker group
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'location-marker-group temporary');
    g.setAttribute('data-location-id', location.id);
    
    // Размер маркера фиксированный в SVG-координатах (0..1000).
    // markerSvg масштабируется автоматически с wrapper-ом через CSS transform —
    // JS-пересчёт размера при зуме не нужен и создавал фризы (layout thrashing).
    const markerSize = 8;   // SVG-единиц, ~0.8% от размера карты
    const strokeWidth = 2;  // фиксированная обводка в SVG-единицах
    
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('class', 'location-marker');
    circle.setAttribute('cx', location.coordinates.x);
    circle.setAttribute('cy', location.coordinates.y);
    circle.setAttribute('r', markerSize);
    circle.setAttribute('stroke-width', strokeWidth);

    // Add hover effects
    g.addEventListener('mouseover', function() {
        circle.setAttribute('filter', 'drop-shadow(0 0 15px rgba(250, 0, 90, 1))');
        circle.style.transform = 'scale(1.2)';
    });
    
    g.addEventListener('mouseout', function() {
        circle.setAttribute('filter', 'drop-shadow(0 0 10px rgba(250, 0, 90, 0.7))');
        circle.style.transform = 'scale(1)';
    });
    
    // Add click event to show popup
    g.addEventListener('click', function(e) {
        e.stopPropagation();
        showMarkerPopup(location, g);
    });
    
    g.appendChild(circle);
    markerTarget.appendChild(g);
    
    // Set timer to remove marker after 5 seconds
    const timer = setTimeout(() => {
        removeTemporaryMarker(location.id);
    }, 5000);
    
    // Store marker and timer
    activeMarkers.set(location.id, { element: g, timer });
}

// Show popup for marker
function showMarkerPopup(location, markerGroup) {
    // Remove existing popup
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }
    
    const svg = markerGroup.ownerSVGElement;
    if (!svg) return;
    
    // Get marker position
    const circle = markerGroup.querySelector('circle');
    const cx = parseFloat(circle.getAttribute('cx'));
    const cy = parseFloat(circle.getAttribute('cy'));
    const r = parseFloat(circle.getAttribute('r'));
    
    // Create popup group
    const popupGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    popupGroup.setAttribute('class', 'marker-popup-group');
    
    // Create popup background
    const popupBg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    popupBg.setAttribute('class', 'marker-popup');
    
    // Create popup text
    const popupText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    popupText.setAttribute('class', 'marker-popup-text');
    
    // Create title
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    title.setAttribute('class', 'marker-popup-title');
    title.setAttribute('x', 0);
    title.setAttribute('dy', '1.2em');
    title.textContent = location.name;
    
    // Create description
    const description = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    description.setAttribute('class', 'marker-popup-desc');
    description.setAttribute('x', 0);
    description.setAttribute('dy', '1.2em');
    description.textContent = location.description || `Этаж: ${location.floor}`;
    
    // Create floor info
    const floorInfo = document.createElementNS('http://www.w3.org/2000/svg', 'tspan');
    floorInfo.setAttribute('class', 'marker-popup-desc');
    floorInfo.setAttribute('x', 0);
    floorInfo.setAttribute('dy', '1.2em');
    floorInfo.textContent = `Этаж: ${location.floor}`;
    
    popupText.appendChild(title);
    popupText.appendChild(description);
    popupText.appendChild(floorInfo);
    
    // Calculate text dimensions
    const textBBox = popupText.getBBox();
    const padding = 10;
    const popupWidth = Math.max(150, textBBox.width + padding * 2);
    const popupHeight = textBBox.height + padding * 2;
    
    // Position popup above marker
    const popupX = cx - popupWidth / 2;
    const popupY = cy - r - popupHeight - 15;
    
    // Set popup background
    popupBg.setAttribute('x', popupX);
    popupBg.setAttribute('y', popupY);
    popupBg.setAttribute('width', popupWidth);
    popupBg.setAttribute('height', popupHeight);
    
    // Set text position
    popupText.setAttribute('x', popupX + padding);
    popupText.setAttribute('y', popupY + padding);
    
    // Create arrow
    const arrow = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    arrow.setAttribute('class', 'marker-popup-arrow');
    arrow.setAttribute('d', `M ${cx - 8} ${cy - r} L ${cx} ${cy - r - 8} L ${cx + 8} ${cy - r} Z`);
    
    popupGroup.appendChild(popupBg);
    popupGroup.appendChild(popupText);
    popupGroup.appendChild(arrow);
    svg.appendChild(popupGroup);
    
    activePopup = popupGroup;
    
    // Close popup when clicking elsewhere
    const closePopup = function(e) {
        if (!popupGroup.contains(e.target) && !markerGroup.contains(e.target)) {
            popupGroup.remove();
            activePopup = null;
            document.removeEventListener('click', closePopup);
        }
    };
    
    setTimeout(() => document.addEventListener('click', closePopup), 10);
}

// Update marker sizes based on current zoom level
// updateMarkerSizes удалена: маркеры живут в SVG-пространстве (viewBox 0..1000)
// и масштабируются автоматически с wrapper-ом через CSS transform.
// setAttribute на каждый кадр зума создавал layout thrashing.

// Remove temporary marker
function removeTemporaryMarker(locationId) {
    if (activeMarkers.has(locationId)) {
        const marker = activeMarkers.get(locationId);
        clearTimeout(marker.timer);
        if (marker.element && marker.element.parentNode) {
            marker.element.parentNode.removeChild(marker.element);
        }
        activeMarkers.delete(locationId);
    }
    
    // Remove popup if it exists
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }
}

// Remove all temporary markers
function removeAllTemporaryMarkers() {
    for (const [locationId, marker] of activeMarkers.entries()) {
        clearTimeout(marker.timer);
        if (marker.element && marker.element.parentNode) {
            marker.element.parentNode.removeChild(marker.element);
        }
    }
    activeMarkers.clear();
    
    // Remove popup if it exists
    if (activePopup) {
        activePopup.remove();
        activePopup = null;
    }
}

// Navigation to location with smooth animation
function navigateToLocation(locationId) {
    if (isAnimating) return;
    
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
        const targetScale = 6;
        const cw = mapContainer.clientWidth;
        const ch = mapContainer.clientHeight;

        // Позиция точки в wrapper-пространстве при cssScale=1, tx=ty=0
        const pt = svgToScreen(location.coordinates.x, location.coordinates.y, location.floor);
        if (!pt) return;

        // Хотим чтобы точка оказалась в центре экрана при targetScale:
        //   screenX = pt.x * targetScale + tx = cw/2
        //   => tx = cw/2 - pt.x * targetScale
        const targetX = cw / 2 - pt.x * targetScale;
        const targetY = ch / 2 - pt.y * targetScale;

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

// Zoom functions
function zoom(direction) {
    if (isAnimating) return;
    const step = currentTransform.scale * 0.1; // 10% of current scale
    let newScale = currentTransform.scale + (direction * step);
    
    // Limit zoom range (1.0-20.0)
    newScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
    // Get center of the viewport for zooming
    const containerWidth = mapContainer.clientWidth;
    const containerHeight = mapContainer.clientHeight;
    const zoomCenter = { x: containerWidth / 2, y: containerHeight / 2 };
    
    // Calculate the point to zoom toward (center of viewport)
    const scaleFactor = newScale / currentTransform.scale;
    
    // Adjust position to maintain the center point
    currentTransform.x = zoomCenter.x - (zoomCenter.x - currentTransform.x) * scaleFactor;
    currentTransform.y = zoomCenter.y - (zoomCenter.y - currentTransform.y) * scaleFactor;
    
    currentTransform.scale = newScale;
    
    applyTransform();
    zoomLevel.textContent = `${Math.round(newScale / baseScale * 5)}%`;
}

// Накопленный delta для дросселирования колеса
let wheelAccum = 0;
let wheelMouseX = 0;
let wheelMouseY = 0;
let wheelRafId = null;

function handleWheel(e) {
    if (isAnimating) return;
    e.preventDefault();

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

// Dragging functions
function startDrag(e) {
    if (isAnimating) return;
    if (e.button !== 0) return;
    // Прерываем инерцию при новом захвате
    if (inertiaRafId) { cancelAnimationFrame(inertiaRafId); inertiaRafId = null; }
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

// ── Инерция ──────────────────────────────────────────────────
// История хранит АБСОЛЮТНЫЕ позиции {x, y, t} начиная с mousedown.
// Это ключевое отличие от {dx,dy}: при коротком касании (1-2 mousemove)
// мы всё равно знаем вектор от точки нажатия до точки отпускания.
// При {dx,dy} и 1 событии — recent.length < 2, скорость = 0, броска нет.
const INERTIA_WINDOW = 100; // мс — окно для расчёта скорости (шире для флика)
const pointerHistory = []; // { x, y, t } — абсолютные позиции

let velocityX = 0;
let velocityY = 0;
let lastDragTime = 0;
let inertiaRafId = null;

// ── Границы ───────────────────────────────────────────────────
// Карта не может уйти дальше чем на MAP_SIZE*0.5 за пределы экрана.
// При нарушении границы — анимированный возврат.
function getBounds() {
    const cw = mapContainer.clientWidth;
    const ch = mapContainer.clientHeight;
    const s  = currentTransform.scale;
    const mapW = MAP_SIZE * s;
    const mapH = MAP_SIZE * s;
    const pad  = MAP_SIZE * 0.5 * s; // запас = половина карты в пикселях экрана
    return {
        minX: cw - mapW - pad,
        maxX: pad,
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

// Анимированный возврат в границы
function animateReturnToBounds() {
    const clamped = clampToBounds(currentTransform.x, currentTransform.y);
    if (clamped.x === currentTransform.x && clamped.y === currentTransform.y) return;

    const startX = currentTransform.x;
    const startY = currentTransform.y;
    const startTime = performance.now();
    const duration = 400;

    function step(ts) {
        const t = Math.min((ts - startTime) / duration, 1);
        // easeOutCubic — быстрый старт, плавная остановка
        const e = 1 - Math.pow(1 - t, 3);
        currentTransform.x = startX + (clamped.x - startX) * e;
        currentTransform.y = startY + (clamped.y - startY) * e;
        applyTransform();
        if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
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
    if (inertiaRafId) { cancelAnimationFrame(inertiaRafId); inertiaRafId = null; }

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
        // Скорость = смещение от первой до последней точки / время
        const first = recent[0];
        const last  = recent[recent.length - 1];
        const dt = last.t - first.t || 8; // минимум 8мс чтобы не делить на 0
        velocityX = (last.x - first.x) / dt * 16;
        velocityY = (last.y - first.y) / dt * 16;
    } else {
        // Меньше 2 точек = пользователь просто кликнул без движения
        velocityX = 0;
        velocityY = 0;
    }

    // Ограничиваем максимальную скорость броска
    const MAX_VEL = 25;
    const speed = Math.hypot(velocityX, velocityY);
    if (speed > MAX_VEL) {
        velocityX = velocityX / speed * MAX_VEL;
        velocityY = velocityY / speed * MAX_VEL;
    }

    // Минимальный порог: игнорируем случайные микросдвиги при клике
    if (speed < 0.8) {
        velocityX = 0; velocityY = 0;
        animateReturnToBounds();
        return;
    }

    function inertiaStep() {
        // Трение 0.88 — быстрое затухание (~0.5 сек)
        velocityX *= 0.88;
        velocityY *= 0.88;

        currentTransform.x += velocityX;
        currentTransform.y += velocityY;
        applyTransform();

        if (Math.hypot(velocityX, velocityY) > 0.5 && !isDragging) {
            inertiaRafId = requestAnimationFrame(inertiaStep);
        } else {
            inertiaRafId = null;
            velocityX = 0;
            velocityY = 0;
            animateReturnToBounds();
        }
    }
    inertiaRafId = requestAnimationFrame(inertiaStep);
}

// ================================================================
// Вспомогательные функции системы координат
// Все координаты хранятся в SVG-пространстве (viewBox, обычно 0..1000).
// Функции пересчитывают между SVG-пространством и пространством экрана.
// scaleToFit пересчитывается каждый раз — это правильно, координаты 
// результата (0..1000) не зависят от размера окна.
// ================================================================

// ================================================================
// Система координат:
//
// wrapper: MAP_SIZE × MAP_SIZE пикселей (физическое пространство)
// bgImage: вписан в wrapper с preserveAspectRatio="xMidYMid meet"
//   → letterbox отступы ox, oy
//   → реальный размер карты: rw × rh
// SVG viewBox (пространство маркеров): 0..vbW × 0..vbH (обычно 0..1000)
//
// Цепочка: SVG coords → wrapper coords → экранные coords
//   svgX → px = svgX * fit + ox   (fit = rw/vbW = rh/vbH)
//   px   → screenX = px * cssScale + tx
//
// Координаты маркеров (0..1000) НЕЗАВИСИМЫ от размера окна —
// они всегда в SVG-пространстве viewBox.
// ================================================================

function getSVGRenderParams(floorId) {
    const floorData = floors.find(f => f.id === floorId);
    if (!floorData || !floorData.viewBox) return null;
    const [, , vbW, vbH] = floorData.viewBox.split(' ').map(Number);
    // bgImage вписывается в MAP_SIZE × MAP_SIZE с сохранением пропорций
    const fit = Math.min(MAP_SIZE / vbW, MAP_SIZE / vbH);
    const rw = vbW * fit;
    const rh = vbH * fit;
    // Letterbox отступы (bgImage центрируется в MAP_SIZE)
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
    // Инверсия: screen → wrapper → SVG
    const svgX = ((screenX - tx) / s - ox) / fit;
    const svgY = ((screenY - ty) / s - oy) / fit;
    return { x: svgX, y: svgY };
}

// SVG координаты → wrapper-координаты (пиксели MAP_SIZE, при cssScale=1 tx=ty=0)
// Используется для расчёта целевой позиции навигации
function svgToScreen(svgX, svgY, floorId) {
    const p = getSVGRenderParams(floorId);
    if (!p) return null;
    const { fit, ox, oy } = p;
    // Позиция в wrapper-пространстве
    const px = svgX * fit + ox;
    const py = svgY * fit + oy;
    return { x: px, y: py };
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

// Включить CSS transition (для зума кнопками и возврата к границам)
function setWrapperTransition(val) {
    floorWrappers.forEach(w => { w.style.transition = val; });
}

// Initialize the app
window.addEventListener('DOMContentLoaded', init);