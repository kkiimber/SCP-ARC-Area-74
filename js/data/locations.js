// Локации на карте.
//
// searchTags — скрытое поле для поиска: список ключевых слов через запятую
// (например "тг, Тактическая группа, увольнительная"). Никогда не отображается в UI,
// но участвует в поиске наравне с name/description (см. js/ui/search.js).
// Регистр, пробелы, дефисы и ё/е поиск не различает: отдельно писать
// "scp096" или "пес" не нужно.

// Категории — в том порядке, в котором они идут в списке. По названию категории
// и её searchTags поиск находит все её локации разом. Цвета — в css/style.css,
// классы .category-color-<id> и .location-icon-<id>.
const locationCategories = [
    { id: "common", name: "Общие помещения", searchTags: "" },
    { id: "shelter", name: "Шелтеры", searchTags: "убежища, укрытия" },
    { id: "checkpoint", name: "Чекпоинты", searchTags: "кпп, чек, пропускной пункт" },
    { id: "research", name: "Объекты SCP", searchTags: "" },
];

const locations = [
    { id: 1, name: "SCP-012", floor: 1, coordinates: { x: 417.5, y: 492 }, description: "Скверная мелодия", searchTags: "манускрипт, страница, ноты", category: "research" },
    { id: 2, name: "SCP-035", floor: -2, coordinates: { x: 193.5, y: 698.5 }, description: "Маска одержимости", searchTags: "", category: "research" },
    { id: 3, name: "SCP-049", floor: 1, coordinates: { x: 664, y: 422 }, description: "Чумной доктор", searchTags: "чумка, врач", category: "research" },
    { id: 4, name: "SCP-066", floor: 1, coordinates: { x: 545, y: 517 }, description: "Игрушка эрика", searchTags: "клубок, нитки, вязаный", category: "research" },
    { id: 5, name: "SCP-096", floor: 1, coordinates: { x: 706.5, y: 441.5 }, description: "Скромник", searchTags: "нытик, плакса", category: "research" },
    { id: 7, name: "SCP-106", floor: 1, coordinates: { x: 584, y: 309 }, description: "Старик", searchTags: "дед, пенсия", category: "research" },
    { id: 8, name: "SCP-173", floor: 1, coordinates: { x: 419.5, y: 432 }, description: "Скульптура", searchTags: "статуя, печенька", category: "research" },
    { id: 9, name: "SCP-294", floor: 2, coordinates: { x: 610, y: 675 }, description: "Кофейный автомат", searchTags: "HIGGSBOSON", category: "research" },
    { id: 10, name: "SCP-330", floor: 1, coordinates: { x: 523, y: 524 }, description: "Не берите больше двух", searchTags: "конфеткы, миска", category: "research" },
    { id: 11, name: "SCP-682", floor: 0, coordinates: { x: 196, y: 407.5 }, description: "Неуязвимая рептилия", searchTags: "яжерица, крокодил, дум", category: "research" },
    { id: 12, name: "SCP-797", floor: 1, coordinates: { x: 312.5, y: 488 }, description: "Любопытный полтергейст", searchTags: "призрак, дух", category: "research" },
    { id: 13, name: "SCP-914", floor: 1, coordinates: { x: 372.5, y: 498 }, description: "Часовой механизм", searchTags: "машина", category: "research" },
    { id: 14, name: "SCP-939", floor: 0, coordinates: { x: 123, y: 575 }, description: "Со множеством голосов", searchTags: "сабака, собаки, пёс, псы", category: "research" },
    { id: 15, name: "SCP-966", floor: 1, coordinates: { x: 572, y: 459 }, description: "Бессонники", searchTags: "невидимки", category: "research" },
    { id: 16, name: "SCP-999", floor: 1, coordinates: { x: 481, y: 433.5 }, description: "Щекоточный монстр", searchTags: "желейка, желешка", category: "research" },
    { id: 17, name: "SCP-1025", floor: 1, coordinates: { x: 518.5, y: 511 }, description: "Энциклопедия заболеваний", searchTags: "книга, журнал, SCP-008", category: "research" },

    { id: 18, name: "D-Блок", floor: 1, coordinates: { x: 393, y: 320 }, description: " ", searchTags: "д-блок, д блок, расходный материал, д-класс, д класс", category: "common" },
    { id: 19, name: "Карцер", floor: 0, coordinates: { x: 429, y: 342.5 }, description: " ", searchTags: "тюрьма", category: "common" },
    { id: 20, name: "Кабинет НСБ", floor: 2, coordinates: { x: 384, y: 366 }, description: " ", searchTags: "начальник, КБ", category: "common" },
    { id: 21, name: "Центр переподготовки", floor: 3, coordinates: { x: 426, y: 352 }, description: " ", searchTags: "увольнительная, газовая камера", category: "common" },

    { id: 22, name: "LCZ", floor: 1, coordinates: { x: 369, y: 397 }, description: "Шелтер D-Блока", searchTags: "бункер", category: "shelter" },
    { id: 23, name: "EZ №1", floor: 1, coordinates: { x: 531, y: 557 }, description: "Шелтер ТГ", searchTags: "бункер", category: "shelter" },
    { id: 24, name: "EZ №2", floor: 2, coordinates: { x: 509, y: 694 }, description: "Шелтер ГП", searchTags: "бункер", category: "shelter" },
    { id: 42, name: "HCZ-A", floor: 1, coordinates: { x: 358, y: 556 }, description: "Шелтер Кетер зоны", searchTags: "бункер", category: "shelter" },

    { id: 25, name: "Казармы СБ", floor: 1, coordinates: { x: 377, y: 466 }, description: " ", searchTags: "служба безопасности, службы безопасности", category: "common" },
    { id: 26, name: "Казармы ТГ", floor: 1, coordinates: { x: 544, y: 560 }, description: " ", searchTags: "тактическая группа, тактической группа", category: "common" },
    { id: 27, name: "Кабинет НС", floor: 1, coordinates: { x: 560, y: 659 }, description: " ", searchTags: "ДЗ, директор зоны, начальник сектора содержания, КБ", category: "common" },
    { id: 28, name: "Комната допроса", floor: 1, coordinates: { x: 583, y: 586 }, description: " ", searchTags: "допросная", category: "common" },

    { id: 29, name: "LCZ - HCZ-A №1", floor: 1, coordinates: { x: 292, y: 442 }, description: " ", searchTags: "", category: "checkpoint" },
    { id: 30, name: "LCZ - HCZ-A №2", floor: 1, coordinates: { x: 349, y: 499 }, description: " ", searchTags: "", category: "checkpoint" },
    { id: 31, name: "LCZ - EZ", floor: 1, coordinates: { x: 462, y: 536 }, description: " ", searchTags: "быстрый чекпоинт, фаст чек, fast", category: "checkpoint" },
    { id: 32, name: "LCZ - HCZ-B", floor: 1, coordinates: { x: 559, y: 479 }, description: " ", searchTags: "", category: "checkpoint" },
    { id: 33, name: "EZ - HCZ-B", floor: 1, coordinates: { x: 559, y: 555 }, description: " ", searchTags: "", category: "checkpoint" },
    { id: 34, name: "EZ - HCZ-A", floor: 1, coordinates: { x: 443, y: 631 }, description: " ", searchTags: "", category: "checkpoint" },

    { id: 35, name: "Блок исследований", floor: 1, coordinates: { x: 537, y: 712 }, description: " ", searchTags: "офисы, БК", category: "common" },
    { id: 36, name: "Кабинет ГП", floor: 2, coordinates: { x: 537, y: 697 }, description: " ", searchTags: "глава персонала", category: "common" },
    { id: 37, name: "Кафетерий", floor: 2, coordinates: { x: 607, y: 655 }, description: " ", searchTags: "зона отдыха", category: "common" },
    { id: 38, name: "Склад", floor: -1, coordinates: { x: 559, y: 538 }, description: " ", searchTags: "", category: "common" },
    { id: 40, name: "Gate-A", floor: 3, coordinates: { x: 722, y: 644 }, description: " ", searchTags: "гейт А, гейт-А, ворота-А, ворота А, альфа", category: "common" },
    { id: 41, name: "Gate-B", floor: -1, coordinates: { x: 409, y: 684 }, description: " ", searchTags: "гейт Б, гейт-Б, ворота-Б, ворота Б, браво, ТП, транспортные пути", category: "common" },
];

// Проверка на дубли id — при редактировании этого файла вручную легко
// случайно скопировать строку и забыть поменять id. Дубль тихо ломает
// подсветку/навигацию (querySelector берёт первый попавшийся элемент),
// поэтому предупреждаем в консоли, а не молчим.
(function checkLocationIdsUnique() {
    const seen = new Set();
    const duplicates = new Set();
    locations.forEach(loc => {
        if (seen.has(loc.id)) duplicates.add(loc.id);
        seen.add(loc.id);
    });
    if (duplicates.size) {
        console.warn(
            `[locations.js] Найдены повторяющиеся id: ${[...duplicates].join(', ')}. ` +
            'Навигация и подсветка могут работать некорректно для этих локаций.'
        );
    }
})();
