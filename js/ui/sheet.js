// Нижний лист (bottom sheet) для мобильной раскладки — трёхпозиционный,
// как список мест в Google Maps: collapsed (peek) / half / full.
// Ничего не делает в десктопной раскладке (см. isMobileLayout в js/map/coordinates.js).

let sheetDragPointerId = null;
let sheetDragStartY = 0;
let sheetStartHeight = 0;

function setSheetState(state) {
    sheetState = state;
    const panel = document.getElementById('locations-panel');
    if (!panel) return;
    panel.classList.remove('sheet-collapsed', 'sheet-half', 'sheet-full');
    panel.classList.add(`sheet-${state}`);
    panel.style.height = ''; // убираем инлайн-высоту от драга — дальше решает CSS-класс
    document.body.classList.toggle('sheet-expanded', state !== 'collapsed');
}

function initBottomSheet() {
    const panel = document.getElementById('locations-panel');
    const handle = document.getElementById('panel-drag-handle');
    const searchInput = document.getElementById('search-input');
    if (!panel || !handle) return;

    setSheetState('collapsed');

    // Тап по ручке — переключение между peek и half
    handle.addEventListener('click', () => {
        if (!isMobileLayout()) return;
        setSheetState(sheetState === 'collapsed' ? 'half' : 'collapsed');
    });

    // Фокус в поиске — как в Google Maps, разворачивает лист
    if (searchInput) {
        searchInput.addEventListener('focus', () => {
            if (isMobileLayout() && sheetState === 'collapsed') {
                setSheetState('half');
            }
        });
    }

    handle.addEventListener('pointerdown', onSheetDragStart);
    document.addEventListener('pointermove', onSheetDragMove);
    document.addEventListener('pointerup', onSheetDragEnd);
    document.addEventListener('pointercancel', onSheetDragEnd);
}

function onSheetDragStart(e) {
    if (!isMobileLayout()) return;
    const panel = document.getElementById('locations-panel');
    sheetDragPointerId = e.pointerId;
    sheetDragStartY = e.clientY;
    sheetStartHeight = panel.getBoundingClientRect().height;
    panel.classList.add('sheet-dragging');
    if (e.target.setPointerCapture) {
        try { e.target.setPointerCapture(e.pointerId); } catch (err) { /* палец уже отпущен */ }
    }
}

function onSheetDragMove(e) {
    if (sheetDragPointerId === null || e.pointerId !== sheetDragPointerId) return;
    const panel = document.getElementById('locations-panel');
    const dy = e.clientY - sheetDragStartY;
    const maxHeight = window.innerHeight * SHEET_FULL_RATIO;
    const newHeight = Math.max(SHEET_PEEK, Math.min(maxHeight, sheetStartHeight - dy));
    panel.style.height = `${newHeight}px`;
}

function onSheetDragEnd(e) {
    if (sheetDragPointerId === null || e.pointerId !== sheetDragPointerId) return;
    sheetDragPointerId = null;

    const panel = document.getElementById('locations-panel');
    panel.classList.remove('sheet-dragging');
    const height = panel.getBoundingClientRect().height;

    const vh = window.innerHeight;
    const distances = {
        collapsed: Math.abs(height - SHEET_PEEK),
        half: Math.abs(height - vh * SHEET_HALF_RATIO),
        full: Math.abs(height - vh * SHEET_FULL_RATIO),
    };
    const nearest = Object.keys(distances).reduce((a, b) => distances[a] <= distances[b] ? a : b);
    setSheetState(nearest);
}
