// Открытие/закрытие боковой панели локаций и синхронный сдвиг карты.

// Инициализация новой панели
function initNewPanel() {
    updatePanelVisibility();
}

// Обновление обработчиков кнопок панели
function updatePanelHandlers() {
    const toggleBtn = document.getElementById('toggle-panel');
    const expandBtn = document.getElementById('expand-panel');

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            // Мобильная раскладка: панель — нижний лист, им управляет js/ui/sheet.js
            if (isMobileLayout()) {
                setSheetState(sheetState === 'collapsed' ? 'half' : 'collapsed');
                return;
            }
            setPanelOpen(!isPanelOpen);
        });
    }

    if (expandBtn) {
        expandBtn.addEventListener('click', () => {
            setPanelOpen(true);
        });
    }
}

// Открывает/закрывает панель и плавно подгоняет карту под новую видимую
// область — синхронно с CSS transition панели (0.3s ease)
function setPanelOpen(open) {
    isPanelOpen = open;
    updatePanelVisibility();
    updateView(true);
}

function updatePanelVisibility() {
    const panel = document.getElementById('locations-panel');
    const collapsedPanel = document.getElementById('collapsed-panel');
    if (!panel || !collapsedPanel) return;

    panel.classList.toggle('collapsed', !isPanelOpen);
    collapsedPanel.style.display = isPanelOpen ? 'none' : 'block';
}
