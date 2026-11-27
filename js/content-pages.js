// Shared navigation behavior for DataLens content pages.
(() => {
    const toggle = document.querySelector('.menu-toggle');
    const menu = document.querySelector('.nav-menu');
    const actions = document.querySelector('.nav-actions');

    if (!toggle || !menu || !actions) return;

    const closeMenu = () => {
        menu.classList.remove('mobile-open');
        actions.classList.remove('mobile-open');
        toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
        const isOpen = menu.classList.toggle('mobile-open');
        actions.classList.toggle('mobile-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
        toggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
    });

    document.querySelectorAll('.nav-menu a, .nav-actions a').forEach(link => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeMenu();
    });
})();
