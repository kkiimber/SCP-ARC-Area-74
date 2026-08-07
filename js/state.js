// Общее изменяемое состояние и константы, используемые несколькими модулями.
// Файл должен загружаться после js/data/*.js и до всех js/map/*.js, js/ui/*.js.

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

// Версия сайта — единственное место, где она задаётся. index.html не
// содержит её текстом, main.js подставляет в #version-info при старте.
const SITE_VERSION = '2.3.1';

// Читает числовое значение CSS custom property (в пикселях) из :root.
// Используется, чтобы PANEL_WIDTH/SHEET_PEEK не дублировались вручную
// между JS и css/style.css — единственный источник правды там, в :root.
function readCSSPixelVar(varName, fallback) {
    const raw = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    const val = parseFloat(raw);
    return Number.isFinite(val) ? val : fallback;
}

// Ширина панели локаций — читается из --panel-width в css/style.css (:root).
const PANEL_WIDTH = readCSSPixelVar('--panel-width', 320);

// Флаг: первый вызов updatePanelVisibility при инициализации —
// не анимируем, т.к. resetViewToCenter ещё не выполнился.
let panelInitialized = false;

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

// Накопленный delta для дросселирования колеса
let wheelAccum = 0;
let wheelMouseX = 0;
let wheelMouseY = 0;
let wheelRafId = null;

// ── Мультитач: pinch-zoom двумя пальцами ────────────────────────
// activePointers хранит текущую позицию каждого активного касания
// (Pointer Events унифицируют мышь/тач/перо — обычный drag идёт
// через тот же startDrag/drag/endDrag, что и раньше, см. js/map/interaction.js)
const activePointers = new Map(); // pointerId -> { x, y }
let isPinching = false;
let pinchStartDistance = 0;
let pinchStartScale = 1;

// ── Мобильная раскладка: нижний лист вместо боковой панели ──────
// MOBILE_BREAKPOINT должен совпадать с @media (max-width: ...) в css/style.css —
// CSS-переменные (var()) нельзя использовать внутри условия @media, поэтому
// это единственное из трёх значений, которое приходится дублировать вручную.
// SHEET_PEEK читается из --sheet-peek в :root (css/style.css) — как и PANEL_WIDTH.
const MOBILE_BREAKPOINT = 768;
const SHEET_PEEK = readCSSPixelVar('--sheet-peek', 132);
const SHEET_HALF_RATIO = 0.5;
const SHEET_FULL_RATIO = 0.85;

let sheetState = 'collapsed'; // 'collapsed' | 'half' | 'full' — актуально только в мобильной раскладке

// Пользователь уже сам подвигал/приблизил карту — как только это произошло,
// автоподгонка вида при изменении размеров контейнера (см. observeContainerResize
// в js/map/render.js) перестаёт срабатывать, чтобы не сбрасывать текущий вид.
let hasUserInteracted = false;

// id локации, подсвеченной в списке в данный момент (или null) — читает
// кнопка "поделиться ссылкой" (js/main.js), чтобы знать, на что ссылаться.
let selectedLocationId = null;

// ── Недавно просмотренные локации ────────────────────────────────
// Хранится в localStorage как JSON-массив id, самый свежий — первым.
const RECENT_LOCATIONS_KEY = 'arc74_recent_locations';
const RECENT_LOCATIONS_MAX = 5;
