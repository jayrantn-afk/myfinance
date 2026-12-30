(() => {
    const panel = document.querySelector('[data-studio-panel="overview"]');
    const number = new Intl.NumberFormat('zh-TW');
    const monthSelect = panel.querySelector('#overview-month');
    const archiveStatus = panel.querySelector('#overview-archive-status');
    const retry = panel.querySelector('#overview-retry');
    const more = panel.querySelector('#overview-more');
    const chart = panel.querySelector('#overview-chart');
    const archiveDrawer = panel.querySelector('#overview-archive-drawer');
    renderYearList();
    const list = panel.querySelector('#overview-projects');
    const limit = 6;
    const emptyLabels = { upcoming: '目前沒有待交件的排程', overdue: '目前沒有逾期案件', urgent: '目前沒有急件' };
    const text = value => String(value ?? '').trim();
    let archive = [];
    let archiveState = 'idle';
    let year = '';
    let month = new Date().getMonth() + 1;
    let chartMode = 'year';
    let listMode = 'upcoming';
    let visibleCount = limit;
    let projects = [];
    let lists = {};
    let midnightRefresh;

    function dateKey(value, baseYear) {
        const match = text(value).match(/^(?:(\d{4})[./-])?(\d{1,2})[./-](\d{1,2})$/);
        if (!match) return '';
        const y = Number(match[1] || baseYear);
        const m = Number(match[2]);
        const d = Number(match[3]);
        const date = new Date(y, m - 1, d);
        if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return '';
        return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    }

    function identity(client, name, id) {
        if (!client || !name) return '';
        return JSON.stringify([client, name, id.toLowerCase()]);
    }

    function indexArchive() {
        const byDocument = new Map();
        const byIdentity = new Map();
        for (const record of archive) {
            byDocument.set(record.docId, record);
            const key = identity(text(record.client), text(record.name), text(record.id));
            if (key && !byIdentity.has(key)) byIdentity.set(key, record);
        }
        return { byDocument, byIdentity };
    }

    const archiveDone = record => /已交件|已完成|已結案/.test(text(record?.status));

    function caseProject(record, row, caseYear, { byDocument, byIdentity }) {
        const id = text(record[1]);
        const client = text(record[2]);
        const name = text(record[3]);
        if (!id && !name) return null;
        let prior = byDocument.get(text(record[23]));
        if (!prior) {
            const candidate = byIdentity.get(identity(client, name, id));
            const date = candidate && (dateKey(candidate.end) || dateKey(candidate.start));
            if (candidate && (!date || date.startsWith(caseYear + '-'))) prior = candidate;
        }
        const delivery = dateKey(record[5], caseYear) || dateKey(prior?.end);
        return {
            row, id, client, name: name || id, record, caseYear, delivery, archiveId: prior?.docId,
            date: delivery || dateKey(prior?.start),
            done: record[24] ? record[24] === '完' : archiveDone(prior),
            active: prior ? /製作中|審/.test(text(prior.status)) || record[24] === '製' : true,
            urgent: prior?.tag === 'Urgent' || /急件/.test(name + ' ' + text(record[20]))
        };
    }

    function archiveProject(record) {
        const delivery = dateKey(record.end);
        return {
            id: text(record.id), client: text(record.client), name: text(record.name) || text(record.id) || '未命名案件',
            status: text(record.status),
            date: delivery || dateKey(record.start), delivery, done: archiveDone(record),
            active: /製作中|審/.test(text(record.status)), urgent: record.tag === 'Urgent'
        };
    }

    function collectProjects(archiveIndex, currentYear) {
        const matched = new Set();
        const result = [];
        const rowCount = Number(localStorage.getItem('rowCount_' + year)) || 65;
        for (let row = 0; row < rowCount; row++) {
            const project = caseProject(getRowData(row), row, year, archiveIndex);
            if (!project) continue;
            if (project.archiveId) matched.add(project.archiveId);
            result.push(project);
        }
        for (const record of archive) {
            if (matched.has(record.docId)) continue;
            const project = archiveProject(record);
            if (project.date ? project.date.startsWith(year + '-') : year === currentYear) result.push(project);
        }
        return result;
    }

    function localDateKey(date) {
        return dateKey(`${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`);
    }

    function renderDeliveryReminders(today, todayKey, archiveIndex) {
        const lastDay = localDateKey(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 5));
        const cases = projects.filter(project => project.caseYear);
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);
            const match = key?.match(/^d_([12]\d{3})_(\d+)$/);
            if (!match || match[1] === year) continue;
            const [, caseYear, rowKey] = match;
            const row = Number(rowKey);
            let record;
            try { record = readBillingCase(caseYear, row); }
            catch { continue; }
            const project = caseProject(record, row, caseYear, archiveIndex);
            if (project) cases.push(project);
        }
        const matched = new Set(cases.map(project => project.archiveId));
        for (const record of archive) {
            if (!matched.has(record.docId)) cases.push(archiveProject(record));
        }
        // ISO date-only values are UTC here so daylight-saving changes do not affect the calendar-day difference.
        const now = Date.parse(todayKey);
        const scheduled = cases.filter(project => !project.done && project.delivery && project.delivery <= lastDay)
            .sort((first, second) => first.delivery.localeCompare(second.delivery) || first.name.localeCompare(second.name, 'zh-TW'));
        renderDeliveryList('delivery', scheduled.filter(project => project.delivery >= todayKey), todayKey, now, '未來 5 天內沒有待交件的案件。');
        renderDeliveryList('overdue', scheduled.filter(project => project.delivery < todayKey), todayKey, now, '目前沒有逾期未交件的案件。');
    }

    function renderDeliveryList(key, entries, todayKey, today, emptyLabel) {
        const container = panel.querySelector(`#${key}-list`);
        const hint = panel.querySelector(`#${key}-scroll`);
        const count = panel.querySelector(`#${key}-count`);
        const canScroll = entries.length > 3;
        const scrollTop = container.scrollTop;
        const fragment = document.createDocumentFragment();
        const currentYear = todayKey.slice(0, 4);
        for (const project of entries) {
            const daysLeft = (Date.parse(project.delivery) - today) / 86400000;
            fragment.append(projectItem(project, { daysLeft, showYear: !project.delivery.startsWith(currentYear) }));
        }
        if (!entries.length) fragment.append(emptyItem(emptyLabel));
        container.replaceChildren(fragment);
        container.scrollTop = scrollTop;
        if (canScroll) container.tabIndex = 0;
        else container.removeAttribute('tabindex');
        hint.hidden = !canScroll;
        const label = (key === 'delivery' ? '5 天內 · ' : '') + number.format(entries.length) + ' 件';
        if (count.textContent !== label) count.textContent = label;
    }

    function renderOverviewChart() {
        const daily = chartMode === 'month';
        const bins = new Array(daily ? new Date(Number(year), month, 0).getDate() : 12).fill(0);
        for (const project of projects) {
            if (!project.date.startsWith(year + '-')) continue;
            const projectMonth = Number(project.date.slice(5, 7));
            if (daily && projectMonth !== month) continue;
            const index = daily ? Number(project.date.slice(8, 10)) : projectMonth;
            bins[index - 1]++;
        }
        const max = Math.max(1, ...bins);
        chart.classList.toggle('overview-chart-daily', daily);
        chart.replaceChildren(...bins.map((count, index) => {
            const column = document.createElement('div');
            const label = (index + 1) + (daily ? '日' : '月');
            column.className = 'overview-chart-column';
            column.title = label + ' · ' + count + ' 件';
            column.innerHTML = '<span class="overview-chart-count"></span><span class="overview-chart-bar" aria-hidden="true"></span><span class="overview-chart-label"></span>';
            column.firstElementChild.textContent = count;
            column.lastElementChild.textContent = label;
            column.style.setProperty('--overview-fill', (count / max * 100) + '%');
            return column;
        }));
        monthSelect.parentElement.hidden = !daily;
        for (const button of panel.querySelectorAll('[data-overview-chart]')) {
            button.setAttribute('aria-pressed', String(button.dataset.overviewChart === chartMode));
        }
    }

    function projectItem(project, reminder) {
        const item = document.createElement('li');
        const hasCase = project.row !== undefined;
        const entry = document.createElement(hasCase || reminder ? 'button' : 'div');
        entry.className = 'overview-project';
        if (hasCase || reminder) entry.type = 'button';
        if (hasCase) {
            entry.dataset.overviewRow = project.row;
            if (reminder) entry.dataset.deliveryYear = project.caseYear;
        } else if (reminder) {
            entry.addEventListener('click', () => openArchiveDrawer(project));
        }
        entry.innerHTML = '<span class="overview-project-details"><strong></strong><small></small></span><time class="overview-project-date"></time>';
        entry.querySelector('strong').textContent = project.name;
        entry.querySelector('small').textContent = [project.client, project.id, hasCase ? '' : '舊管理表'].filter(Boolean).join(' · ');
        const date = reminder ? project.delivery : project.date;
        const dateLabel = entry.lastElementChild;
        if (date) {
            dateLabel.dateTime = date;
            dateLabel.title = date.replaceAll('-', '/');
        }
        dateLabel.textContent = date ? (reminder?.showYear ? date : date.slice(5)).replaceAll('-', '/') : '未排日期';
        if (reminder) {
            const { daysLeft } = reminder;
            const badge = document.createElement('span');
            badge.className = 'overview-delivery-badge';
            badge.dataset.daysLeft = daysLeft;
            if (daysLeft < 0) badge.textContent = `逾期 ${number.format(-daysLeft)} 天`;
            else if (daysLeft === 0) badge.textContent = '今天交件';
            else if (daysLeft === 1) badge.textContent = '明天交件';
            else badge.textContent = `剩 ${daysLeft} 天`;
            entry.append(badge);
        }
        item.append(entry);
        return item;
    }

    function emptyItem(label) {
        const item = document.createElement('li');
        item.className = 'overview-empty';
        item.textContent = label;
        return item;
    }

    function openArchiveDrawer(project) {
        archiveDrawer.querySelector('#overview-archive-context').textContent = [project.client, project.id, '舊管理表'].filter(Boolean).join(' · ');
        archiveDrawer.querySelector('#overview-archive-title').textContent = project.name;
        archiveDrawer.querySelector('#overview-archive-end').textContent = project.delivery.replaceAll('-', '/');
        archiveDrawer.querySelector('#overview-archive-production').textContent = project.status || '未標記';
        archiveDrawer.showModal();
    }

    function renderOverviewList() {
        const entries = lists[listMode];
        list.replaceChildren(...entries.slice(0, visibleCount).map(project => projectItem(project)));
        if (!entries.length) list.append(emptyItem(emptyLabels[listMode]));
        for (const button of panel.querySelectorAll('[data-overview-list]')) {
            button.setAttribute('aria-pressed', String(button.dataset.overviewList === listMode));
        }
        more.hidden = entries.length <= limit;
        more.textContent = entries.length > visibleCount ? '顯示更多（共 ' + entries.length + ' 件）' : '收合清單';
    }

    function render() {
        const previousYear = year;
        year = String(curY);
        const today = new Date();
        const currentMonth = today.getMonth() + 1;
        const todayKey = localDateKey(today);
        const currentYear = String(today.getFullYear());
        const sameYear = year === currentYear;
        if (year !== previousYear) month = sameYear ? currentMonth : 1;
        monthSelect.value = month;
        const archiveIndex = indexArchive();
        projects = collectProjects(archiveIndex, currentYear);
        renderDeliveryReminders(today, todayKey, archiveIndex);
        const outstanding = projects.filter(project => !project.done).sort((first, second) => (first.date || '9999').localeCompare(second.date || '9999'));
        lists = {
            upcoming: outstanding.filter(project => project.date && project.date >= todayKey),
            overdue: outstanding.filter(project => project.delivery && project.delivery < todayKey).reverse(),
            urgent: outstanding.filter(project => project.urgent)
        };
        const scheduledPeriod = sameYear ? todayKey.slice(0, 7) : year + '-';
        panel.querySelector('#overview-period').textContent = sameYear ? year + ' 年 ' + currentMonth + ' 月' : year + ' 年度';
        panel.querySelector('#overview-scheduled-label').textContent = sameYear ? '本月排程' : '年度排程';
        panel.querySelector('#overview-scheduled').textContent = number.format(projects.filter(project => project.date.startsWith(scheduledPeriod)).length);
        panel.querySelector('#overview-active').textContent = number.format(outstanding.filter(project => project.active).length);
        panel.querySelector('#overview-overdue').textContent = number.format(lists.overdue.length);
        panel.querySelector('#overview-urgent').textContent = number.format(lists.urgent.length);
        archiveStatus.hidden = archiveState !== 'loading' && archiveState !== 'error';
        archiveStatus.textContent = archiveState === 'error' ? '暫時讀不到舊管理表，目前顯示營收表案件。' : '正在讀取舊管理表案件…';
        retry.hidden = archiveState !== 'error';
        renderOverviewChart();
        renderOverviewList();
        renderReceivables();
        clearTimeout(midnightRefresh);
        const midnight = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        midnightRefresh = setTimeout(() => { if (!panel.hidden) render(); }, midnight - Date.now());
    }

    function loadArchive() {
        if (!window.readStudioProjectArchive) return;
        archiveState = 'loading';
        render();
        window.readStudioProjectArchive().then(records => {
            archive = records;
            archiveState = 'ready';
        }, () => {
            archiveState = 'error';
        }).then(() => {
            if (!panel.hidden) render();
        });
    }

    async function openCase(row, deliveryYear) {
        const selectedYear = deliveryYear || year;
        if (selectedYear !== String(curY)) changeYear(selectedYear);
        if (!await switchSlide(0) || String(curY) !== selectedYear) return;
        if (deliveryYear) {
            window.openStudioCaseDrawer(Number(row));
            return;
        }
        if (activeVipFilter) toggleVipFilter(activeVipFilter);
        document.getElementById('fK').value = '';
        setMonthFilter('all', document.querySelector('[data-studio-panel="cases"] .month-btn'));
        filterTable(0, true);
        if (window.useCompactStudioCases?.()) {
            window.openStudioCaseDrawer(row);
            return;
        }
        const target = document.getElementById('r' + row);
        const input = document.getElementById('r' + row + 'c3');
        if (!target || !input) return;
        target.classList.add('case-pinned', 'row-flash');
        target.scrollIntoView({ block: 'center', inline: 'nearest' });
        input.focus({ preventScroll: true });
        setTimeout(() => target.classList.remove('row-flash'), 1600);
    }

    const receivables = panel.querySelector('#studio-receivables');
    const receivableList = panel.querySelector('#receivables-list');
    const receivableSearch = panel.querySelector('#receivables-search');
    const receivableMore = panel.querySelector('#receivables-more');
    const paymentDialog = panel.querySelector('#receivables-receipt');
    const paymentForm = paymentDialog.querySelector('form');
    const receiptAmount = paymentDialog.querySelector('#receipt-amount');
    const receiptError = paymentDialog.querySelector('#receipt-error');
    const money = value => 'NT$ ' + number.format(value);
    const receivableLimit = 5;
    const receivableEmpty = {
        unbilled: '目前沒有已交件且尚未請款的案件。',
        billed: '目前沒有已請款但仍有餘額的案件。'
    };
    let receivableGroups = { unbilled: [], billed: [] };
    let receivableTab = 'unbilled';
    let receivableVisible = receivableLimit;
    let paymentTarget = null;
    let receivableContractCases = new Map();

    function renderReceivables() {
        receivableGroups = { unbilled: [], billed: [] };
        receivableContractCases = new Map();
        const groupedContracts = new Map();
        for (const project of projects) {
            if (!text(project.record?.[3])) continue;
            const record = project.record;
            const sentOn = record.receivable?.billedAt;
            const contract = text(record[25]);
            if (!sentOn && !project.done && !contract) continue;
            if (contract) {
                if (!receivableContractCases.has(contract)) receivableContractCases.set(contract, []);
                receivableContractCases.get(contract).push({ year, row: project.row, record });
            }
            const amounts = billingAmounts(record);
            if (amounts.due <= 0 || (contract && !sentOn && contractBillingReason(record, amounts.due))) continue;
            const entry = { ...project, ...amounts, sentOn, contract };
            if (sentOn) {
                receivableGroups.billed.push(entry);
            } else if (!contract) {
                receivableGroups.unbilled.push(entry);
            } else {
                let group = groupedContracts.get(contract);
                if (!group) {
                    group = { name: contract, row: project.row, date: project.date, due: 0, members: [] };
                    groupedContracts.set(contract, group);
                    receivableGroups.unbilled.push(group);
                }
                group.members.push(entry);
                group.due = roundBillingAmount(group.due + amounts.due);
                if (project.date > group.date) group.date = project.date;
            }
        }
        for (const [tab, entries] of Object.entries(receivableGroups)) {
            entries.sort((first, second) => (second.sentOn || second.date).localeCompare(first.sentOn || first.date) || first.row - second.row);
            receivables.querySelector('#receivables-' + tab + '-count').textContent = number.format(entries.length) + ' 筆';
            receivables.querySelector('#receivables-' + tab + '-total').textContent = money(roundBillingAmount(entries.reduce((sum, entry) => sum + entry.due, 0)));
        }
        renderReceivableList();
    }

    function renderReceivableList() {
        const term = receivableSearch.value.trim().toLowerCase();
        const matches = entry => [entry.name, entry.client, entry.id, entry.contract].some(value => text(value).toLowerCase().includes(term));
        const entries = receivableGroups[receivableTab].filter(entry => !term || matches(entry) || entry.members?.some(matches));
        const action = receivableTab === 'unbilled' ? '帶入請款' : '登記收款';
        receivableList.replaceChildren(...entries.slice(0, receivableVisible).map(entry => {
            const item = document.createElement('li');
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'receivable-row';
            const isGroup = Boolean(entry.members);
            if (isGroup) button.dataset.receivableContract = entry.name;
            else button.dataset.receivableRow = entry.row;
            button.innerHTML = '<span class="overview-project-details"><strong></strong><small></small></span><strong class="receivable-amount"></strong><span class="receivable-action"></span>';
            button.querySelector('.overview-project-details strong').textContent = entry.name;
            const clientNames = isGroup ? [...new Set(entry.members.map(member => member.client).filter(Boolean))] : [];
            button.querySelector('small').textContent = isGroup
                ? ['合約', entry.members.length + ' 筆案件', ...clientNames].join(' · ')
                : [entry.client, entry.id, entry.contract, entry.sentOn ? entry.sentOn + ' 請款' : entry.date].filter(Boolean).join(' · ');
            button.querySelector('.receivable-amount').textContent = money(entry.due);
            button.lastElementChild.textContent = (isGroup ? '整批請款' : action) + ' →';
            item.append(button);
            return item;
        }));
        if (!entries.length) {
            const empty = document.createElement('li');
            empty.className = 'overview-empty';
            empty.textContent = term ? '沒有符合搜尋的案件。' : receivableEmpty[receivableTab];
            receivableList.append(empty);
        }
        receivableMore.hidden = entries.length <= receivableVisible;
        receivableMore.textContent = '顯示更多（共 ' + entries.length + ' 筆）';
        for (const tab of receivables.querySelectorAll('[data-receivable-tab]')) {
            tab.setAttribute('aria-pressed', String(tab.dataset.receivableTab === receivableTab));
        }
    }

    async function openReceivable(entry) {
        const record = readBillingCase(year, entry.row);
        const amounts = billingAmounts(record);
        if (billingCaseSignature(record) !== billingCaseSignature(entry.record) ||
            amounts.due <= 0 || Boolean(record.receivable?.billedAt) !== (receivableTab === 'billed')) {
            clearRowCache();
            render();
            qtToast('案件狀態已更新，請重新選取。');
            return;
        }
        if (receivableTab === 'unbilled') {
            const opened = await openBillingCases({
                label: entry.id || entry.name, client: entry.client,
                rows: [{ year, row: entry.row, signature: billingCaseSignature(record) }],
                balanceOnly: true, fromReceivables: true
            });
            if (opened) document.getElementById('inv-mark-billed').focus();
            return;
        }
        paymentTarget = { year, row: entry.row, signature: billingCaseSignature(record), due: amounts.due, paid: amounts.paid };
        paymentDialog.querySelector('#receipt-case').textContent = [entry.name, entry.client, entry.id].filter(Boolean).join(' · ');
        paymentDialog.querySelector('#receipt-previous').textContent = money(amounts.paid);
        paymentDialog.querySelector('#receipt-due').textContent = money(amounts.due);
        receiptAmount.max = amounts.due;
        receiptAmount.value = amounts.due;
        receiptError.hidden = true;
        paymentDialog.showModal();
        receiptAmount.focus();
        receiptAmount.select();
    }

    async function openGroupedReceivable(group) {
        const cases = receivableContractCases.get(group.name) || [];
        const changed = group.members.some(entry => {
            const record = readBillingCase(entry.caseYear, entry.row);
            const amounts = billingAmounts(record);
            return billingCaseSignature(record) !== billingCaseSignature(entry.record) ||
                contractBillingReason(record, amounts.due) || amounts.due !== entry.due;
        });
        if (!cases.length || changed) {
            clearRowCache();
            render();
            qtToast('合約案件已更新，請重新選取。');
            return;
        }
        if (await openContractBilling(group.name, cases, { fromReceivables: true })) document.getElementById('inv-mark-billed').focus();
    }

    function registerReceipt(event) {
        event.preventDefault();
        if (!paymentTarget || !paymentDialog.open) return;
        const { year: paymentYear, row, signature, due, paid } = paymentTarget;
        const amount = receiptAmount.valueAsNumber;
        const showError = message => {
            receiptError.textContent = message;
            receiptError.hidden = false;
        };
        try {
            const record = readBillingCase(paymentYear, row);
            const amounts = billingAmounts(record);
            if (String(curY) !== paymentYear || billingCaseSignature(record) !== signature ||
                !record.receivable?.billedAt || amounts.due !== due || amounts.paid !== paid) {
                clearRowCache();
                render();
                showError('案件金額或狀態已更新，請關閉後重新選取。');
                return;
            }
            if (!Number.isFinite(amount) || amount <= 0 || amount > amounts.due) {
                showError('請輸入大於零、且不超過待收餘額的金額。');
                return;
            }
            saveBillingCase(paymentYear, row, caseWithReceipt(record, amount));
        } catch {
            showError('收款未儲存，請確認瀏覽器儲存空間後再試。');
            return;
        }
        paymentTarget = null;
        paymentDialog.close();
        initTable();
        render();
        (receivables.querySelector('[data-receivable-row="' + row + '"]') ||
            receivables.querySelector('[data-receivable-tab][aria-pressed="true"]')).focus({ preventScroll: true });
        qtToast(`已登記收款 ${money(amount)}`);
    }

    receivables.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const { receivableTab: tab, receivableRow: row, receivableContract: contract } = button.dataset;
        if (tab) {
            receivableTab = tab;
            receivableVisible = receivableLimit;
            renderReceivableList();
        }
        if (row !== undefined) {
            const entry = receivableGroups[receivableTab].find(item => !item.members && String(item.row) === row);
            if (entry) openReceivable(entry).catch(() => qtToast('讀取案件失敗，請稍後再試。'));
        }
        if (contract !== undefined) {
            const entry = receivableGroups.unbilled.find(item => item.members && item.name === contract);
            if (entry) openGroupedReceivable(entry).catch(() => qtToast('讀取合約案件失敗，請稍後再試。'));
        }
    });
    receivableSearch.addEventListener('input', () => {
        receivableVisible = receivableLimit;
        renderReceivableList();
    });
    receivableMore.addEventListener('click', () => {
        receivableVisible += receivableLimit;
        renderReceivableList();
    });
    paymentForm.addEventListener('submit', registerReceipt);
    for (const id of ['receipt-close', 'receipt-cancel']) {
        paymentDialog.querySelector('#' + id).addEventListener('click', () => paymentDialog.close());
    }
    paymentDialog.addEventListener('close', () => { if (!paymentDialog.open) paymentTarget = null; });
    panel.parentElement.addEventListener('studio:pagechange', () => {
        if (panel.hidden) {
            clearTimeout(midnightRefresh);
            if (paymentDialog.open) paymentDialog.close();
            if (archiveDrawer.open) archiveDrawer.close();
        }
    });
    window.focusStudioReceivables = tab => {
        receivableTab = tab;
        receivableVisible = receivableLimit;
        renderReceivableList();
        receivables.scrollIntoView({ block: 'start' });
        receivables.querySelector('[data-receivable-tab][aria-pressed="true"]').focus({ preventScroll: true });
    };

    for (let index = 1; index <= 12; index++) monthSelect.add(new Option(index + ' 月', index));
    monthSelect.addEventListener('change', () => {
        month = Number(monthSelect.value);
        renderOverviewChart();
    });
    panel.addEventListener('click', event => {
        const button = event.target.closest('button');
        if (!button) return;
        const { overviewRoute, overviewChart, overviewList, overviewRow, deliveryYear } = button.dataset;
        if (overviewRoute) switchSlide(Number(overviewRoute));
        if (overviewChart) {
            chartMode = overviewChart;
            renderOverviewChart();
        }
        if (overviewList) {
            listMode = overviewList;
            visibleCount = limit;
            renderOverviewList();
        }
        if (overviewRow !== undefined) openCase(overviewRow, deliveryYear).catch(() => qtToast('無法開啟案件明細，請稍後再試。'));
    });
    retry.addEventListener('click', loadArchive);
    more.addEventListener('click', () => {
        visibleCount = lists[listMode].length > visibleCount ? visibleCount + limit : limit;
        renderOverviewList();
    });
    window.renderStudioOverview = () => {
        if (archiveState === 'idle' && window.readStudioProjectArchive) loadArchive();
        else render();
    };
})();
