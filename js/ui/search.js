// Поиск локаций в панели: сверяет запрос с name/description и со скрытым
// полем searchTags (никогда не рендерится в DOM — см. js/data/locations.js).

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

// Фильтрация локаций
function filterLocations() {
    const categories = document.querySelectorAll('.category-group');

    let hasVisibleItems = false;

    categories.forEach(category => {
        const categoryLocations = category.querySelectorAll('.location-item-new');
        let categoryHasVisible = false;

        categoryLocations.forEach(item => {
            const location = locations.find(l => l.id === parseInt(item.dataset.id));
            const haystack = [
                location?.name,
                location?.description,
                location?.searchTags
            ].filter(Boolean).join(' ').toLowerCase();

            const isVisible = !searchQuery || haystack.includes(searchQuery);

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
