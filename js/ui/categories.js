// Рендер списка категорий/локаций в боковой панели, их сворачивание
// и блок "Недавние" (последние просмотренные локации, localStorage).
//
// DOM строится через createElement/textContent, а не innerHTML — данные
// локаций (name/description) не должны интерполироваться в HTML-строки:
// сейчас это статичные данные, но раз файл js/data/locations.js уже
// правит не только один человек, лучше не оставлять готовую XSS-дыру
// на случай опечатки вида description: "<img onerror=...>".

function createSVGElement(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const key in attrs) el.setAttribute(key, attrs[key]);
    return el;
}

function createLocationItemElement(location, iconColorClass) {
    const item = document.createElement('div');
    item.className = 'location-item-new';
    item.dataset.id = location.id;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', location.name);

    const icon = createSVGElement('svg', {
        class: `location-icon ${iconColorClass}`, width: '16', height: '16',
        viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2'
    });
    icon.appendChild(createSVGElement('path', { d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z' }));
    icon.appendChild(createSVGElement('circle', { cx: '12', cy: '10', r: '3' }));

    const info = document.createElement('div');
    info.className = 'location-info';

    const nameEl = document.createElement('div');
    nameEl.className = 'location-name';
    nameEl.textContent = location.name;

    const floorEl = document.createElement('div');
    floorEl.className = 'location-floor';
    floorEl.textContent = `Этаж: ${location.floor}`;

    info.appendChild(nameEl);
    info.appendChild(floorEl);

    if (location.description && location.description.trim()) {
        const descEl = document.createElement('div');
        descEl.className = 'location-desc';
        descEl.textContent = location.description;
        info.appendChild(descEl);
    }

    item.appendChild(icon);
    item.appendChild(info);
    return item;
}

function createCategoryGroupElement(category, categoryLocations) {
    const isCollapsed = collapsedCategories.has(category.id);

    const group = document.createElement('div');
    group.className = 'category-group';

    const header = document.createElement('div');
    header.className = 'category-header-new' + (isCollapsed ? ' collapsed' : '');
    header.dataset.category = category.id;
    header.setAttribute('role', 'button');
    header.setAttribute('tabindex', '0');
    header.setAttribute('aria-expanded', String(!isCollapsed));

    const dot = document.createElement('div');
    dot.className = `category-dot ${category.color}`;

    const nameSpan = document.createElement('span');
    nameSpan.className = 'category-name';
    nameSpan.textContent = category.name;

    const countSpan = document.createElement('span');
    countSpan.className = 'category-count';
    countSpan.textContent = String(categoryLocations.length);

    const arrow = createSVGElement('svg', {
        class: 'category-arrow-new', width: '16', height: '16',
        viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2'
    });
    arrow.appendChild(createSVGElement('path', { d: 'M6 9l6 6 6-6' }));

    header.appendChild(dot);
    header.appendChild(nameSpan);
    header.appendChild(countSpan);
    header.appendChild(arrow);

    const locationsWrap = document.createElement('div');
    locationsWrap.className = 'category-locations' + (isCollapsed ? ' collapsed' : '');
    locationsWrap.dataset.category = category.id;

    categoryLocations.forEach(location => {
        locationsWrap.appendChild(createLocationItemElement(location, category.iconColor));
    });

    group.appendChild(header);
    group.appendChild(locationsWrap);
    return group;
}

// Вешает обработчики клика И клавиатуры (Enter/Space) на заголовок категории
// и на все элементы локаций ВНУТРИ конкретной group-обёртки. Точечно, а не
// глобальным querySelectorAll по всему списку — иначе при точечном
// перерисовывании одной секции (см. renderRecentCategory) обработчики на
// остальных, нетронутых категориях навешивались бы повторно при каждом вызове.
function attachCategoryGroupHandlers(groupEl) {
    const header = groupEl.querySelector('.category-header-new');
    if (header) {
        const activate = (e) => {
            e.preventDefault();
            toggleCategory(header.dataset.category);
        };
        header.addEventListener('click', activate);
        header.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') activate(e);
        });
    }

    groupEl.querySelectorAll('.location-item-new').forEach(item => {
        const locationId = parseInt(item.dataset.id);
        const activate = (e) => {
            e.preventDefault();
            navigateToLocation(locationId);
        };
        item.addEventListener('click', activate);
        item.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') activate(e);
        });
    });
}

