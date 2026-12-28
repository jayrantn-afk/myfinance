(() => {
    const sidebar = document.getElementById('appSidebar');
    const entries = [...sidebar.querySelectorAll('.app-nav-item')];
    const mobile = document.querySelector('.studio-mobile');
    const menu = mobile.querySelector('[data-studio-menu]');
    const title = document.getElementById('studio-page-title');
    const breakpoint = window.matchMedia('(max-width: 767px)');
    const setMenu = open => {
        sidebar.classList.toggle('studio-menu-open', open);
        menu.setAttribute('aria-expanded', String(open));
    };

    const reflectPage = () => {
        const selected = entries.findIndex(entry => entry.classList.contains('active'));
        if (selected < 0) return;
        title.textContent = entries[selected].title;
        for (const [index, entry] of entries.entries()) {
            if (index === selected) entry.setAttribute('aria-current', 'page');
            else entry.removeAttribute('aria-current');
        }
        for (const button of mobile.querySelectorAll('[data-studio-page]')) {
            if (Number(button.dataset.studioPage) === selected) button.setAttribute('aria-current', 'page');
            else button.removeAttribute('aria-current');
        }
    };

    new MutationObserver(reflectPage).observe(sidebar.querySelector('.app-nav'), {
        subtree: true, attributes: true, attributeFilter: ['class']
    });
    reflectPage();
    for (const button of mobile.querySelectorAll('[data-studio-page]')) {
        button.addEventListener('click', () => {
            entries[Number(button.dataset.studioPage)].click();
            setMenu(false);
        });
    }
    menu.addEventListener('click', () => {
        const open = menu.getAttribute('aria-expanded') !== 'true';
        setMenu(open);
        if (open) sidebar.querySelector('[aria-current]').focus();
    });
    for (const entry of entries) {
        entry.addEventListener('click', () => {
            if (!breakpoint.matches) return;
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
        button.addEventListener('click', () => {
            entries[0].click();
            reflectPage();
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
                input.focus({ preventScroll: true });
                input.scrollIntoView({ block: 'nearest', inline: 'center' });
            }
            observer.observe(emptyRow, { attributes: true, attributeFilter: ['style'] });
            focus();
        });
    }
})();
