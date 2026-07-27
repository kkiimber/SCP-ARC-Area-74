// Открытие/закрытие боковой панели локаций и синхронный сдвиг карты.

// Инициализация новой панели
function initNewPanel() {
    // Удаляем старую структуру, если она существует
    const oldList = document.getElementById('locations-list');
    if (oldList) {
        oldList.remove();
    }

    // Инициализируем состояние панели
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
            isPanelOpen = !isPanelOpen;
            updatePanelVisibility();
        });
    }

    if (expandBtn) {
        expandBtn.addEventListener('click', () => {
            isPanelOpen = true;
            updatePanelVisibility();
        });
    }
}

// Обновление видимости панели с плавным сдвигом карты.
// ВАЖНО: к моменту вызова isPanelOpen уже содержит НОВОЕ состояние
// (переключено в обработчике кнопки). Поэтому:
//   старое состояние = !isPanelOpen
//   новое состояние  =  isPanelOpen
function updatePanelVisibility() {
    // Мобильная раскладка не использует isPanelOpen/сдвиг карты — см. js/ui/sheet.js
    if (isMobileLayout()) return;

    const panel = document.getElementById('locations-panel');
    const collapsedPanel = document.getElementById('collapsed-panel');
    if (!panel || !collapsedPanel) return;

    // Применяем состояние DOM
    if (isPanelOpen) {
        panel.classList.remove('collapsed');
        collapsedPanel.style.display = 'none';
    } else {
        panel.classList.add('collapsed');
        collapsedPanel.style.display = 'block';
    }

    // При первом вызове (init) не анимируем сдвиг карты —
    // resetViewToCenter ещё не выполнился и правильно учтёт панель сам.
    if (!panelInitialized) {
        panelInitialized = true;
        return;
    }

    const cw = mapContainer.clientWidth;

    // Центр видимой области ДО изменения (старое состояние = !isPanelOpen)
    const leftBefore = isPanelOpen ? 0 : PANEL_WIDTH;
    const centerBefore = leftBefore + (cw - leftBefore) / 2;

    // Центр видимой области ПОСЛЕ изменения (новое состояние = isPanelOpen)
    const leftAfter = isPanelOpen ? PANEL_WIDTH : 0;
    const centerAfter = leftAfter + (cw - leftAfter) / 2;

    const shift = centerAfter - centerBefore;
    if (Math.abs(shift) < 1) return;

    // Анимация синхронна с CSS transition панели (0.3s ease)
    const startX = currentTransform.x;
    const startTime = performance.now();
    const duration = 300;

    function shiftStep(ts) {
        const t = Math.min((ts - startTime) / duration, 1);
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        currentTransform.x = startX + shift * e;
        applyTransform();
        if (t < 1) requestAnimationFrame(shiftStep);
    }
    requestAnimationFrame(shiftStep);
}
