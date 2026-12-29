(() => {
    const panel = document.querySelector('[data-studio-panel="cases"]');
    const compact = panel.querySelector('#case-list-compact');
    const compactItems = panel.querySelector('#case-compact-items');
    const more = panel.querySelector('#case-compact-more');
    const viewSwitch = panel.querySelector('#case-view-switch');
    const drawer = panel.querySelector('#case-detail-drawer');
    const form = drawer.querySelector('form');
    const dateInput = drawer.querySelector('#case-drawer-date');
    const statusInput = drawer.querySelector('#case-drawer-status');
    const amountInput = drawer.querySelector('#case-drawer-payment');
    const errorLine = drawer.querySelector('#case-drawer-error');
    const contractButton = drawer.querySelector('#case-drawer-contract');
    const mobile = matchMedia('(max-width: 767px)');
    const currency = new Intl.NumberFormat('zh-TW', { style: 'currency', currency: 'TWD', maximumFractionDigits: 2 });
    const listPageSize = 24;
    let visibleRows = listPageSize;
    let lastFilter;
    let fullMobileTable = false;
    let blockCellClickUntil = 0;
    let selected;

    function deliveryInputValue(value, year) {
        const match = String(value || '').trim().match(/^(?:(\d{4})[./-])?(\d{1,2})[./-](\d{1,2})$/);
        if (!match) return '';
        const calendarYear = Number(match[1] || year);
        const month = Number(match[2]);
        const day = Number(match[3]);
        const date = new Date(calendarYear, month - 1, day);
        if (date.getFullYear() !== calendarYear || date.getMonth() !== month - 1 || date.getDate() !== day) return '';
        return `${calendarYear}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }

    function updatePresentation() {
        const showCompact = mobile.matches && !fullMobileTable;
        panel.dataset.caseView = showCompact ? 'compact' : 'table';
        compact.hidden = !showCompact;
        viewSwitch.textContent = showCompact ? '完整表格' : '案件清單';
    }

    function showError(message) {
        errorLine.textContent = message;
        errorLine.hidden = false;
    }

    function openCaseDrawer(row) {
        const year = String(curY);
        const record = readBillingCase(year, row);
        if (![1, 2, 3, 5, 9].some(column => Boolean(record[column]))) return;
        const amounts = billingAmounts(record);
        const date = deliveryInputValue(record[5], year);
        const status = record[24] === '完' ? '完' : '製';
        selected = { row, year, record, date, status, amounts };
        drawer.querySelector('#case-drawer-title').textContent = record[3] || record[1] || '案件明細';
        drawer.querySelector('#case-drawer-context').textContent = [record[2], record[1]].filter(Boolean).join(' · ');
        drawer.querySelector('#case-drawer-paid').textContent = currency.format(amounts.paid);
        drawer.querySelector('#case-drawer-due').textContent = currency.format(amounts.due);
        drawer.querySelector('#case-drawer-receipt').hidden = amounts.due <= 0;
        contractButton.hidden = !record[25];
        contractButton.textContent = record[25] ? '查看合約 · ' + record[25] + ' →' : '';
        dateInput.value = date;
        statusInput.value = status;
        amountInput.value = '';
        amountInput.max = amounts.due;
        amountInput.disabled = amounts.due <= 0;
        errorLine.hidden = true;
        drawer.showModal();
    }

    function saveCaseDrawer(event) {
        event.preventDefault();
        if (!selected || !drawer.open) return;
        const { row, year, record: original, date, status, amounts } = selected;
        const hasPayment = amountInput.value !== '';
        const payment = amountInput.valueAsNumber;
        let saved;
        try {
            const record = readBillingCase(year, row);
            if (String(curY) !== year || billingCaseSignature(record) !== billingCaseSignature(original) ||
                record[24] !== original[24] || record[0] !== original[0]) {
                showError('案件已更新。請關閉側欄後重新開啟。');
                return;
            }
            if (hasPayment) {
                const current = billingAmounts(record);
                if (current.paid !== amounts.paid || current.due !== amounts.due) {
                    showError('收款餘額已更新。請關閉側欄後重新開啟。');
                    return;
                }
                if (!Number.isFinite(payment) || payment <= 0 || payment > current.due) {
                    showError('請輸入大於零且不超過待收餘額的金額。');
                    return;
                }
            }
            saved = hasPayment ? caseWithReceipt(record, payment) : { ...record };
            if (dateInput.value !== date) {
                const value = dateInput.value;
                saved[0] = value.slice(0, 7);
                saved[5] = value.startsWith(year + '-') ? value.slice(5).split('-').map(Number).join('/') : value;
            }
            if (statusInput.value !== status) saved[24] = statusInput.value;
            if (hasPayment || saved[5] !== record[5] || saved[24] !== record[24]) setRowData(row, saved);
        } catch {
            showError('變更還沒儲存，請稍後再試。');
            return;
        }
        drawer.close();
        if (document.getElementById('r' + row)) {
            for (const column of [0, 5, 12, 24]) {
                document.getElementById(`r${row}c${column}`).value = saved[column] ?? (column === 24 ? '製' : '');
            }
            calc(row, 0, false);
        }
        filterTable(0);
        const visibleCases = window.useCompactStudioCases() ? compact : panel.querySelector('#tb');
        visibleCases.querySelector(`[data-case-detail="${row}"]:not([hidden])`)?.focus({ preventScroll: true });
        qtToast(hasPayment ? '已登記收款 ' + currency.format(payment) : '已儲存案件明細');
    }

    function renderCompactCases() {
        const search = document.getElementById('fK').value.trim().toLowerCase();
        const filter = JSON.stringify([curY, currentMonthFilter, activeVipFilter, search]);
        if (lastFilter !== filter) visibleRows = listPageSize;
        lastFilter = filter;
        const terms = search ? search.split(/[\s,，]+/) : [];
        const count = Number(localStorage.getItem('rowCount_' + curY)) || 65;
        const matches = [];
        for (let row = 0; row < count; row++) {
            const record = getRowData(row);
            if (![1, 2, 3, 5, 9].some(column => Boolean(record[column]))) continue;
            if (caseMatchesFilters(record, activeVipFilter, terms)) matches.push({ row, record });
        }
        compactItems.replaceChildren(...matches.slice(0, visibleRows).map(({ row, record }) => {
            const item = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'case-compact-row';
            button.dataset.caseDetail = row;
            button.innerHTML = '<span class="case-compact-info"><strong></strong><small></small></span><span class="case-compact-meta"><small></small><span></span></span><span aria-hidden="true">›</span>';
            button.querySelector('strong').textContent = record[3] || record[1] || '未命名案件';
            button.querySelector('.case-compact-info small').textContent = [record[2], record[1]].filter(Boolean).join(' · ');
            const meta = button.querySelector('.case-compact-meta');
            meta.firstElementChild.textContent = record[5] || '未排交件日';
            meta.lastElementChild.textContent = record[24] === '完' ? '已完成' : '製作中';
            meta.lastElementChild.classList.toggle('is-done', record[24] === '完');
            item.append(button);
            return item;
        }));
        if (!matches.length) {
            const empty = document.createElement('li');
            empty.className = 'overview-empty';
            empty.textContent = '目前沒有符合條件的案件。';
            compactItems.append(empty);
        }
        more.hidden = matches.length <= visibleRows;
        more.textContent = '顯示更多（共 ' + matches.length + ' 筆）';
    }

    window.useCompactStudioCases = () => mobile.matches && !fullMobileTable;
    window.renderCompactStudioCases = renderCompactCases;
    window.openStudioCaseDrawer = openCaseDrawer;
    window.showStudioCaseTable = async () => {
        if (!mobile.matches || fullMobileTable) return;
        fullMobileTable = true;
        updatePresentation();
        await renderCasesPage();
    };
    updatePresentation();

    panel.addEventListener('click', event => {
        const button = event.target.closest('[data-case-detail]');
        try {
            if (button) {
                openCaseDrawer(Number(button.dataset.caseDetail));
                return;
            }
            const row = event.target.closest('#tb > tr');
            if (row && performance.now() >= blockCellClickUntil &&
                !event.target.closest('input,select,button,.row-actions,.proj-name-cell,.drag-handle,.fill-handle')) {
                openCaseDrawer(Number(row.id.slice(1)));
            }
        } catch {
            qtToast('無法開啟案件明細，請重新整理後再試。');
        }
    });
    panel.addEventListener('dragend', () => { blockCellClickUntil = performance.now() + 250; });
    for (const id of ['case-drawer-close', 'case-drawer-cancel']) {
        drawer.querySelector('#' + id).addEventListener('click', () => drawer.close());
    }
    drawer.addEventListener('close', () => { if (!drawer.open) selected = null; });
    form.addEventListener('submit', saveCaseDrawer);
    drawer.querySelector('#case-drawer-fill').addEventListener('click', () => {
        if (!selected) return;
        amountInput.value = selected.amounts.due;
        amountInput.focus();
    });
    contractButton.addEventListener('click', () => {
        const name = selected?.record[25];
        if (!name) return;
        if (!getContracts()[name]) {
            showError('找不到這份合約。');
            return;
        }
        drawer.close();
        currentContractSelected = name;
        switchSlide(8);
    });
    panel.parentElement.addEventListener('studio:pagechange', () => {
        if (panel.hidden && drawer.open) drawer.close();
    });
    more.addEventListener('click', () => {
        visibleRows += listPageSize;
        renderCompactCases();
    });
    viewSwitch.addEventListener('click', async () => {
        if (!fullMobileTable) {
            await window.showStudioCaseTable();
            return;
        }
        fullMobileTable = false;
        updatePresentation();
        filterTable(0);
    });
    mobile.addEventListener('change', () => {
        updatePresentation();
        if (!panel.hidden) renderCasesPage();
    });
})();
