(() => {
    const sidebar = document.getElementById('appSidebar');
    const nav = sidebar.querySelector('.app-nav');
    const entries = [...nav.querySelectorAll('.app-nav-item')];
    const panelHost = document.getElementById('mainSlider');
    const mobile = document.querySelector('.studio-mobile');
    const mobileEntries = [...mobile.querySelectorAll('[data-studio-page]')];
    const menu = mobile.querySelector('[data-studio-menu]');
    const title = document.getElementById('studio-page-title');
    const breakpoint = window.matchMedia('(max-width: 767px)');
    const setMenu = open => {
        sidebar.classList.toggle('studio-menu-open', open);
        menu.setAttribute('aria-expanded', String(open));
    };

    const positionIndicator = (container, active) => {
        const indicator = container.querySelector('.studio-nav-indicator');
        const rect = container.getBoundingClientRect();
        if (!rect.width) {
            indicator.removeAttribute('data-ready');
            return;
        }
        const target = active.getBoundingClientRect();
        indicator.style.setProperty('--pill-x', `${target.left - rect.left - container.clientLeft + container.scrollLeft}px`);
        indicator.style.setProperty('--pill-y', `${target.top - rect.top - container.clientTop + container.scrollTop}px`);
        indicator.style.setProperty('--pill-w', `${target.width}px`);
        indicator.style.setProperty('--pill-h', `${target.height}px`);
        indicator.dataset.ready = '';
    };

    const moveIndicators = () => {
        const selected = entries.findIndex(entry => entry.classList.contains('active'));
        if (selected < 0) return;
        positionIndicator(nav, entries[selected]);
        positionIndicator(mobile, mobileEntries.find(button => button.dataset.studioPage === entries[selected].dataset.studioRoute) || menu);
    };

    const reflectPage = () => {
        const selected = entries.findIndex(entry => entry.classList.contains('active'));
        if (selected < 0) return;
        title.textContent = entries[selected].title;
        for (const [index, entry] of entries.entries()) {
            if (index === selected) entry.setAttribute('aria-current', 'page');
            else entry.removeAttribute('aria-current');
        }
        for (const button of mobileEntries) {
            if (button.dataset.studioPage === entries[selected].dataset.studioRoute) button.setAttribute('aria-current', 'page');
            else button.removeAttribute('aria-current');
        }
        menu.classList.toggle('studio-current', !mobileEntries.some(button => button.hasAttribute('aria-current')));
        moveIndicators();
    };

    panelHost.addEventListener('studio:pagechange', reflectPage);
    const resize = new ResizeObserver(moveIndicators);
    resize.observe(nav);
    resize.observe(mobile);
    for (const button of mobileEntries) {
        button.addEventListener('click', () => {
            entries.find(entry => entry.dataset.studioRoute === button.dataset.studioPage)?.click();
            setMenu(false);
        });
    }
    reflectPage();
    menu.addEventListener('click', () => {
        const open = menu.getAttribute('aria-expanded') !== 'true';
        setMenu(open);
        if (open) sidebar.querySelector('[aria-current]').focus();
    });
    for (const entry of entries) {
        entry.addEventListener('click', () => {
            if (!breakpoint.matches || !sidebar.classList.contains('studio-menu-open')) return;
            setMenu(false);
            (mobile.querySelector('[data-studio-page][aria-current]') || menu).focus();
        });
    }
    document.addEventListener('pointerdown', event => {
        if (!sidebar.contains(event.target) && !mobile.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
            setMenu(false);
            menu.focus();
        }
    });
    breakpoint.addEventListener('change', () => setMenu(false));

    for (const button of document.querySelectorAll('[data-studio-add]')) {
        button.addEventListener('click', async () => {
            if (!await switchSlide(0)) return;
            await window.showStudioCaseTable?.();
            const search = document.getElementById('fK');
            search.value = '';
            if (activeVipFilter) toggleVipFilter(activeVipFilter);
            filterTable();
            const emptyRow = [...document.querySelectorAll('#tb tr')].find(row => {
                const record = getRowData(Number(row.id.slice(1)));
                return ![0, 1, 2, 3, 9].some(column => Boolean(record[column]));
            });
            const input = emptyRow?.querySelector('input[id$="c3"]');
            if (!input) return;
            const observer = new MutationObserver(focus);
            const timeout = setTimeout(() => observer.disconnect(), 1000);
            function focus() {
                if (emptyRow.style.display === 'none') return;
                observer.disconnect();
                clearTimeout(timeout);
                emptyRow.classList.add('case-pinned');
                input.focus({ preventScroll: true });
                input.scrollIntoView({ block: 'nearest', inline: 'center' });
            }
            observer.observe(emptyRow, { attributes: true, attributeFilter: ['style'] });
            focus();
        });
    }
})();
