// Let native keyboard scrolling settle before correcting a covered field once.
(() => {
    const mobile = window.matchMedia('(pointer: coarse)');
    const viewport = window.visualViewport;
    const selector = 'textarea,input[inputmode],input[type="text"],input[type="number"]';
    let pendingField;
    let timer;

    function cancel() {
        clearTimeout(timer);
        pendingField = null;
    }

    function reveal() {
        const field = pendingField;
        cancel();
        if (!field || field !== document.activeElement) return;
        const height = viewport?.height || window.innerHeight;
        const top = (viewport?.offsetTop || 0) + Math.min(105, height * 0.22);
        const bottom = (viewport?.offsetTop || 0) + height - Math.min(105, height * 0.22);
        const rect = field.getBoundingClientRect();
        const labelTop = field.labels?.[0]?.getBoundingClientRect().top ?? rect.top;
        const start = rect.bottom - labelTop <= bottom - top ? Math.min(rect.top, labelTop) : rect.top;
        const distance = rect.bottom > bottom ? rect.bottom - bottom : Math.min(0, start - top);
        if (Math.abs(distance) > 2) window.scrollBy({top: distance, behavior: 'instant'});
    }

    function schedule() {
        if (!pendingField) return;
        clearTimeout(timer);
        timer = setTimeout(reveal, 350);
    }

    document.addEventListener('focusin', event => {
        cancel();
        if (!mobile.matches || !event.target.matches(selector)) return;
        // Quantity inputs use native keyboard positioning throughout manual entry.
        if (event.target.closest('.countbox')) return;
        pendingField = event.target;
        schedule();
    });
    document.addEventListener('focusout', cancel);
    document.addEventListener('touchmove', cancel, {passive: true});
    viewport?.addEventListener('resize', schedule);
    window.addEventListener('resize', schedule);
})();