// Historically attached handlers globally after a full re-render; теперь
// рендер точечный (attachCategoryGroupHandlers), а эта функция ничего не
// делает — оставлена как no-op, чтобы не трогать вызов из js/main.js.
function setupCategories() {}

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
    const locationsEl = document.querySelector(`.category-locations[data-category="${category}"]`);

    if (header && locationsEl) {
        const isCollapsed = collapsedCategories.has(category);
        header.classList.toggle('collapsed', isCollapsed);
        header.setAttribute('aria-expanded', String(!isCollapsed));
        locationsEl.classList.toggle('collapsed', isCollapsed);
    }
}

// ── Недавние локации (localStorage) ──────────────────────────────
// RECENT_LOCATIONS_KEY/RECENT_LOCATIONS_MAX — см. js/state.js.

function getRecentLocations() {
    let ids;
    try {
        ids = JSON.parse(localStorage.getItem(RECENT_LOCATIONS_KEY) || '[]');
    } catch (e) {
        ids = [];
    }
    if (!Array.isArray(ids)) return [];

    // Сохраняем порядок (самая свежая — первая) и отбрасываем id, которых
    // больше нет в данных (например, локацию удалили из locations.js)
    return ids
        .map(id => locations.find(l => l.id === id))
        .filter(Boolean);
}

function addToRecentLocations(locationId) {
    let ids;
    try {
        ids = JSON.parse(localStorage.getItem(RECENT_LOCATIONS_KEY) || '[]');
    } catch (e) {
        ids = [];
    }
    if (!Array.isArray(ids)) ids = [];

    ids = ids.filter(id => id !== locationId);
    ids.unshift(locationId);
    ids = ids.slice(0, RECENT_LOCATIONS_MAX);

    try {
        localStorage.setItem(RECENT_LOCATIONS_KEY, JSON.stringify(ids));
    } catch (e) {
        return; // localStorage недоступен (приватный режим и т.п.) — просто не сохраняем историю
    }

    renderRecentCategory();
}

// Перестраивает ТОЛЬКО секцию "Недавние", не трогая остальные категории —
// чтобы не сбрасывать их свёрнутое состояние/скролл при каждом переходе.
function renderRecentCategory() {
    const categoriesList = document.getElementById('categories-list');
    if (!categoriesList) return;

    const existingHeader = categoriesList.querySelector('.category-header-new[data-category="recent"]');
    const existingGroup = existingHeader ? existingHeader.closest('.category-group') : null;
    if (existingGroup) existingGroup.remove();

    const recentLocations = getRecentLocations();
    if (!recentLocations.length) return;

    const group = createCategoryGroupElement(
        { id: 'recent', name: 'Недавние', color: 'category-color-recent', iconColor: 'location-icon-recent' },
        recentLocations
    );
    categoriesList.insertBefore(group, categoriesList.firstChild);
    attachCategoryGroupHandlers(group);
}

// Рендер списка категорий/локаций в #categories-list на основе массива locations
function migrateToNewStructure() {
    const categories = [
        { id: 'common', name: 'Общие помещения', color: 'category-color-common', iconColor: 'location-icon-common' },
        { id: 'shelter', name: 'Шелтеры', color: 'category-color-shelter', iconColor: 'location-icon-shelter' },
        { id: 'checkpoint', name: 'Чекпоинты', color: 'category-color-checkpoint', iconColor: 'location-icon-checkpoint' },
        { id: 'research', name: 'Объекты SCP', color: 'category-color-research', iconColor: 'location-icon-research' }
    ];

    const categoriesList = document.getElementById('categories-list');
    if (!categoriesList) return;

    categoriesList.innerHTML = ''; // только очистка, без интерполяции данных — безопасно

    const recentLocations = getRecentLocations();
    if (recentLocations.length) {
        const recentGroup = createCategoryGroupElement(
            { id: 'recent', name: 'Недавние', color: 'category-color-recent', iconColor: 'location-icon-recent' },
            recentLocations
        );
        categoriesList.appendChild(recentGroup);
        attachCategoryGroupHandlers(recentGroup);
    }

    categories.forEach(category => {
        const categoryLocations = locations.filter(loc => loc.category === category.id);
        const group = createCategoryGroupElement(category, categoryLocations);
        categoriesList.appendChild(group);
        attachCategoryGroupHandlers(group);
    });
}
