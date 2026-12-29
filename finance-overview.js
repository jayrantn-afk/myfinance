(() => {
    const panel = document.querySelector('[data-studio-panel="overview"]');
    const number = new Intl.NumberFormat('zh-TW');
    const monthSelect = panel.querySelector('#overview-month');
    const archiveStatus = panel.querySelector('#overview-archive-status');
    const retry = panel.querySelector('#overview-retry');
    const more = panel.querySelector('#overview-more');
    const chart = panel.querySelector('#overview-chart');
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

    function collectProjects() {
        const byDocument = new Map();
        const byIdentity = new Map();
        for (const record of archive) {
            byDocument.set(record.docId, record);
            const key = identity(text(record.client), text(record.name), text(record.id));
            if (key && !byIdentity.has(key)) byIdentity.set(key, record);
        }
        const matched = new Set();
        const result = [];
        const rowCount = Number(localStorage.getItem('rowCount_' + year)) || 65;
        for (let row = 0; row < rowCount; row++) {
            const record = getRowData(row);
            const id = text(record[1]);
            const client = text(record[2]);
            const name = text(record[3]);
            if (!id && !name) continue;
            let prior = byDocument.get(text(record[23]));
            if (!prior) {
                const candidate = byIdentity.get(identity(client, name, id));
                const date = candidate && (dateKey(candidate.end) || dateKey(candidate.start));
                if (candidate && (!date || date.startsWith(year + '-'))) prior = candidate;
            }
            if (prior) matched.add(prior.docId);
            result.push({
                row, id, client, name: name || id, record,
                date: dateKey(record[5], year) || dateKey(prior?.end) || dateKey(prior?.start),
                done: record[24] ? record[24] === '完' : /已完成|已結案/.test(text(prior?.status)),
                active: prior ? /製作中|審/.test(text(prior.status)) || record[24] === '製' : true,
                urgent: prior?.tag === 'Urgent' || /急件/.test(name + ' ' + text(record[20]))
            });
        }
        for (const record of archive) {
            if (matched.has(record.docId)) continue;
            const date = dateKey(record.end) || dateKey(record.start);
            if (date ? !date.startsWith(year + '-') : year !== String(new Date().getFullYear())) continue;
            result.push({
                id: text(record.id), client: text(record.client), name: text(record.name) || text(record.id) || '未命名案件',
                date, done: /已完成|已結案/.test(text(record.status)),
                active: /製作中|審/.test(text(record.status)),
                urgent: record.tag === 'Urgent'
            });
        }
        return result;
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

    function renderOverviewList() {
        const entries = lists[listMode];
        list.replaceChildren(...entries.slice(0, visibleCount).map(project => {
            const item = document.createElement('li');
            const hasCase = project.row !== undefined;
            const entry = document.createElement(hasCase ? 'button' : 'div');
            entry.className = 'overview-project';
            if (hasCase) {
                entry.type = 'button';
                entry.dataset.overviewRow = project.row;
            }
            entry.innerHTML = '<span class="overview-project-details"><strong></strong><small></small></span><span class="overview-project-date"></span>';
            entry.querySelector('strong').textContent = project.name;
            entry.querySelector('small').textContent = [project.client, project.id, hasCase ? '' : '舊管理表'].filter(Boolean).join(' · ');
            entry.lastElementChild.textContent = project.date ? project.date.slice(5).replace('-', '/') : '未排日期';
            item.append(entry);
            return item;
        }));
        if (!entries.length) {
            const empty = document.createElement('li');
            empty.className = 'overview-empty';
            empty.textContent = emptyLabels[listMode];
            list.append(empty);
        }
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
        const todayKey = dateKey(`${today.getFullYear()}-${currentMonth}-${today.getDate()}`);
        const sameYear = year === String(today.getFullYear());
        if (year !== previousYear) month = sameYear ? currentMonth : 1;
        monthSelect.value = month;
        projects = collectProjects();
        const outstanding = projects.filter(project => !project.done).sort((first, second) => (first.date || '9999').localeCompare(second.date || '9999'));
        lists = {
            upcoming: outstanding.filter(project => project.date && project.date >= todayKey),
            overdue: outstanding.filter(project => project.date && project.date < todayKey).reverse(),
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

    async function openCase(row) {
        const selectedYear = year;
        if (!await switchSlide(0) || String(curY) !== selectedYear) return;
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

    function renderReceivables() {
        receivableGroups = { unbilled: [], billed: [] };
        const groupedContracts = new Map();
        for (const project of projects) {
            if (!text(project.record?.[3])) continue;
            const sentOn = project.record.receivable?.billedAt;
            if (!sentOn && !project.done) continue;
            const amounts = billingAmounts(project.record);
            if (amounts.due <= 0) continue;
            const contract = text(project.record[25]);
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
        const cases = group.members.map(entry => ({ year, row: entry.row, entry, record: readBillingCase(year, entry.row) }));
        if (cases.some(({ entry, record }) => billingCaseSignature(record) !== billingCaseSignature(entry.record) ||
            record[24] !== entry.record[24] ||
            record.receivable?.billedAt || billingAmounts(record).due <= 0)) {
            clearRowCache();
            render();
            qtToast('合約案件已更新，請重新選取。');
            return;
        }
        if (await openContractBilling(group.name, cases, true)) document.getElementById('inv-mark-billed').focus();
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
        if (panel.hidden && paymentDialog.open) paymentDialog.close();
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
        const { overviewRoute, overviewChart, overviewList, overviewRow } = button.dataset;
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
        if (overviewRow !== undefined) openCase(overviewRow);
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
