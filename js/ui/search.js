// Поиск локаций в панели: сверяет запрос с name/description, со скрытым
// полем searchTags (никогда не рендерится в DOM) и с названием категории —
// см. js/data/locations.js.

// Приводит текст к виду, в котором "SCP-096", "scp 096", "scp096", "сцп 096"
// и "ысз 096" (забыли сменить раскладку) — одно и то же. "|" не встречается
// в результате никогда, поэтому им разделены поля в индексе ниже.
function normalizeForSearch(text) {
    return text.toLowerCase()
        .replace(/ё/g, 'е')
        .replace(/[^a-zа-я0-9]+/g, '')
        .replace(/сцп|ысз/g, 'scp');
}

const searchIndex = new Map(); // id локации -> { text, categoryWords }

function buildSearchIndex() {
    locations.forEach(location => {
        const category = locationCategories.find(c => c.id === location.category);
        const fields = [location.name, location.description, ...(location.searchTags || '').split(',')];
        const categoryWords = category ? `${category.name},${category.searchTags}`.split(/[\s,]+/) : [];

        searchIndex.set(location.id, {
            text: fields.map(field => normalizeForSearch(field || '')).join('|'),
            categoryWords: categoryWords.map(normalizeForSearch).filter(Boolean),
        });
    });
}

function locationMatches(location, query) {
    const { text, categoryWords } = searchIndex.get(location.id);
    // Слова категории сверяем только с начала: иначе "по" находило бы
    // все "Общие ПОмещения" и "чекПОинты"
    return text.includes(query) || categoryWords.some(word => word.startsWith(query));
}

function findLocations(rawQuery) {
    const query = normalizeForSearch(rawQuery);
    const exact = locations.filter(location => locationMatches(location, query));
    if (exact.length) return exact;

    // Целиком не нашлось — ищем локации, где есть все слова запроса
    // в любом порядке: "чекпоинт lcz", "шелтер ez"
    const words = rawQuery.split(/\s+/).map(normalizeForSearch).filter(Boolean);
    return locations.filter(location => words.every(word => locationMatches(location, word)));
}

// Настройка поиска
function setupSearch() {
    buildSearchIndex();

    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            filterLocations();
        });
    }
}

// Фильтрация локаций
function filterLocations() {
    // Запрос из одних пробелов или знаков — то же самое, что пустой
    if (!normalizeForSearch(searchQuery)) searchQuery = '';

    const foundIds = new Set(findLocations(searchQuery).map(location => location.id));

    // Пока идёт поиск, свёрнутые категории показаны раскрытыми (см. .searching
    // в css/style.css), иначе найденное в них было бы не видно
    document.getElementById('categories-list').classList.toggle('searching', Boolean(searchQuery));

    document.querySelectorAll('.category-group').forEach(group => {
        let hasVisible = false;

        group.querySelectorAll('.location-item-new').forEach(item => {
            const isVisible = foundIds.has(Number(item.dataset.id));
            item.classList.toggle('filtered-out', !isVisible);
            if (isVisible) hasVisible = true;
        });

        group.classList.toggle('filtered-out', !hasVisible);
    });

    // Показываем сообщение, если ничего не найдено
    showNoResultsMessage(foundIds.size === 0);
}

// Показать сообщение "нет результатов"
function showNoResultsMessage(show) {
    let noResults = document.getElementById('no-results-message');

    if (show && !noResults) {
        noResults = document.createElement('div');
        noResults.id = 'no-results-message';
        noResults.className = 'no-results';
        noResults.textContent = 'Локации не найдены';

        const categoriesList = document.getElementById('categories-list');
        if (categoriesList) {
            categoriesList.appendChild(noResults);
        }
    } else if (!show && noResults) {
        noResults.remove();
    }
}
