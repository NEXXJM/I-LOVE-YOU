document.addEventListener('DOMContentLoaded', () => {
    const btnNo = document.querySelector('#btn-random');
    if (!btnNo) return;

    // NO stays inline next to SI initially. Only convert to absolute when we need to move it.
    let isAbsolute = false;
    btnNo.style.transition = 'transform 320ms cubic-bezier(0.22, 0.61, 0.36, 1)';
    btnNo.style.willChange = 'transform';
    btnNo.style.fontWeight = 'bolder';

    const padding = 10;

    function ensureAbsolute() {
        if (isAbsolute) return;
        const rect = btnNo.getBoundingClientRect();
        const scrollX = window.scrollX || window.pageXOffset || 0;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const left = rect.left + scrollX;
        const top = rect.top + scrollY;
        btnNo.style.position = 'absolute';
        // anchor at 0,0 and use transform for positioning (GPU-accelerated)
        btnNo.style.left = '0px';
        btnNo.style.top = '0px';
        btnNo.style.transform = `translate3d(${left}px, ${top}px, 0)`;
        isAbsolute = true;
    }

    function moverAleatoriamente() {
        ensureAbsolute();
        const maxLeft = Math.max(window.innerWidth - btnNo.offsetWidth - padding, padding);
        const maxTop = Math.max(window.innerHeight - btnNo.offsetHeight - padding, padding);
        const left = Math.floor(Math.random() * (maxLeft - padding)) + padding;
        const top = Math.floor(Math.random() * (maxTop - padding)) + padding;
        btnNo.style.transform = `translate3d(${left}px, ${top}px, 0)`;
    }

    // Fallback: si el cursor entra exactamente en el botón
    btnNo.addEventListener('mouseenter', () => moverAleatoriamente());

    // Detección de proximidad: mover cuando el cursor se acerca
    document.addEventListener('mousemove', (e) => {
        const rect = btnNo.getBoundingClientRect();
        const btnX = rect.left + rect.width / 2;
        const btnY = rect.top + rect.height / 2;
        const dx = e.clientX - btnX;
        const dy = e.clientY - btnY;
        const distance = Math.hypot(dx, dy);

        const THRESHOLD = 120; // px — ajustar si quieres más/menos evasión
        if (distance < THRESHOLD) {
            moverAleatoriamente();
        }
    });

    // Evitar navegación accidental: impedir el enlace y mover en click
    btnNo.addEventListener('click', (e) => {
        e.preventDefault();
        moverAleatoriamente();
    });

    // Mantener dentro de pantalla al redimensionar (cuando ya es absolute)
    function getCurrentTranslate() {
        const st = window.getComputedStyle(btnNo);
        const tr = st.transform || st.webkitTransform;
        if (!tr || tr === 'none') return { x: 0, y: 0 };
        const match = tr.match(/matrix3d\((.+)\)/);
        if (match) {
            const vals = match[1].split(',').map(Number);
            return { x: vals[12], y: vals[13] };
        }
        const m = tr.match(/matrix\((.+)\)/);
        if (m) {
            const vals = m[1].split(',').map(Number);
            return { x: vals[4], y: vals[5] };
        }
        return { x: 0, y: 0 };
    }

    window.addEventListener('resize', () => {
        if (!isAbsolute) return;
        const maxLeft = Math.max(window.innerWidth - btnNo.offsetWidth - padding, padding);
        const maxTop = Math.max(window.innerHeight - btnNo.offsetHeight - padding, padding);
        const pos = getCurrentTranslate();
        const clampedX = Math.min(Math.max(Math.round(pos.x), padding), maxLeft);
        const clampedY = Math.min(Math.max(Math.round(pos.y), padding), maxTop);
        btnNo.style.transform = `translate3d(${clampedX}px, ${clampedY}px, 0)`;
    });
});