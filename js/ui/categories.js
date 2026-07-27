// Рендер списка категорий/локаций в боковой панели и их сворачивание.

// Настройка категорий
function setupCategories() {
    updateCategoryHandlers();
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
