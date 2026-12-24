// Рендер списка категорий/локаций в боковой панели и их сворачивание.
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

function createLocationItemElement(location, categoryId) {
    const item = document.createElement('div');
    item.className = 'location-item-new';
    item.dataset.id = location.id;
    item.setAttribute('role', 'button');
    item.setAttribute('tabindex', '0');
    item.setAttribute('aria-label', location.name);

    const icon = createSVGElement('svg', {
        class: `location-icon location-icon-${categoryId}`, width: '16', height: '16',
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
    dot.className = `category-dot category-color-${category.id}`;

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
        locationsWrap.appendChild(createLocationItemElement(location, category.id));
    });

    group.appendChild(header);
    group.appendChild(locationsWrap);
    return group;
}

// Вешает обработчики клика И клавиатуры (Enter/Space) на заголовок категории
// и на все её локации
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

// Переключение категории
function toggleCategory(category) {
    if (searchQuery) return; // при поиске все найденные категории раскрыты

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

// Рендер списка категорий/локаций в #categories-list на основе массива locations
function renderCategories() {
    const categoriesList = document.getElementById('categories-list');
    if (!categoriesList) return;

    categoriesList.innerHTML = ''; // только очистка, без интерполяции данных — безопасно

    locationCategories.forEach(category => {
        const categoryLocations = locations.filter(loc => loc.category === category.id);
        const group = createCategoryGroupElement(category, categoryLocations);
        categoriesList.appendChild(group);
        attachCategoryGroupHandlers(group);
    });
}
