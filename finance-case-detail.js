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

    function moveStudioCases(cases, sourceYear, targetYear) {
        if (!isStudioYear(targetYear) || targetYear === sourceYear || !cases.length) throw new Error('請選擇不同的目的年度。');
        const countKey = 'rowCount_' + targetYear;
        const countBefore = localStorage.getItem(countKey);
        const prefix = 'd_' + targetYear + '_';
        let nextSlot = 0;
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            if (key?.startsWith(prefix) && /^\d+$/.test(key.slice(prefix.length))) {
                nextSlot = Math.max(nextSlot, Number(key.slice(prefix.length)) + 1);
            }
        }
        const moves = cases.map(({ row, raw, record }, index) => {
            const source = 'd_' + sourceYear + '_' + row;
            if (raw === null || localStorage.getItem(source) !== raw) throw new Error('有案件剛被更新，請重新選取後再移動。');
            return { source, raw, destination: prefix + (nextSlot + index), value: JSON.stringify(record) };
        });
        const written = [];
        try {
            for (const entry of moves) {
                localStorage.setItem(entry.destination, entry.value);
                written.push(entry.destination);
            }
            localStorage.setItem(countKey, Math.max(Number(countBefore) || 65, nextSlot + moves.length + 10));
            rememberStudioYear(targetYear);
        } catch {
            for (const key of written) localStorage.removeItem(key);
            if (countBefore === null) localStorage.removeItem(countKey);
            else localStorage.setItem(countKey, countBefore);
            throw new Error('搬移未完成，請確認瀏覽器儲存空間後再試。');
        }
        for (const entry of moves) localStorage.removeItem(entry.source);
        clearRowCache();
        clearBillSource();
        window._ctSel = null;
    }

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

    const videoSection = document.createElement('section');
    videoSection.className = 'case-drawer-section';
    videoSection.hidden = true;
    videoSection.innerHTML = `<style>
        .video-drawer-fields { display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px; }
        .video-drawer-fields input { width:100%;min-width:0;box-sizing:border-box; }
        .video-drawer-feedback { display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap; }
        .video-drawer-feedback p { margin:0;color:var(--studio-muted);font-size:12px; }
        .video-drawer-feedback p:empty { display:none; }
    </style><h3>影片秒數報價</h3><div class="video-drawer-fields">
        <div><label for="video-duration">影片秒數</label><input id="video-duration" placeholder="例如 65 或 1:05"></div>
        <div><label for="video-price">案件未稅金額（NT$）</label><input id="video-price" type="number" min="0" step="1"></div>
    </div><div class="video-drawer-feedback"><p role="status"></p><button type="button" data-apply-video-price hidden>套用建議價</button></div>`;
    drawer.querySelector('#case-payment-heading').parentElement.before(videoSection);
    const durationInput = videoSection.querySelector('#video-duration');
    const priceInput = videoSection.querySelector('#video-price');
    const priceStatus = videoSection.querySelector('[role="status"]');
    const applyPrice = videoSection.querySelector('[data-apply-video-price]');
    let autoPrice = null;

    function canEditVideoPrice(record) {
        return !itemList(record).length && itemDiscountPercent(record) >= 100 && !record.receivable?.billedAt;
    }

    function updateVideoSuggestion(autoApply) {
        const seconds = parseVideoSeconds(durationInput.value);
        const suggested = videoPriceFor(selected.record[2], seconds);
        const locked = priceInput.disabled;
        if (autoApply && suggested !== null && !locked &&
            (priceInput.value === '' || (autoPrice !== null && Number(priceInput.value) === autoPrice))) {
            priceInput.value = suggested;
            autoPrice = suggested;
        }
        priceStatus.textContent = (suggested === null
            ? (durationInput.value.trim() ? '沒有符合的價目，請手動報價。' : '')
            : `${seconds} 秒 · 建議未稅 NT$ ${suggested.toLocaleString('zh-TW')}`)
            + (locked ? ' 此案由合約、品項或既有請款控制金額。' : '');
        applyPrice.hidden = locked || suggested === null || (priceInput.value !== '' && Number(priceInput.value) === suggested);
    }

    function openVideoPricing(record) {
        videoSection.hidden = !hasVideoPricing(record[2]);
        const saved = record.videoDuration;
        autoPrice = saved?.client === record[2] ? saved.autoPrice ?? null : null;
        durationInput.value = saved?.seconds ?? '';
        priceInput.value = record[9] ?? '';
        priceInput.disabled = !canEditVideoPrice(record);
        if (!videoSection.hidden) updateVideoSuggestion(false);
    }

    durationInput.addEventListener('input', () => updateVideoSuggestion(true));
    priceInput.addEventListener('input', () => { autoPrice = null; updateVideoSuggestion(false); });
    applyPrice.addEventListener('click', () => {
        const suggested = videoPriceFor(selected.record[2], parseVideoSeconds(durationInput.value));
        if (suggested === null || priceInput.disabled) return;
        priceInput.value = suggested;
        autoPrice = suggested;
        updateVideoSuggestion(false);
    });

    function videoPricingChanges(record) {
        if (videoSection.hidden) return null;
        const value = durationInput.value.trim();
        const seconds = parseVideoSeconds(value);
        if (value && seconds === null) throw new Error('請輸入正整數秒數，或 mm:ss 格式，例如 1:05。');
        const previous = record.videoDuration;
        const changedPrice = !priceInput.disabled && priceInput.value !== '' &&
            (String(record[9] ?? '') === '' || addonNum(record[9]) !== priceInput.valueAsNumber);
        if (!changedPrice && (previous?.seconds ?? null) === seconds &&
            (!previous || (previous.autoPrice ?? null) === autoPrice)) return null;
        return { changedPrice, amount: priceInput.valueAsNumber, metadata: seconds ? { seconds, client: record[2], autoPrice } : null };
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
        openVideoPricing(record);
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
        let destination;
        let video;
        try { video = videoPricingChanges(original); }
        catch (error) { showError(error.message); return; }
        if (video?.changedPrice && hasPayment) {
            showError('請先儲存報價，再依新餘額登記收款。');
            return;
        }
        try {
            const raw = localStorage.getItem(`d_${year}_${row}`);
            const record = JSON.parse(raw) || {};
            if (String(curY) !== year || billingCaseSignature(record) !== billingCaseSignature(original) ||
                record[24] !== original[24] || record[0] !== original[0] ||
                (video && (record[9] !== original[9] ||
                    JSON.stringify(record.videoDuration) !== JSON.stringify(original.videoDuration) ||
                    (video.changedPrice && !canEditVideoPrice(record))))) {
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
            if (video) {
                if (video.metadata) saved.videoDuration = video.metadata;
                else delete saved.videoDuration;
                if (video.changedPrice) recalcRowValues(Object.assign(saved, { 9: String(video.amount) }));
            }
            if (dateInput.value !== date) {
                const value = dateInput.value;
                saved[0] = value.slice(0, 7);
                saved[5] = value ? value.slice(5).split('-').map(Number).join('/') : '';
                if (value && value.slice(0, 4) !== year) destination = value.slice(0, 4);
            }
            if (statusInput.value !== status) saved[24] = statusInput.value;
            if (destination) moveStudioCases([{ row, raw, record: saved }], year, destination);
            else if (video || hasPayment || saved[5] !== record[5] || saved[24] !== record[24]) setRowData(row, saved);
        } catch {
            showError('變更還沒儲存，請稍後再試。');
            return;
        }
        drawer.close();
        if (destination) {
            changeYear(destination);
            qtToast('已儲存，案件已移到 ' + destination + ' 年');
            return;
        }
        if (document.getElementById('r' + row)) {
            for (const column of [0, 5, 9, 12, 24]) {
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

    const transfer = panel.querySelector('#case-year-transfer');
    const transferForm = transfer.querySelector('form');
    const transferTarget = transfer.querySelector('#case-year-target');
    const transferSearch = transfer.querySelector('#case-year-search');
    const transferRows = transfer.querySelector('#case-year-rows');
    const transferError = transfer.querySelector('#case-year-error');
    const transferSubmit = transfer.querySelector('button[type="submit"]');
    const checkedForTransfer = new Set();
    let transferSource;
    let transferCases = [];

    function updateTransferSelection() {
        transferSubmit.disabled = !checkedForTransfer.size;
        transferSubmit.textContent = checkedForTransfer.size ? '移動 ' + checkedForTransfer.size + ' 筆案件' : '移動案件';
    }

    function renderTransferRows() {
        const term = transferSearch.value.trim().toLowerCase();
        const options = transferCases.filter(({ record }) => !term ||
            [record[1], record[2], record[3]].some(value => String(value || '').toLowerCase().includes(term)));
        transferRows.replaceChildren(...options.map(({ row, record }) => {
            const label = document.createElement('label');
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.value = row;
            checkbox.checked = checkedForTransfer.has(row);
            const description = document.createElement('span');
            const name = document.createElement('strong');
            name.textContent = record[3] || record[1];
            const meta = document.createElement('small');
            meta.textContent = [record[2], record[1], record[5] || record[0]].filter(Boolean).join(' · ');
            description.append(name, meta);
            label.append(checkbox, description);
            return label;
        }));
        if (!options.length) transferRows.textContent = '沒有符合條件的案件。';
        updateTransferSelection();
    }

    panel.querySelector('#case-year-open').addEventListener('click', () => {
        transferSource = String(curY);
        checkedForTransfer.clear();
        transferSearch.value = document.getElementById('fK').value.trim();
        transferError.hidden = true;
        const years = studioYearOptions().filter(year => year !== transferSource);
        transferTarget.replaceChildren(...years.map(year => new Option(year + ' 年', year)));
        transferTarget.value = String(Number(transferSource) + 1);
        transfer.querySelector('#case-year-source').textContent = transferSource + ' 年' +
            (currentMonthFilter === 'all' ? '・全部月份' : '・' + Number(currentMonthFilter) + ' 月');
        const count = Number(localStorage.getItem('rowCount_' + curY)) || 65;
        transferCases = [];
        for (let row = 0; row < count; row++) {
            const raw = localStorage.getItem(`d_${transferSource}_${row}`);
            const record = JSON.parse(raw) || {};
            if (!record[3] || !caseMatchesFilters(record, activeVipFilter, [])) continue;
            if (currentMonthFilter !== 'all' && !record[0]?.endsWith('-' + currentMonthFilter)) continue;
            transferCases.push({ row, raw, record });
        }
        renderTransferRows();
        transfer.showModal();
    });
    transferRows.addEventListener('change', event => {
        const input = event.target;
        if (input.type !== 'checkbox') return;
        if (input.checked) checkedForTransfer.add(Number(input.value));
        else checkedForTransfer.delete(Number(input.value));
        updateTransferSelection();
    });
    transferSearch.addEventListener('input', renderTransferRows);
    transfer.querySelector('#case-year-cancel').addEventListener('click', () => transfer.close());
    panel.parentElement.addEventListener('studio:pagechange', () => {
        if (panel.hidden && transfer.open) transfer.close();
    });
    transferForm.addEventListener('submit', event => {
        event.preventDefault();
        const target = transferTarget.value;
        const cases = transferCases.filter(entry => checkedForTransfer.has(entry.row));
        if (!transfer.open || transferSource !== String(curY) || !cases.length) return;
        try {
            const prepared = cases.map(({ row, raw, record }) => {
                const existing = deliveryInputValue(record[5], transferSource);
                const date = existing ? deliveryInputValue(target + existing.slice(4), target) : '';
                if (record[5] && !date) throw new Error('有案件的交件日無法套用到 ' + target + ' 年，請先在案件側欄確認日期。');
                return { row, raw, record: { ...record,
                    0: date ? date.slice(0, 7) : String(record[0] || '').replace(/^\d{4}(?=-\d{2}$)/, target),
                    5: date ? date.slice(5).split('-').map(Number).join('/') : '' } };
            });
            moveStudioCases(prepared, transferSource, target);
            transfer.close();
            changeYear(target);
            qtToast('已將 ' + prepared.length + ' 筆案件移到 ' + target + ' 年');
        } catch (error) {
            transferError.textContent = error.message;
            transferError.hidden = false;
        }
    });
})();
