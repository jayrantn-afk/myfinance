(() => {
    const panel = document.querySelector('[data-studio-panel="overview"]');
    const number = new Intl.NumberFormat('zh-TW');
    const monthSelect = panel.querySelector('#overview-month');
    const archiveStatus = panel.querySelector('#overview-archive-status');
    const retry = panel.querySelector('#overview-retry');
    const more = panel.querySelector('#overview-more');
    const chart = panel.querySelector('#overview-chart');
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
                row, id, client, name: name || id,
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
        const target = document.getElementById('r' + row);
        const input = document.getElementById('r' + row + 'c3');
        if (!target || !input) return;
        target.classList.add('case-pinned', 'row-flash');
        target.scrollIntoView({ block: 'center', inline: 'nearest' });
        input.focus({ preventScroll: true });
        setTimeout(() => target.classList.remove('row-flash'), 1600);
    }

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
