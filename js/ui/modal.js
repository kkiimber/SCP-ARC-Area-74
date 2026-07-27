// Модальное окно информации об авторе карты и стартовое уведомление.

// ── Модальное окно информации ──────────────────────────────
function setupInfoModal() {
    const btn     = document.getElementById('info-btn');
    const overlay = document.getElementById('info-overlay');
    const close   = document.getElementById('info-close');
    if (!btn || !overlay) return;

    function openModal() {
        overlay.classList.add('active');
        overlay.setAttribute('aria-hidden', 'false');
        close && close.focus();
    }
    function closeModal() {
        overlay.classList.remove('active');
        overlay.setAttribute('aria-hidden', 'true');
    }

    btn.addEventListener('click', openModal);
    close && close.addEventListener('click', closeModal);

    // Клик по затемнённому фону (вне модала) — закрывает
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
    });

    // Escape — закрывает
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('active')) closeModal();
    });
}

// ── Уведомление при запуске ────────────────────────────────
function setupNotice() {
    const notice = document.getElementById('location-notice');
    const close  = document.getElementById('notice-close');
    if (!notice || !close) return;
    close.addEventListener('click', () => {
        notice.style.opacity = '0';
        notice.style.transition = 'opacity 0.2s ease';
        setTimeout(() => { notice.style.display = 'none'; }, 200);
    });
}
