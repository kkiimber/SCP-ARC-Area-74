// Слои карты: загрузка SVG-файлов, показ нужного этажа и дизайна.
//
// Этаж на сайте — это стопка слоёв от самого нижнего до выбранного (что лежит
// в файлах, описано в js/data/floors.js). Поэтому сменить этаж — значит плавно
// показать или спрятать верхние слои, а сами слои общие для всех этажей.
//
// Содержимое файлов встраивается прямо в страницу, а не показывается через
// <img>. Картинку браузер на каждом шаге зума рисует целиком, а из встроенного
// SVG — только то, что попало в экран. В GMod, где всё рисует процессор,
// это делает зум в разы дешевле, и подписи остаются чёткими в движении.

// Сколько длится смена этажа. Должно совпадать с transition у .map-layer
// в css/style.css.
const FLOOR_FADE_MS = 500;

const mapLayers = []; // { el, floor, design, url }

// Создаёт пустые слои обоих дизайнов и запускает загрузку их содержимого
function initMapLayers(stage) {
    const floorIds = floors.map(floor => floor.id).sort((a, b) => a - b);

    ['default', 'alternative'].forEach(design => {
        const group = document.createElement('div');
        group.className = `map-design ${design}-design`;

        floorIds.forEach(floor => {
            const el = document.createElement('div');
            el.className = 'map-layer';
            el.dataset.floor = floor;
            group.appendChild(el);
            mapLayers.push({ el, floor, design, url: svgImages[floor][design] });
        });

        stage.appendChild(group);
    });

    updateVisibleDesign();
    switchFloor(currentFloor);
    loadMapLayers();
}

function isLayerVisible(layer) {
    return layer.floor <= currentFloor
        && (layer.design === 'alternative') === useAlternativeDesign;
}

// Загружает слои всех этажей. Сначала те, что видны на старте: на медленной
// сети они не ждут остальных. Вставляются одним куском, чтобы карта не
// собиралась на глазах. Следом — всё остальное, по одному слою за раз, чтобы
// страница не замирала.
async function loadMapLayers() {
    const first = mapLayers.filter(isLayerVisible);
    const rest = mapLayers.filter(layer => !first.includes(layer));

    const contents = await Promise.all(first.map(fetchLayerContent));
    first.forEach((layer, i) => layer.el.appendChild(contents[i]));

    const downloads = rest.map(layer => ({ layer, content: fetchLayerContent(layer) }));
    for (const { layer, content } of downloads) {
        const el = await content;
        await new Promise(resolve => setTimeout(resolve, 0));
        layer.el.appendChild(el);
    }
}

// Возвращает готовый к вставке элемент. Если встроить SVG не вышло (страница
// открыта с диска как file://, нет сети, файл повреждён), слой показывается
// обычной картинкой: выглядит так же, только зум тяжелее.
async function fetchLayerContent(layer) {
    try {
        const response = await fetch(layer.url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return createInlineLayer(await response.text(), `${layer.design}${layer.floor}_`);
    } catch (err) {
        const img = document.createElement('img');
        img.className = 'map-layer-content';
        img.src = layer.url;
        img.alt = '';
        return img;
    }
}

function createInlineLayer(source, idPrefix) {
    // Узоры и градиенты в разных файлах названы одинаково, а часть браузеров
    // (старый Safari) ищет их по всей странице — делаем имена уникальными.
    const text = source.replace(/(\sid=["']|href=["']#|url\(["']?#)/g, `$1${idPrefix}`);

    const svg = new DOMParser().parseFromString(text, 'image/svg+xml').documentElement;
    if (svg.nodeName !== 'svg' || svg.querySelector('parsererror')) {
        throw new Error('не удалось разобрать SVG');
    }
    svg.querySelectorAll('pattern').forEach(simplifyHatch);

    // Shadow DOM: классы .cls-1, .cls-2… в каждом файле свои, без изоляции
    // стили слоёв перебивали бы друг друга.
    const host = document.createElement('div');
    host.className = 'map-layer-content';
    const style = document.createElement('style');
    style.textContent = ':host{all:initial}svg{position:absolute;top:0;left:0;width:100%;height:100%}';
    host.attachShadow({ mode: 'open' }).append(style, svg);
    return host;
}

// Штриховка зон — это узор из 25 диагональных полос на клетке 245.56×245.56,
// и его перерисовка — самое дорогое в карте зон. Те же полосы даёт клетка
// в 6 раз меньше (2 полосы вместо 12): выглядит так же, а рисуется примерно
// вдвое быстрее. Если в новом файле узор другой, он остаётся как есть.
const HATCH_CELL = 245.56;
const HATCH_SAMPLE = '229.91 245.56 245.56 229.91 245.56 220.27 220.27 245.56 229.91 245.56';

function simplifyHatch(pattern) {
    const stripes = pattern.querySelectorAll('polygon');
    if (stripes.length !== 25 || stripes[1].getAttribute('points') !== HATCH_SAMPLE) return;

    const period = HATCH_CELL / 12;
    const size = period * 2;
    const stripeWidth = 229.91 - 220.27;

    let d = '';
    for (let i = -1; i < 4; i++) {
        const x = 220.27 % period + i * period;
        d += `M${x} 0h${stripeWidth}l${-size} ${size}h${-stripeWidth}z`;
    }

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', stripes[0].getAttribute('class'));
    path.setAttribute('d', d);

    pattern.textContent = '';
    pattern.appendChild(path);
    pattern.setAttribute('width', size);
    pattern.setAttribute('height', size);
    pattern.setAttribute('viewBox', `0 0 ${size} ${size}`);
}

// ── Смена этажа ───────────────────────────────────────────────
// Прервать её можно в любой момент: CSS-переход продолжится с текущей
// прозрачности к новому этажу, поэтому всегда побеждает последний выбор.
function switchFloor(floor) {
    currentFloor = floor;

    mapLayers.forEach(layer => {
        layer.el.classList.toggle('shown', layer.floor <= floor);
    });

    floorBtns.forEach(btn => {
        const isActive = Number(btn.dataset.floor) === floor;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });
}

// ── Смена дизайна (переключатель «Показать зоны») ─────────────
function initDesignToggle() {
    const designToggle = document.getElementById('design-toggle');
    if (!designToggle) return;

    designToggle.addEventListener('change', () => {
        useAlternativeDesign = designToggle.checked;
        updateVisibleDesign();
        // У карты зон слева легенда: если карта стоит в исходном положении,
        // вписываем её заново вместе с легендой
        if (isViewFitted) updateView(true);
    });
}

function updateVisibleDesign() {
    document.querySelectorAll('.map-design').forEach(group => {
        const isAlternative = group.classList.contains('alternative-design');
        group.classList.toggle('active', isAlternative === useAlternativeDesign);
    });
}
