function uiAlert(msg, title = "提示") {
    return new Promise(resolve => {
        const m = document.getElementById('ui-modal');
        document.getElementById('ui-modal-title').innerText = title;
        document.getElementById('ui-modal-text').innerText = msg;
        document.getElementById('ui-modal-text').style.display = 'block';
        document.getElementById('ui-modal-input').style.display = 'none';
        document.getElementById('ui-modal-cancel').style.display = 'none';
        const btnConfirm = document.getElementById('ui-modal-confirm');
        btnConfirm.onclick = () => { m.classList.remove('active'); resolve(); };
        m.classList.add('active');
    });
}

function uiConfirm(msg, title = "請確認") {
    return new Promise(resolve => {
        const m = document.getElementById('ui-modal');
        document.getElementById('ui-modal-title').innerText = title;
        document.getElementById('ui-modal-text').innerText = msg;
        document.getElementById('ui-modal-text').style.display = 'block';
        document.getElementById('ui-modal-input').style.display = 'none';
        document.getElementById('ui-modal-cancel').style.display = 'block';
        document.getElementById('ui-modal-cancel').onclick = () => { m.classList.remove('active'); resolve(false); };
        document.getElementById('ui-modal-confirm').onclick = () => { m.classList.remove('active'); resolve(true); };
        m.classList.add('active');
    });
}

function uiPrompt(msg, defaultVal = "", title = "請輸入", type = "text") {
    return new Promise(resolve => {
        const m = document.getElementById('ui-modal');
        document.getElementById('ui-modal-title').innerText = title;
        document.getElementById('ui-modal-text').innerText = msg;
        document.getElementById('ui-modal-text').style.display = 'block';
        const input = document.getElementById('ui-modal-input');
        input.type = type; 
        input.style.display = 'block';
        input.value = defaultVal;
        document.getElementById('ui-modal-cancel').style.display = 'block';
        input.onkeypress = (e) => { if(e.key === 'Enter') document.getElementById('ui-modal-confirm').click(); };
        document.getElementById('ui-modal-cancel').onclick = () => { m.classList.remove('active'); resolve(null); };
        document.getElementById('ui-modal-confirm').onclick = () => { m.classList.remove('active'); resolve(input.value); };
        m.classList.add('active');
        setTimeout(() => input.focus(), 100);
    });
}

document.addEventListener('click', function(e) {
    if (!e.target.closest('.db-custom-select-container')) {
        let dbMenu = document.getElementById('dbFilterMenu');
        if(dbMenu) dbMenu.classList.remove('active');
    }
    
    if (!e.target.closest('.vip-dropdown-container')) {
        let vipMenu = document.querySelector('.vip-menu');
        if (vipMenu) {
            vipMenu.classList.remove('active');
            document.getElementById('vipTrigger').setAttribute('aria-expanded', 'false');
        }
    }
    if (!e.target.closest('.status-dropdown-container')) {
        let statusMenu = document.querySelector('.status-menu');
        if(statusMenu) statusMenu.classList.remove('active');
    }
    
    if (!e.target.closest('#authStatusBadge')) {
        let popover = document.getElementById('authStatusPopover');
        if(popover) popover.style.display = 'none';
    }
    
    if (!e.target.closest('#settleFilterContainer')) {
        let fc = document.getElementById('settleFilterContainer');
        if (fc) fc.classList.remove('open');
    }
    if (!e.target.closest('#settleSortContainer')) {
        let sc = document.getElementById('settleSortContainer');
        if (sc) sc.classList.remove('open');
    }
    
    
    if (!e.target.closest('#invVipDropdown') && (!e.target.id || !e.target.id.includes('c2') || !e.target.id.startsWith('inv_r'))) {
        let dd = document.getElementById('invVipDropdown');
        if(dd) dd.style.display = 'none';
    }

    if (!e.target.closest('#mainVipDropdown') && (!e.target.id || !e.target.id.includes('c2') || !e.target.id.startsWith('r'))) {
        let dd = document.getElementById('mainVipDropdown');
        if(dd) dd.style.display = 'none';
    }

    if (!e.target.closest('#contractDropdown') && !e.target.closest('.contract-trigger')) {
        let cdd = document.getElementById('contractDropdown');
        if (cdd) cdd.style.display = 'none';
    }

    if (!e.target.closest('#quote-import-menu') && !e.target.closest('[onclick="toggleQuoteImportMenu(event)"]')) {
        let qim = document.getElementById('quote-import-menu');
        if (qim) qim.style.display = 'none';
    }
});

function toggleVipMenu(e) {
    e.stopPropagation();
    let menu = document.querySelector('.vip-menu');
    let statusMenu = document.querySelector('.status-menu');
    if (statusMenu) statusMenu.classList.remove('active');
    e.currentTarget.setAttribute('aria-expanded', String(menu.classList.toggle('active')));
}
function toggleStatusMenu(e) {
    e.stopPropagation();
    let menu = document.querySelector('.status-menu');
    let vipMenu = document.querySelector('.vip-menu');
    if (vipMenu) {
        vipMenu.classList.remove('active');
        document.getElementById('vipTrigger').setAttribute('aria-expanded', 'false');
    }
    menu.classList.toggle('active');
}
window.toggleVipMenu = toggleVipMenu;
window.toggleStatusMenu = toggleStatusMenu;

function toggleSidebar() {
    let sb = document.getElementById('appSidebar');
    sb.classList.toggle('collapsed');
    localStorage.setItem('vB_SidebarCollapsed', sb.classList.contains('collapsed') ? '1' : '0');
}
window.toggleSidebar = toggleSidebar;

function toggleAuthPopover(e) {
    e.stopPropagation();
    let popover = document.getElementById('authStatusPopover');
    popover.style.display = (popover.style.display === 'flex') ? 'none' : 'flex';
}
window.toggleAuthPopover = toggleAuthPopover;

const contextMenu = document.getElementById('customContextMenu');
let rightClickedElement = null;

document.addEventListener('contextmenu', function(e) {
    let cell = e.target.closest('td, input, select');
    if (cell && !e.target.closest('.header-section')) {
        e.preventDefault(); 
        rightClickedElement = cell;
        let x = e.clientX, y = e.clientY;
        contextMenu.style.display = 'flex'; 
        if (x + contextMenu.offsetWidth > window.innerWidth) x = window.innerWidth - contextMenu.offsetWidth - 10;
        if (y + contextMenu.offsetHeight > window.innerHeight) y = window.innerHeight - contextMenu.offsetHeight - 10;
        contextMenu.style.left = x + 'px';
        contextMenu.style.top = y + 'px';
        setTimeout(() => contextMenu.classList.add('active'), 10);
    } else {
        contextMenu.classList.remove('active');
        setTimeout(() => { if(!contextMenu.classList.contains('active')) contextMenu.style.display = 'none'; }, 150);
    }
});

document.addEventListener('click', function(e) {
    if (e.button !== 2) { 
        contextMenu.classList.remove('active');
        setTimeout(() => { if(!contextMenu.classList.contains('active')) contextMenu.style.display = 'none'; }, 150);
    }
});

async function execMenuAction(action) {
    contextMenu.classList.remove('active');
    setTimeout(() => contextMenu.style.display = 'none', 150);
    if (!rightClickedElement) return;
    let inputEl = rightClickedElement.tagName === 'INPUT' || rightClickedElement.tagName === 'SELECT' ? rightClickedElement : rightClickedElement.querySelector('input, select');
    try {
        if (action === 'copy') {
            let textToCopy = inputEl ? (inputEl.type === 'checkbox' ? inputEl.checked : inputEl.value) : rightClickedElement.innerText;
            if(textToCopy !== undefined && textToCopy !== null) {
                if (navigator.clipboard && window.isSecureContext) {
                    await navigator.clipboard.writeText(textToCopy);
                } else {
                    let textArea = document.createElement("textarea");
                    textArea.value = textToCopy;
                    textArea.style.position = "fixed";
                    document.body.appendChild(textArea);
                    textArea.focus(); textArea.select();
                    document.execCommand('copy');
                    document.body.removeChild(textArea);
                }
            }
        } else if (action === 'paste') {
            if (inputEl && !inputEl.readOnly) {
                let pastedText = await navigator.clipboard.readText();
                if (inputEl.tagName === 'SELECT') {
                    let option = Array.from(inputEl.options).find(o => o.value === pastedText || o.text === pastedText);
                    if (option) inputEl.value = option.value;
                } else if (inputEl.type === 'checkbox') {
                    inputEl.checked = (pastedText.toLowerCase() === 'true');
                } else {
                    inputEl.value = pastedText;
                }
                inputEl.dispatchEvent(new Event('input', { bubbles: true }));
                inputEl.dispatchEvent(new Event('change', { bubbles: true }));
            }
        } else if (action === 'clear') {
            if (inputEl && !inputEl.readOnly) {
                if (inputEl.type === 'checkbox') inputEl.checked = false; else inputEl.value = '';
                inputEl.dispatchEvent(new Event('input', { bubbles: true }));
                inputEl.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
    } catch (err) { console.error('Failed to perform action: ', err); }
    rightClickedElement = null;
}

const isStudioYear = year => /^[12]\d{3}$/.test(String(year));
const urlYear = new URLSearchParams(location.search).get('year');
let curY = isStudioYear(urlYear) ? urlYear : localStorage.getItem('vB_Y') || '2026';
let yArr = (JSON.parse(localStorage.getItem('vB_List')) || ['2026']).map(String).filter(isStudioYear);
let opts = JSON.parse(localStorage.getItem('vB_Opts')) || { 4: [], 6: [] };
let vipClients = JSON.parse(localStorage.getItem('vB_VipClients')) || [];

let invoiceVips = JSON.parse(localStorage.getItem('vB_InvVips')) || {};
let currentInvRow = null;
let invPrefixes = JSON.parse(localStorage.getItem(`vB_InvPrefixes_${curY}`)) || {};

let activeVipFilter = "";
window.curRole = '公司';

window.dCache = {};
function getRowData(i) {
    if (Object.prototype.hasOwnProperty.call(window.dCache, i)) return window.dCache[i];
    let d = JSON.parse(localStorage.getItem(`d_${curY}_${i}`)) || {};
    window.dCache[i] = d;
    return d;
}
let studioSettlementDirty = true;
function setRowData(i, obj) {
    localStorage.setItem(`d_${curY}_${i}`, JSON.stringify(obj));
    studioSettlementDirty = true;
    window.dCache[i] = obj;
}
function clearRowCache() {
    window.dCache = {};
    studioSettlementDirty = true;
}

// V3.58 追加費用：存在每個案子的 d[27]，格式 [{ desc: '第3次修改費', amount: 3000 }, ...]（金額是未稅）
// 案件的「未稅額」欄位（d[9]）維持是案子本身的價格；追加費用另外加上去，一起算稅金、含稅總額、分潤
function addonNum(v) { const n = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function addonList(d) {
    return (d && Array.isArray(d[27])) ? d[27].filter(a => a && (String(a.desc || '').trim() !== '' || addonNum(a.amount) !== 0)) : [];
}
function addonSum(d) { return addonList(d).reduce((sum, a) => sum + addonNum(a.amount), 0); }
function rowNet(d) { return addonNum(d[9]) + addonSum(d); }
// V3.68 細項：一個案件編號底下可以有好幾個項目，存在 d[28]
// 格式 [{ name, amount, assign: '杰'/'魏'/'杰魏'/'', pc, pb, pp }]，pc/pb/pp 是這一項的公司／老闆／夥伴 %
// 有細項時：未稅額＝細項加總（合約有打折就照折扣算），分潤＝每一項各自照自己的 % 算再加總；追加費用照細項整體的比例分
function itemList(d) {
    return (d && Array.isArray(d[28])) ? d[28].filter(it => it && (String(it.name || '').trim() !== '' || addonNum(it.amount) !== 0)) : [];
}
function itemDiscountPercent(d) {
    const name = d && d[25];
    if (!name) return 100;
    try {
        const c = (JSON.parse(localStorage.getItem('vB_Contracts')) || {})[name];
        return c && c.discount != null ? c.discount : 100;
    } catch (e) { return 100; }
}
function itemRawSum(d) { return itemList(d).reduce((t, it) => t + addonNum(it.amount), 0); }
// V3.71 合約折扣改成「平均分攤」：每一支影片（沒細項的案子算一支、有細項的每一項算一支）折一樣多的錢
// 每支要折多少由 recomputeContract() 算好存在 item.disc，這裡只負責扣掉
function itemNets(d) {
    const items = itemList(d);
    if (!items.length) return [];
    const inContract = itemDiscountPercent(d) < 100;
    return items.map(it => ({ ...it, net: addonNum(it.amount) - (inContract ? addonNum(it.disc) : 0) }));
}
function splitAmount(net, pc, pb, pp) {
    const b = Math.round(net * pb / 100), p = Math.round(net * pp / 100);
    let c = Math.round(net * pc / 100);
    if (Math.abs(pc + pb + pp - 100) < 0.01) c = net - b - p;
    return { c, b, p };
}
// 有細項的案子：回傳公司／老闆／夥伴各分多少，以及換算回整筆的 %（顯示用）
function itemSplit(d) {
    const items = itemNets(d);
    if (!items.length) return null;
    let c = 0, b = 0, p = 0, base = 0;
    items.forEach(it => {
        const x = splitAmount(it.net, addonNum(it.pc), addonNum(it.pb), addonNum(it.pp));
        c += x.c; b += x.b; p += x.p; base += it.net;
    });
    const addon = addonSum(d);
    if (addon) {
        const T = base || 1;
        const ab = Math.round(addon * b / T), ap = Math.round(addon * p / T);
        let ac = Math.round(addon * c / T);
        if (c + b + p === base) ac = addon - ab - ap;
        c += ac; b += ab; p += ap;
    }
    const net = base + addon;
    const pct = v => net ? String(+((v / net) * 100).toFixed(1)) : '0';
    return { base, c, b, p, pc: pct(c), pb: pct(b), pp: pct(p) };
}

// 把一個案子拆成「本案（或每個細項）」＋「每筆追加」，各自算稅；稅金加總會跟整筆的稅金對齊（避免四捨五入差 1 元）
function rowParts(d) {
    const inv = d[7] === true || d[7] === 'true';
    const items = itemNets(d);
    const head = items.length
        ? items.map(it => ({ kind: 'item', desc: String(it.name || '').trim() || '項目', pre: it.net }))
        : [{ kind: 'base', pre: addonNum(d[9]) }];
    const parts = head.concat(addonList(d).map(a => ({ kind: 'addon', desc: String(a.desc || '').trim() || '追加費用', pre: addonNum(a.amount) })));
    parts.forEach(p => { p.tax = inv ? Math.round(p.pre * 0.05) : 0; });
    if (inv && parts.length > 1) {
        const wantTax = Math.round(rowNet(d) * 0.05);
        parts[parts.length - 1].tax += wantTax - parts.reduce((t, p) => t + p.tax, 0);
    }
    parts.forEach(p => { p.total = p.pre + p.tax; });
    return parts;
}
function addonShort(n) {
    const a = Math.abs(n);
    if (a >= 10000) return (n / 10000).toFixed(a % 10000 === 0 ? 0 : 1) + '萬';
    if (a >= 1000) return (n / 1000).toFixed(a % 1000 === 0 ? 0 : 1) + 'k';
    return String(Math.round(n));
}

let chartPie = null; let chartBar = null;

function migrateRitaToYiminjia() {
    let vips = JSON.parse(localStorage.getItem('vB_VipClients')) || [];
    if (vips.includes('RITA')) { vips = vips.map(c => c === 'RITA' ? '醫敏家' : c); localStorage.setItem('vB_VipClients', JSON.stringify(vips)); vipClients = vips; }
    for (let i = 0; i < localStorage.length; i++) {
        let key = localStorage.key(i);
        if (key && key.startsWith('d_')) { try { let d = JSON.parse(localStorage.getItem(key)); if (d && d[2] === 'RITA') { d[2] = '醫敏家'; localStorage.setItem(key, JSON.stringify(d)); } } catch(e) {} }
    }
}

function studioYearOptions() {
    const current = new Date().getFullYear();
    return [...new Set([...yArr, curY, String(current), String(current + 1), String(Number(curY) + 1)])].filter(isStudioYear).sort();
}

function rememberStudioYear(year) {
    if (yArr.includes(year)) return;
    const years = [...new Set([...yArr, year])].sort();
    localStorage.setItem('vB_List', JSON.stringify(years));
    yArr = years;
}

function changeYear(value) {
    const y = String(value);
    if (!isStudioYear(y)) return;
    rememberStudioYear(y);
    curY = y;
    localStorage.setItem('vB_Y', y);
    const url = new URL(location.href);
    if (url.searchParams.has('year')) {
        url.searchParams.set('year', y);
        history.replaceState(null, '', url);
    }
    invPrefixes = JSON.parse(localStorage.getItem(`vB_InvPrefixes_${curY}`)) || {};
    clearRowCache();
    window.settleCheckedIdxs.clear();
    if (window.stState) { window.stState.clients.clear(); window.stState.month = 'all'; }
    renderYearList();
    extraItems = JSON.parse(localStorage.getItem(`vB_ExtraItems_${curY}`)) || [];
    applyTheme(y);
    const cases = document.getElementById('tb');
    if (cases) cases.dataset.needsRefresh = '';
    initInvoiceTable();
    if (studioSelected === 3) {
        clearBillSource();
        studioBillingPending = true;
    }
    if (studioStarted) switchSlide(studioSelected, null, false); 
}

function applyTheme(y) { const themes=['','theme-green','theme-blue','theme-red','theme-purple']; document.body.className=themes[parseInt(y)%themes.length]; }
async function addNewYear() {
    const input = (await uiPrompt('請輸入四位數年度', String(Number(curY) + 1)))?.trim();
    if (!input) return;
    if (!isStudioYear(input)) {
        await uiAlert('請輸入有效的四位數年度，例如 2027。');
        return;
    }
    changeYear(input);
}
function renderYearList() {
    const options = studioYearOptions();
    for (const select of document.querySelectorAll('[data-studio-year]')) {
        select.replaceChildren(...options.map(year => new Option(year + ' 年', year)), new Option('新增年度…', 'add'));
        select.value = curY;
    }
}
document.addEventListener('change', event => {
    if (!event.target.matches('[data-studio-year]')) return;
    const value = event.target.value;
    if (value === 'add') {
        event.target.value = curY;
        addNewYear();
    } else if (value !== curY) changeYear(value);
});

const studioRoutes = ['cases', null, 'monthly', 'billing', 'invoices', 'analytics', null, 'quotation', 'contracts', 'overview', 'customers'];
const studioFragments = new Map();
const studioAssets = new Map();
const studioAssetVersion = 'duration-pricing-2';
const studioHomeRoute = studioRoutes.indexOf('overview');
let studioStarted = false;
let studioSelected = studioHomeRoute;
let studioNavigation = 0;

function studioAsset(url, stylesheet = false) {
    if (studioAssets.has(url)) return studioAssets.get(url);
    const pending = new Promise((resolve, reject) => {
        const element = document.createElement(stylesheet ? 'link' : 'script');
        if (stylesheet) {
            element.rel = 'stylesheet';
            element.href = url;
        } else {
            element.src = url;
            element.async = true;
        }
        element.onload = resolve;
        element.onerror = () => {
            element.remove();
            reject(new Error('無法載入工作區資源'));
        };
        document.head.append(element);
    }).catch(error => {
        studioAssets.delete(url);
        throw error;
    });
    studioAssets.set(url, pending);
    return pending;
}

function loadStudioFragment(route) {
    if (studioFragments.has(route)) return studioFragments.get(route);
    const pending = fetch(`finance-${route}.html?v=${studioAssetVersion}`)
        .then(response => {
            if (!response.ok) throw new Error(`工作區載入失敗 (${response.status})`);
            return response.text();
        })
        .then(markup => {
            const doc = new DOMParser().parseFromString(markup, 'text/html');
            const panel = doc.querySelector('.page-content');
            if (!panel || panel.dataset.studioPanel !== route) throw new Error('工作區格式不正確');
            return document.importNode(panel, true);
        })
        .catch(error => {
            studioFragments.delete(route);
            throw error;
        });
    studioFragments.set(route, pending);
    return pending;
}

function loadStudioDependencies(route) {
    if (route === 'analytics') return studioAsset('https://cdn.jsdelivr.net/npm/chart.js');
    if (route === 'invoices') {
        return Promise.all([
            studioAsset('https://cdn.jsdelivr.net/npm/flatpickr'),
            studioAsset('https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css', true)
        ]);
    }
}

async function prepareStudioPdf() {
    try {
        await studioAsset('https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js');
        return true;
    } catch {
        await uiAlert('PDF 工具載入失敗，請確認網路連線後再試。');
        return false;
    }
}

async function renderCasesPage() {
    await studioAsset(`finance-case-detail.js?v=${studioAssetVersion}`);
    const body = document.getElementById('tb');
    if (useCompactStudioCases()) {
        renderVipBubbles();
        filterTable(0);
        return;
    }
    if (initialCaseBuild || !body.firstElementChild || 'needsRefresh' in body.dataset) {
        await buildFirstCaseTable(body);
    } else filterTable(0);
}

function renderInvoicesPage() {
    const body = document.getElementById('inv-tb');
    if (!body.firstElementChild || 'needsRefresh' in body.dataset) initInvoiceTable();
    filterInvoiceTable();
}

function renderBillingPage() {
    renderQuoteVipChips();
    if (!studioBillingPending) return;
    studioBillingPending = false;
    document.getElementById('qC').value = '';
    document.getElementById('qM').value = '';
    runQuoteSearch();
}

function renderStatementPage() {
    document.querySelectorAll('.statement-role-btn').forEach(button => {
        button.classList.toggle('active', button.textContent.trim() === window.statementRole);
    });
    renderStatement();
}

let studioBillingPending = false;
const studioRenderers = [
    renderCasesPage, renderSettlementPage, updateMonthlyReport, renderBillingPage,
    renderInvoicesPage, renderDashboard, renderStatementPage, renderQuotationPage, renderContractPage,
    async () => {
        await studioAsset(`finance-overview.js?v=${studioAssetVersion}`);
        const panel = document.querySelector('[data-studio-panel="overview"]');
        if (panel && !panel.hidden) window.renderStudioOverview();
    },
    renderClientCodes
];

function studioRouteFromUrl() {
    const route = new URL(location.href).searchParams.get('view');
    const index = studioRoutes.indexOf(route);
    return route && index !== -1 ? index : studioHomeRoute;
}

function startStudioWorkspace() {
    if (studioStarted) return;
    studioStarted = true;
    const url = new URL(location.href);
    if (url.searchParams.has('view') && !studioRoutes.includes(url.searchParams.get('view'))) {
        url.searchParams.delete('view');
        history.replaceState(null, '', url);
    }
    switchSlide(studioRouteFromUrl(), null, false);
}

window.addEventListener('popstate', () => {
    if (studioStarted) switchSlide(studioRouteFromUrl(), null, false);
});
document.getElementById('studio-route-retry').addEventListener('click', () => {
    switchSlide(studioSelected, null, false);
});

async function switchSlide(idx, el, updateUrl = true) {
    const route = studioRoutes[idx];
    if (!route) return false;

    const navigation = ++studioNavigation;
    const host = document.getElementById('mainSlider');
    const status = document.getElementById('studio-route-status');
    const retry = document.getElementById('studio-route-retry');
    const message = document.getElementById('studio-route-message');
    const tabs = document.querySelectorAll('.app-nav-item');
    const mounted = host.querySelector(`[data-studio-panel="${route}"]`);
    studioSelected = idx;

    if (updateUrl && idx !== studioRouteFromUrl()) {
        const url = new URL(location.href);
        if (idx === studioHomeRoute) url.searchParams.delete('view');
        else url.searchParams.set('view', route);
        history.pushState(null, '', url);
    }
    for (const page of host.children) page.hidden = page !== mounted;
    for (const tab of tabs) tab.classList.toggle('active', tab === el || Number(tab.dataset.studioRoute) === idx);
    document.querySelector('.app-main').classList.toggle('qt-mode', idx === 7);
    document.getElementById('tableFilterGroup').style.display = idx === 0 ? 'flex' : 'none';
    document.getElementById('invoiceManageSearchGroup').style.display = idx === 4 ? 'flex' : 'none';
    host.dispatchEvent(new Event('studio:pagechange'));
    status.hidden = Boolean(mounted);
    retry.hidden = true;
    message.textContent = '載入工作區中…';
    const reusable = mounted && idx === 0 && !initialCaseBuild && !window.useCompactStudioCases?.() &&
        mounted.querySelector('#tb > tr') && !mounted.querySelector('#tb').hasAttribute('data-needs-refresh');
    if (reusable) {
        host.removeAttribute('aria-busy');
        return true;
    }
    host.setAttribute('aria-busy', 'true');

    try {
        let panel = mounted;
        if (!panel) {
            [panel] = await Promise.all([loadStudioFragment(route), loadStudioDependencies(route)]);
            if (navigation !== studioNavigation) return false;
            host.append(panel);
            status.hidden = true;
        }
        // Paint the selected navigation item before a view builds its data rows.
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        if (navigation !== studioNavigation) return false;
        await studioRenderers[idx]();
        if (navigation !== studioNavigation) return false;
        host.removeAttribute('aria-busy');
        return true;
    } catch (error) {
        if (navigation !== studioNavigation) return false;
        console.error('工作區載入失敗', error);
        for (const page of host.children) page.hidden = true;
        message.textContent = '工作區載入失敗，請重試。';
        status.hidden = false;
        retry.hidden = false;
        host.removeAttribute('aria-busy');
        return false;
    }
}

function selectDashboardMonth(val, text, el) {
    document.getElementById('dbMonthFilter').value = val;
    document.getElementById('dbFilterText').innerText = text;
    document.querySelectorAll('#dbFilterMenu .db-custom-option').forEach(o => o.classList.remove('active'));
    if(el) el.classList.add('active');
    document.getElementById('dbFilterMenu').classList.remove('active');
    renderDashboard();
}

function showClientProjects(monthStr, clientName) {
    let count = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    let tb = document.getElementById('client-details-tb');
    tb.innerHTML = '';
    let total = 0;
    
    for(let i=0; i<count; i++) {
        let d = getRowData(i);
        let hasData = !!d[0] || !!d[1] || !!d[2] || !!d[3];
        if (!hasData) continue;
        
        let rawMonth = d[0] ? d[0].split('-')[1] : "";
        let rowMonthPad = rawMonth ? rawMonth.replace(/\D/g, '').padStart(2, '0') : null;
        let rowClient = d[2] ? d[2].trim() : "";
        
        let net = rowNet(d); 
        
        if (rowMonthPad === monthStr && rowClient === clientName && (net > 0 || d[3] || d[1])) {
            tb.innerHTML += `
                <tr>
                    <td style="padding: 12px 8px; border-bottom: 1px solid rgba(0,0,0,0.04); color: var(--light); font-weight: 600;">${d[1]||''}</td>
                    <td style="padding: 12px 8px; border-bottom: 1px solid rgba(0,0,0,0.04); font-weight: 800; color: var(--text-main);">${d[3]||''}</td>
                    <td style="padding: 12px 8px; border-bottom: 1px solid rgba(0,0,0,0.04); font-weight: 900; color: var(--primary);">${net.toLocaleString()}</td>
                </tr>
            `;
            total += net;
        }
    }
    
    tb.innerHTML += `
        <tr>
            <td colspan="2" style="padding: 16px 12px; text-align: right; font-weight: 900; color: var(--mid); font-size: 16px;">總計：</td>
            <td style="padding: 16px 12px; font-weight: 900; color: #D32F2F; font-size: 18px;">$ ${total.toLocaleString()}</td>
        </tr>
    `;
    
    document.getElementById('client-details-title').innerText = `${parseInt(monthStr)}月份 - ${clientName} 案件明細`;
    document.getElementById('client-details-modal').classList.add('active');
}

function renderDashboard() {
    const pieCanvas = document.getElementById('pieChart');
    if (!pieCanvas || pieCanvas.closest('.page-content').hidden) return;
    let filterMonth = document.getElementById('dbMonthFilter').value; 
    let count = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    let totalProjects = 0, totalRevGross = 0, totalCol = 0, totalPen = 0;
    let typeData = {};
    let monthlyArray = [0,0,0,0,0,0,0,0,0,0,0,0]; 
    let clientData = {}; 

    for(let i=0; i<count; i++) {
        let d = getRowData(i);
        let net = rowNet(d); 
        let gross = parseFloat(String(d[11]).replace(/,/g,'')) || 0; 
        let hasData = !!d[0] || !!d[1] || !!d[2] || !!d[3];
        
        let rawMonth = d[0] ? d[0].split('-')[1] : "";
        let rowMonthPad = rawMonth ? rawMonth.replace(/\D/g, '').padStart(2, '0') : null;
        
        if (hasData && (net > 0 || d[3] || d[1])) {
            if (filterMonth !== 'all' && rowMonthPad !== filterMonth) continue;
            totalProjects++;
            let deposit = parseFloat(String(d[8]).replace(/,/g,'')) || 0; 
            let tail = parseFloat(String(d[12]).replace(/,/g,'')) || 0; 
            let unp = parseFloat(String(d[13]).replace(/,/g,'')) || 0; 
            totalRevGross += gross;
            totalCol += (deposit + tail);
            totalPen += unp;
            let type = d[4] || "未分類";
            typeData[type] = (typeData[type] || 0) + net;
            
            if (rowMonthPad) {
                let rowMonthInt = parseInt(rowMonthPad, 10);
                if (filterMonth === 'all') { if (rowMonthInt >= 1 && rowMonthInt <= 12) monthlyArray[rowMonthInt - 1] += net; } 
                else { let client = d[2] || "未知客戶"; clientData[client] = (clientData[client] || 0) + net; }
            }
        }
    }

    document.getElementById('kpi-proj').innerText = totalProjects;
    document.getElementById('kpi-rev').innerText = "NT$ " + totalRevGross.toLocaleString("zh-TW");
    document.getElementById('kpi-col').innerText = "NT$ " + totalCol.toLocaleString("zh-TW");
    document.getElementById('kpi-pen').innerText = "NT$ " + totalPen.toLocaleString("zh-TW");
    
    document.getElementById('db-bar-title').innerHTML = filterMonth === 'all' 
        ? '每月營收（未稅）'
        : `${parseInt(filterMonth)} 月客戶營收排行 <span style="font-size:12px; color:var(--primary); cursor:pointer; background:rgba(0,122,255,0.1); padding:4px 8px; border-radius:50px; margin-left:10px;" onclick="document.querySelector('#dbFilterMenu .db-custom-option').click();">回全年度</span>`;

    document.getElementById('studio-pie-empty').hidden = !Object.values(typeData).every(value => value === 0);
    document.getElementById('studio-bar-empty').hidden = totalProjects !== 0;
    if(chartPie) chartPie.destroy();
    if(chartBar) chartBar.destroy();
    const colors = ['#3563FF', '#92A9F1', '#737F97', '#64A78E', '#9F8BD9', '#D08891', '#75A9C4', '#9A7894'];
    let ctxPie = pieCanvas.getContext('2d');
    chartPie = new Chart(ctxPie, {
        type: 'doughnut',
        data: { labels: Object.keys(typeData), datasets: [{ data: Object.values(typeData), backgroundColor: colors, borderWidth: 2, borderColor: '#fff', hoverOffset: 6 }] },
        options: { responsive: true, maintainAspectRatio: false, resizeDelay: 200, cutout: '69%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 20, font: { family: 'Inter', weight: 'bold' } } }, tooltip: { callbacks: { label: function(context) { return 'NT$ ' + context.raw.toLocaleString('zh-TW'); } } } } }
    });
    
    let barLabels = [], barValues = [];
    if (filterMonth === 'all') { barLabels = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']; barValues = monthlyArray; } 
    else { let sortedClients = Object.entries(clientData).sort((a,b) => b[1] - a[1]); barLabels = sortedClients.map(x => x[0]); barValues = sortedClients.map(x => x[1]); }
    
    let ctxBar = document.getElementById('barChart').getContext('2d');
    
    let barOptions = { 
        responsive: true, 
        maintainAspectRatio: false, 
        resizeDelay: 200,
        plugins: { 
            legend: { display: false }, 
            tooltip: { callbacks: { label: function(context) { return 'NT$ ' + context.raw.toLocaleString('zh-TW'); } } }
        }, 
        scales: { 
            y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' }, border: { display: false } }, 
            x: { grid: { display: false }, border: { display: false } } 
        } 
    };

    if (filterMonth === 'all') {
        barOptions.onClick = (e, elements) => {
            if (elements.length > 0) {
                let idx = elements[0].index;
                let m = String(idx + 1).padStart(2, '0');
                let text = (idx + 1) + '月';
                let options = document.querySelectorAll('#dbFilterMenu .db-custom-option');
                let targetEl = Array.from(options).find(opt => opt.innerText === text);
                if (targetEl) {
                    selectDashboardMonth(m, text, targetEl);
                }
            }
        };
        barOptions.onHover = (e, elements) => {
            e.native.target.style.cursor = elements.length ? 'pointer' : 'default';
        };
    } else {
        barOptions.onClick = (e, elements) => {
            if (elements.length > 0) {
                let idx = elements[0].index;
                let clientName = barLabels[idx];
                showClientProjects(filterMonth, clientName);
            }
        };
        barOptions.onHover = (e, elements) => {
            e.native.target.style.cursor = elements.length ? 'pointer' : 'default';
        };
    }

    chartBar = new Chart(ctxBar, {
        type: 'bar',
        data: { 
            labels: barLabels, 
            datasets: [{ 
                label: '營收 (未稅)', 
                data: barValues, 
                backgroundColor: '#3563FF',
                borderRadius: 8,
                hoverBackgroundColor: '#244DE8'
            }] 
        },
        options: barOptions
    });
}

function renderVipBubbles() {
    let container = document.getElementById('vipBubbleList'); if (!container) return;
    if (vipClients.length === 0) { container.innerHTML = `<span style="color:var(--light); font-size: 12px;">尚無常用客戶。</span>`; return; }
    let html = ''; [...vipClients].sort().forEach(c => {
        let isActive = (c === activeVipFilter) ? 'active' : '';
        html += `<div class="vip-bubble ${isActive}" onclick="toggleVipFilter('${c}')">${c}</div>`;
    });
    container.innerHTML = html;
    renderQuoteVipChips();
}

function toggleVipFilter(clientName) {
    let trigger = document.getElementById('vipTrigger');
    if (activeVipFilter === clientName) { activeVipFilter = ""; trigger.innerHTML = `常用客戶 <span style="font-size: 10px;">▼</span>`; trigger.classList.remove('active-filter'); }
    else { activeVipFilter = clientName; trigger.innerHTML = `⭐ ${clientName} <span style="font-size: 10px;">▼</span>`; trigger.classList.add('active-filter'); }
    renderVipBubbles(); filterTable();      
}

async function manageVip(action) {
    if (action === 'add') { 
        let n = await uiPrompt("新增常用客戶名稱:"); 
        if (n && n.trim() !== "") { 
            n = n.trim(); 
            if (!vipClients.includes(n)) { 
                vipClients.push(n); 
                localStorage.setItem('vB_VipClients', JSON.stringify(vipClients)); 
            } 
            renderVipBubbles(); 
        } 
    } 
    else if (action === 'del') { 
        if (vipClients.length === 0) {
            await uiAlert("目前沒有常用客戶可刪除。");
            return;
        }
        let listStr = vipClients.map((v, i) => `[${i + 1}] ${v}`).join('\n');
        let target = await uiPrompt(`請輸入要刪除的客戶「數字編號」:\n\n${listStr}`);
        
        if (target && target.trim() !== "") {
            let num = parseInt(target.trim());
            if (!isNaN(num) && num > 0 && num <= vipClients.length) {
                let delName = vipClients[num - 1];
                vipClients.splice(num - 1, 1);
                localStorage.setItem('vB_VipClients', JSON.stringify(vipClients));
                if(activeVipFilter === delName) toggleVipFilter(delName);
                renderVipBubbles();
                await uiAlert(`🗑️ 已成功刪除：${delName}`);
            } else if (vipClients.includes(target.trim())) {
                let delName = target.trim();
                vipClients = vipClients.filter(i => i !== delName);
                localStorage.setItem('vB_VipClients', JSON.stringify(vipClients));
                if(activeVipFilter === delName) toggleVipFilter(delName);
                renderVipBubbles();
                await uiAlert(`🗑️ 已成功刪除：${delName}`);
            } else {
                await uiAlert("❌ 找不到此編號或名稱，請再試一次。");
            }
        }
    }
}

let currentMonthFilter = 'all';
function setMonthFilter(month, button) {
    if (currentMonthFilter === month) return;
    currentMonthFilter = month;
    document.querySelectorAll('.month-btn').forEach(item => item.classList.toggle('active', item === button));
    document.getElementById('input-view').scrollTop = 0;
    const compact = document.getElementById('case-list-compact');
    if (compact) compact.scrollTop = 0;
    filterTable(0, true);
}

function toggleAmountColumns() {
    const table = document.getElementById('mainTable');
    const btn = document.getElementById('toggleAmountsBtn');
    table.classList.toggle('amounts-hidden');
    const hidden = table.classList.contains('amounts-hidden');
    if (btn) btn.classList.toggle('active', hidden);
    localStorage.setItem('vB_AmountsHidden', hidden ? '1' : '0');
}
window.toggleAmountColumns = toggleAmountColumns;


function caseMatchesFilters(record, client, terms) {
    const month = String(record[0] || '').split('-')[1]?.replace(/\D/g, '').padStart(2, '0') || '';
    if (currentMonthFilter !== 'all' && month && month !== currentMonthFilter) return false;
    const name = String(record[2] || '');
    if (client && !name.includes(client)) return false;
    if (terms.length === 0) return true;
    const fields = [record[1], record[3], name].map(value => String(value || '').toLowerCase());
    return terms.some(term => fields.some(value => value.includes(term)));
}

function filterTable(delay = 250, pinFirstRows = false) {
    clearTimeout(window.filterTimer1);
    const body = document.getElementById('tb');
    if (!body || body.closest('.page-content').hidden) return;
    const render = () => {
        if (window.useCompactStudioCases?.()) {
            document.getElementById('simpleBatchBtn').style.display = 'none';
            window.renderCompactStudioCases();
            return;
        }
        let sc = activeVipFilter, sk = document.getElementById('fK').value.trim().toLowerCase(), rowCount = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
        let isFiltering = (sc !== "") || (sk !== ""), emptyVisible = 0, visibleUnpaid = 0;
        let terms = sk ? sk.split(/[\s,，]+/) : [];
        let pinned = 0;
        for(let r=0; r<rowCount; r++) {
            let tr = document.getElementById(`r${r}`); if(!tr) continue;
            let d = getRowData(r);
            
            let hasData = !!d[0] || !!d[1] || !!d[2] || !!d[3] || !!d[9];
            let unpaid = d[13] ? parseFloat(String(d[13]).replace(/,/g, '')) : 0;
            
            const visible = hasData ? caseMatchesFilters(d, sc, terms) : !isFiltering && emptyVisible < 10;
            if (visible && !hasData) emptyVisible++;
            if (visible && hasData && unpaid > 0) visibleUnpaid++;
            const display = visible ? '' : 'none';
            if (tr.style.display !== display) tr.style.display = display;
            if (pinFirstRows) tr.classList.toggle('case-pinned', visible && ++pinned <= 22);
        }
        let batchBtn = document.getElementById('simpleBatchBtn');
        if (isFiltering && visibleUnpaid > 0) { batchBtn.style.display = 'flex'; batchBtn.innerText = `⚡ 批次結清 (${visibleUnpaid}筆)`; } else { batchBtn.style.display = 'none'; }
    };
    if (delay === 0) render();
    else window.filterTimer1 = setTimeout(render, delay);
}

async function simpleBatchResolve() {
    if (!(await uiConfirm("確定要把畫面上顯示的所有未結案項目，標記為「銀行匯款」並自動填入尾款結清嗎？"))) return;
    let rc = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65, count = 0;
    for(let r=0; r<rc; r++) {
        let tr = document.getElementById(`r${r}`);
        if (tr && tr.style.display !== 'none') {
            let d = getRowData(r);
            let unpaid = d[13] ? parseFloat(String(d[13]).replace(/,/g, '')) : 0;
            if (unpaid > 0 && d[3]) {
                d[6] = "銀行匯款"; d[7] = true;
                let totalAmount = parseFloat(String(d[11]).replace(/,/g,'')) || 0, deposit = parseFloat(String(d[8]).replace(/,/g,'')) || 0;
                d[12] = totalAmount - deposit; d[13] = 0; 
                setRowData(r, d); count++;
            }
        }
    }
    if (count > 0) { initTable(); filterTable(); renderDashboard(); await uiAlert(`✅ 已成功批次結清 ${count} 筆案件！`); }
}

// ================= V3.56 分潤結算 =================
// 版面只有四層：標題列（年度＋看誰的分潤）→ 一條工具列 → 分組列表 → 底部勾選列。
// 工具列上的月份／客戶／狀態都是同一種下拉按鈕，有篩選時按鈕會變黑；「檢視」放分組方式這類不常動的設定。
// 勾選的案子（window.settleCheckedIdxs）跨篩選保留，「結算單」頁也會沿用。
window.stState = { month: 'all', status: 'all', clients: new Set(), keyword: '', onlyAmount: true, groupBy: 'month' };
window._stOpen = null;
const ST_STATUS = {
    ready:   { label: '已收款', hint: '客戶已付清', color: '#1F8A3B' },
    waiting: { label: '等客戶付款', hint: '客戶還沒付清', color: '#C96500' }
};
const ST_NO_CLIENT = '（未填客戶）';
let stSearchTimer = null;

function stNum(v) { const n = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }
function stIdx(role) {
    return role === '老闆' ? { p: 15, a: 18 } : { p: 14, a: 17 };
}
function stMonthLabel(ym) {
    const m = String(ym || '').match(/^(\d{4})-(\d{1,2})/);
    return m ? `${m[1]} 年 ${parseInt(m[2], 10)} 月` : '還沒填交件日';
}

function stCollectRows() {
    const { p, a } = stIdx(window.curRole);
    const count = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    const rows = [];
    for (let i = 0; i < count; i++) {
        const d = getRowData(i);
        if (!(d[1] || d[2] || d[3])) continue;
        const rawMonth = (d[0] || '').split('-')[1] || '';
        const month = rawMonth ? rawMonth.replace(/\D/g, '').padStart(2, '0') : '';
        const net = rowNet(d);
        const unpaid = Math.max(0, stNum(d[13]));
        const isFree = String(d[9] == null ? '' : d[9]).trim() === '0' && addonSum(d) === 0;
        const clientPaid = (net > 0 && unpaid <= 0) || isFree;
        const client = (d[2] || '').trim();
        rows.push({
            idx: i, d, month, ym: d[0] || '', id: String(d[1] || ''), client, ckey: client || ST_NO_CLIENT, name: String(d[3] || ''),
            pct: d[p] || 0, amount: stNum(d[a]), unpaid,
            status: clientPaid ? 'ready' : 'waiting'
        });
    }
    return rows;
}

function renderSettlementPage() {
    clearTimeout(window.settleTimer);
    if (studioSettlementDirty) stRender();
}

function runSettleSearch() {
    clearTimeout(window.settleTimer);
    window.settleTimer = setTimeout(stRender, 30);
}
function updateSettleSelectionUI() { stRender(); }
function checkMonthClients() { runSettleSearch(); }

// 每個篩選條件各自的判斷；算某個下拉選單的數字時，會排除它自己，其餘條件照套
function stFacetTests() {
    const st = window.stState;
    const terms = st.keyword.trim().toLowerCase().split(/[\s,，]+/).filter(Boolean);
    return {
        month: r => st.month === 'all' || r.month === st.month,
        client: r => st.clients.size === 0 || st.clients.has(r.ckey),
        status: r => st.status === 'all' || r.status === st.status,
        kw: r => terms.length === 0 || terms.some(t => r.id.toLowerCase().includes(t) || r.client.toLowerCase().includes(t) || r.name.toLowerCase().includes(t)),
        amt: r => !st.onlyAmount || r.amount > 0
    };
}
function stPass(r, tests, except) {
    for (const k in tests) { if (k !== except && !tests[k](r)) return false; }
    return true;
}

let settleRowObserver;
const settlementClientOrder = new Intl.Collator('zh-Hant');
const settlementCaseOrder = new Intl.Collator(undefined, { numeric: true });

function stRender() {
    studioSettlementDirty = true;
    const body = document.getElementById('settle-tb');
    if (!body || body.closest('.page-content').hidden) return;
    const st = window.stState;
    const role = window.curRole;
    const all = stCollectRows();
    const tests = stFacetTests();
    const list = all.filter(r => stPass(r, tests, null));
    window._stAll = all;
    window._stTests = tests;

    // 標題列
    document.getElementById('st-year-label').textContent = `${curY} 年`;
    document.querySelectorAll('#st-role-seg button').forEach(b => b.classList.toggle('active', b.dataset.role === role));
    document.getElementById('sP').textContent = `${role} %`;
    document.getElementById('sA').textContent = `${role} 金額`;
    document.getElementById('st-col-third').textContent = st.groupBy === 'client' ? '月份' : '客戶';

    // 工具列：按鈕上的文字，有篩選就變黑
    const sel = [...st.clients];
    const setBtn = (key, text, on) => {
        document.getElementById(`st-v-${key}`).textContent = text;
        document.getElementById(`st-btn-${key}`).classList.toggle('on', on);
    };
    setBtn('month', st.month === 'all' ? '全年' : `${parseInt(st.month, 10)} 月`, st.month !== 'all');
    setBtn('client', sel.length === 0 ? '全部' : (sel.length === 1 ? sel[0] : `${sel.length} 家`), sel.length > 0);
    setBtn('status', st.status === 'all' ? '全部' : ST_STATUS[st.status].label, st.status !== 'all');
    const hasFilter = st.month !== 'all' || st.status !== 'all' || st.clients.size > 0 || st.keyword.trim() !== '';
    document.getElementById('st-reset').style.visibility = hasFilter ? 'visible' : 'hidden';
    if (window._stOpen) stRenderPop(window._stOpen);

    // 列表
    const keyOf = st.groupBy === 'client' ? (r => r.ckey) : (r => r.ym || '');
    const sorted = list.slice().sort((x, y) => {
        if (st.groupBy === 'client') {
            const c = settlementClientOrder.compare(x.ckey, y.ckey); if (c) return c;
            if (x.ym !== y.ym) return x.ym.localeCompare(y.ym);
        } else {
            if (x.ym !== y.ym) return (x.ym || '9999').localeCompare(y.ym || '9999');
            const c = settlementClientOrder.compare(x.ckey, y.ckey); if (c) return c;
        }
        return settlementCaseOrder.compare(x.id, y.id);
    });
    const groups = [];
    const gMap = {};
    sorted.forEach(r => {
        const k = keyOf(r);
        if (!(k in gMap)) { gMap[k] = groups.length; groups.push({ key: k, rows: [] }); }
        groups[gMap[k]].rows.push(r);
    });
    window._stGroups = groups.map(g => g.rows.map(r => r.idx));
    window._stVisible = sorted.map(r => r.idx);

    const checked = window.settleCheckedIdxs;
    let html = '';
    if (sorted.length === 0) {
        html = `<tr class="st-empty"><td colspan="7">${all.length === 0 ? `${curY} 年還沒有任何案子` : '沒有符合條件的案子'}${hasFilter ? `<div><button class="st-clear" style="visibility:visible; margin-top:8px;" onclick="stResetFilters()">清除篩選</button></div>` : ''}</td></tr>`;
    }
    groups.forEach((g, gi) => {
        const nChecked = g.rows.filter(r => checked.has(r.idx)).length;
        const gAmt = g.rows.reduce((s, r) => s + r.amount, 0);
        const label = st.groupBy === 'client' ? qtEsc(g.key) : stMonthLabel(g.key);
        html += `<tr class="st-group" onclick="stToggleGroup(${gi})">
            <td><input type="checkbox" ${nChecked === g.rows.length ? 'checked' : ''} data-indet="${nChecked > 0 && nChecked < g.rows.length ? 1 : 0}" onclick="event.stopPropagation(); stToggleGroup(${gi})" title="勾選或取消這一組"></td>
            <td colspan="5" style="text-align:left;"><span class="st-group-label">${label}</span><span class="st-group-n">${g.rows.length} 件</span></td>
            <td class="st-amt">$ ${Math.round(gAmt).toLocaleString()}</td>
        </tr>`;
        g.rows.forEach(r => {
            const s = ST_STATUS[r.status];
            const third = st.groupBy === 'client' ? stMonthLabel(r.ym).replace(/^\d{4} 年 /, '') : qtEsc(r.client);
            html += `<tr class="st-item ${checked.has(r.idx) ? 'is-checked' : ''}" onclick="stRowClick(event, ${r.idx})">
                <td><input type="checkbox" class="settle-cb" data-idx="${r.idx}" ${checked.has(r.idx) ? 'checked' : ''} onclick="event.stopPropagation()" onchange="handleSettleCheckbox(this, ${r.idx})"></td>
                <td class="st-id">${qtEsc(r.id)}</td>
                <td class="st-name">${qtEsc(r.name)}</td>
                <td class="st-third">${third}</td>
                <td><span class="st-status" style="--sc:${s.color};" title="${r.status === 'waiting' ? `客戶還差 $${Math.round(r.unpaid).toLocaleString()}` : s.hint}">${s.label}</span></td>
                <td class="st-pct">${qtEsc(r.pct)}%</td>
                <td class="st-amt">$ ${Math.round(r.amount).toLocaleString()}</td>
            </tr>`;
        });
    });
    settleRowObserver?.disconnect();
    body.innerHTML = html;
    settleRowObserver = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle('settle-pinned', entry.isIntersecting);
    }, { root: body.closest('.table-scroll'), rootMargin: '440px 0px' });
    const scroll = body.closest('.table-scroll');
    const first = Math.max(0, Math.floor(scroll.scrollTop / 42) - 6);
    for (const [index, row] of Array.from(body.rows).entries()) {
        if (index >= first && index < first + 34) row.classList.add('settle-pinned');
        settleRowObserver.observe(row);
    }
    document.querySelectorAll('#settle-tb input[data-indet="1"]').forEach(cb => { cb.indeterminate = true; });

    const selAll = document.getElementById('settleSelectAll');
    const nVis = window._stVisible.filter(i => checked.has(i)).length;
    selAll.checked = window._stVisible.length > 0 && nVis === window._stVisible.length;
    selAll.indeterminate = nVis > 0 && nVis < window._stVisible.length;

    stUpdateActionBar();
    studioSettlementDirty = false;
}

// ---------- 下拉選單 ----------
function stOpenDD(name, e) {
    if (e) e.stopPropagation();
    if (window._stOpen === name) { stCloseDD(); return; }
    stCloseDD();
    window._stOpen = name;
    document.querySelector(`.st-dd[data-dd="${name}"]`).classList.add('open');
    stRenderPop(name);
    if (name === 'client') {
        const s = document.getElementById('st-client-search');
        s.value = '';
        stRenderPop('client');
        setTimeout(() => s.focus(), 30);
    }
}
function stCloseDD() {
    window._stOpen = null;
    document.querySelectorAll('.st-dd.open').forEach(el => el.classList.remove('open'));
}
document.addEventListener('click', (e) => { if (window._stOpen && !e.target.closest('.st-dd')) stCloseDD(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && window._stOpen) stCloseDD(); });

function stCounts(facet, keyFn) {
    const out = {};
    (window._stAll || []).forEach(r => { if (stPass(r, window._stTests, facet)) { const k = keyFn(r); out[k] = (out[k] || 0) + 1; } });
    return out;
}
function stOpt(onclick, label, n, isOn, extra = '') {
    return `<div class="st-opt ${isOn ? 'on' : ''} ${n === 0 ? 'zero' : ''}" onclick="${onclick}">${extra}<span class="st-opt-label">${label}</span>${n != null ? `<span class="st-opt-n">${n}</span>` : ''}</div>`;
}

function stRenderPop(name) {
    const st = window.stState;
    if (name === 'month') {
        const c = stCounts('month', r => r.month);
        const total = Object.values(c).reduce((a, b) => a + b, 0);
        let html = stOpt(`stPick('month','all')`, '全年', total, st.month === 'all');
        for (let m = 1; m <= 12; m++) {
            const k = String(m).padStart(2, '0');
            html += stOpt(`stPick('month','${k}')`, `${m} 月`, c[k] || 0, st.month === k);
        }
        document.getElementById('st-pop-month').innerHTML = `<div class="st-pop-grid">${html}</div>`;
    } else if (name === 'status') {
        const c = stCounts('status', r => r.status);
        const total = Object.values(c).reduce((a, b) => a + b, 0);
        let html = stOpt(`stPick('status','all')`, '全部', total, st.status === 'all');
        Object.keys(ST_STATUS).forEach(k => {
            const s = ST_STATUS[k];
            html += stOpt(`stPick('status','${k}')`, `${s.label}<small>${s.hint}</small>`, c[k] || 0, st.status === k, `<span class="st-dot" style="background:${s.color};"></span>`);
        });
        document.getElementById('st-pop-status').innerHTML = html;
    } else if (name === 'client') {
        const c = stCounts('client', r => r.ckey);
        st.clients.forEach(k => { if (!(k in c)) c[k] = 0; });
        const names = Object.keys(c);
        window._stClientNames = names;
        const kw = document.getElementById('st-client-search').value.trim().toLowerCase();
        const vipSet = new Set(vipClients || []);
        const items = names.map((k, i) => ({ k, i, n: c[k], vip: vipSet.has(k) })).filter(x => !kw || x.k.toLowerCase().includes(kw));
        const byCount = (x, y) => (y.n - x.n) || x.k.localeCompare(y.k, 'zh-Hant');
        const vip = items.filter(x => x.vip).sort(byCount);
        const others = items.filter(x => !x.vip).sort(byCount);
        const row = x => stOpt(`stPick('client',${x.i})`, qtEsc(x.k), x.n, st.clients.has(x.k), `<span class="st-box">${st.clients.has(x.k) ? '✓' : ''}</span>`);
        let html = '';
        if (vip.length) html += `<div class="st-pop-sec">常用客戶</div>` + vip.map(row).join('');
        if (others.length) html += (vip.length ? `<div class="st-pop-sec">其他客戶</div>` : '') + others.map(row).join('');
        if (!html) html = `<div class="st-pop-empty">${kw ? '找不到這個客戶' : '沒有客戶'}</div>`;
        document.getElementById('st-client-list').innerHTML = html;
    } else if (name === 'view') {
        document.getElementById('st-pop-view').innerHTML = `
            <div class="st-pop-sec">分組方式</div>
            ${stOpt(`stPick('group','month')`, '依月份', null, st.groupBy === 'month', `<span class="st-radio"></span>`)}
            ${stOpt(`stPick('group','client')`, '依客戶', null, st.groupBy === 'client', `<span class="st-radio"></span>`)}
            <div class="st-pop-line"></div>
            ${stOpt(`stPick('onlyAmount')`, '只看有分到錢的案子', null, st.onlyAmount, `<span class="st-box">${st.onlyAmount ? '✓' : ''}</span>`)}`;
    }
}

function stPick(type, val) {
    const st = window.stState;
    if (type === 'month') { st.month = val; stCloseDD(); }
    else if (type === 'status') { st.status = val; stCloseDD(); }
    else if (type === 'client') {
        const k = (window._stClientNames || [])[val];
        if (k == null) return;
        if (st.clients.has(k)) st.clients.delete(k); else st.clients.add(k);
    }
    else if (type === 'clientAll') { st.clients.clear(); stCloseDD(); }
    else if (type === 'group') { st.groupBy = val; }
    else if (type === 'onlyAmount') { st.onlyAmount = !st.onlyAmount; }
    stRender();
}

function stOnSearch(v) {
    window.stState.keyword = v;
    clearTimeout(stSearchTimer);
    stSearchTimer = setTimeout(stRender, 150);
}
function stResetFilters() {
    const st = window.stState;
    st.month = 'all'; st.status = 'all'; st.clients.clear(); st.keyword = '';
    document.getElementById('st-search').value = '';
    stRender();
}

// ---------- 勾選 ----------
function stUpdateActionBar() {
    const { a } = stIdx(window.curRole);
    const checked = window.settleCheckedIdxs;
    let total = 0;
    checked.forEach(i => {
        const d = getRowData(i);
        total += stNum(d[a]);
    });
    const visible = new Set(window._stVisible || []);
    const hidden = [...checked].filter(i => !visible.has(i)).length;
    const left = document.getElementById('st-action-left');
    const right = document.getElementById('st-action-right');
    if (checked.size === 0) {
        left.innerHTML = `<span class="st-hint">點一下案子或分組標題就能勾選</span>`;
        right.style.visibility = 'hidden';
    } else {
        left.innerHTML = `
            <button class="st-sel-count" onclick="showSettleSelected()" title="看勾了哪些">已勾選 ${checked.size} 件${hidden ? `<span class="st-sel-hidden">（${hidden} 件不在目前篩選中）</span>` : ''}</button>
            <span class="st-sel-total">$ ${Math.round(total).toLocaleString()}</span>
            <button class="st-sel-clear" onclick="clearSettleSelection()">取消勾選</button>`;
        right.style.visibility = 'visible';
    }
}

function stRowClick(e, idx) {
    if (e.target.closest('input, button, a')) return;
    const set = window.settleCheckedIdxs;
    if (set.has(idx)) set.delete(idx); else set.add(idx);
    stRender();
}
function handleSettleCheckbox(el, idx) {
    if (el.checked) window.settleCheckedIdxs.add(idx); else window.settleCheckedIdxs.delete(idx);
    stRender();
}
function stToggleGroup(gi) {
    const idxs = (window._stGroups || [])[gi] || [];
    const set = window.settleCheckedIdxs;
    const allOn = idxs.length > 0 && idxs.every(i => set.has(i));
    idxs.forEach(i => allOn ? set.delete(i) : set.add(i));
    stRender();
}
function toggleAllSettle(el) {
    const set = window.settleCheckedIdxs;
    (window._stVisible || []).forEach(i => el.checked ? set.add(i) : set.delete(i));
    stRender();
}
function clearSettleSelection() {
    window.settleCheckedIdxs.clear();
    stRender();
}

function setRole(r) {
    if (r !== '公司' && r !== '老闆') return;
    window.curRole = r;
    stRender();
}

function stGoStatement() {
    if (window.settleCheckedIdxs.size === 0) return;
    window.statementRole = window.curRole;
    switchSlide(6);
}

function showSettleSelected() {
    if (window.settleCheckedIdxs.size === 0) return;
    const tb = document.getElementById('settle-selected-tb');
    const { a } = stIdx(window.curRole);
    let total = 0, html = '';
    window.settleCheckedIdxs.forEach(idx => {
        const d = getRowData(idx);
        const amt = stNum(d[a]);
        total += amt;
        html += `<tr>
            <td style="padding: 12px 8px; border-bottom: 1px solid rgba(0,0,0,0.04); color: var(--light); font-weight: 600;">${qtEsc(d[1] || '')}</td>
            <td style="padding: 12px 8px; border-bottom: 1px solid rgba(0,0,0,0.04); font-weight: 800; color: var(--text-main);">${qtEsc(d[3] || '')}</td>
            <td style="padding: 12px 8px; border-bottom: 1px solid rgba(0,0,0,0.04); font-weight: 900; color: var(--primary);">$ ${Math.round(amt).toLocaleString()}</td>
        </tr>`;
    });
    html += `<tr><td colspan="2" style="padding: 14px 8px; text-align:right; font-weight:900; color:var(--mid);">合計</td><td style="padding: 14px 8px; font-weight:900; color:#D32F2F; font-size:16px;">$ ${Math.round(total).toLocaleString()}</td></tr>`;
    tb.innerHTML = html;
    document.getElementById('settle-selected-title').innerText = `已勾選清單（${window.settleCheckedIdxs.size} 件・${window.curRole}）`;
    document.getElementById('settle-selected-modal').classList.add('active');
}

async function downloadSettlePDF() {
    if (!await prepareStudioPdf()) return;
    if (window.settleCheckedIdxs.size === 0) { await uiAlert("請先勾選要匯出的案子。"); return; }
    const btn = document.getElementById('exportSettlePdfBtn');
    const originalText = btn.innerHTML;
    btn.innerHTML = "⏳ 正在處理...";
    btn.disabled = true;

    const st = window.stState;
    const role = window.curRole;
    const { p, a } = stIdx(role);
    const monthStr = st.month !== 'all' ? `${parseInt(st.month, 10)}月` : '全部月份';
    const clientArr = [...st.clients];
    const clientStr = clientArr.length === 1 ? ` - ${clientArr[0]}` : (clientArr.length > 1 ? ' - 多位客戶' : '');
    document.getElementById('settle-export-title').innerText = `杰冉宇宙 ${curY}年 ${monthStr}${clientStr} - ${role}分潤對帳單`;
    document.getElementById('pdf-th-p').innerText = `${role} %`;

    const exportRows = [...window.settleCheckedIdxs].map(i => getRowData(i));
    exportRows.sort((x, y) => {
        const mA = x[0] || '', mB = y[0] || '', cA = x[2] || '', cB = y[2] || '', iA = String(x[1] || ''), iB = String(y[1] || '');
        if (st.groupBy === 'client') { if (cA !== cB) return cA.localeCompare(cB, 'zh-Hant'); if (mA !== mB) return mA.localeCompare(mB); }
        else { if (mA !== mB) return mA.localeCompare(mB); if (cA !== cB) return cA.localeCompare(cB, 'zh-Hant'); }
        return iA.localeCompare(iB, undefined, { numeric: true });
    });

    let totalSum = 0, html = '';
    exportRows.forEach(d => {
        const v = stNum(d[a]);
        totalSum += v;
        html += `<tr>
            <td style="padding: 12px; border-bottom: 1px solid #E5E5EA; font-weight: 600;">${qtEsc(d[0] || '')}</td>
            <td style="padding: 12px; border-bottom: 1px solid #E5E5EA; font-weight: 600;">${qtEsc(d[1] || '')}</td>
            <td style="padding: 12px; border-bottom: 1px solid #E5E5EA; font-weight: 800;">${qtEsc(d[2] || '')}</td>
            <td style="padding: 12px; border-bottom: 1px solid #E5E5EA; text-align: center; font-weight: 600;">${qtEsc(d[3] || '')}</td>
            <td style="padding: 12px; border-bottom: 1px solid #E5E5EA; font-weight: 800; color: #007AFF;">${qtEsc(d[p] || 0)}%</td>
            <td style="padding: 12px; border-bottom: 1px solid #E5E5EA; font-weight: 900; color: #007AFF;">${Math.round(v).toLocaleString()}</td>
        </tr>`;
    });
    document.getElementById('settle-export-tb').innerHTML = html;
    document.getElementById('settle-export-total').innerText = `結算總額：$ ${Math.round(totalSum).toLocaleString()}`;

    const printArea = document.getElementById('settle-export-content');
    printArea.style.display = 'block';
    const opt = {
        margin: [0.4, 0.4, 0.4, 0.4],
        filename: `${curY}年_${monthStr}${clientArr.length === 1 ? '_' + clientArr[0] : ''}_${role}分潤對帳單.pdf`,
        image: { type: 'jpeg', quality: 0.92 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' }
    };
    const restore = () => { printArea.style.display = 'none'; btn.innerHTML = originalText; btn.disabled = false; };
    html2pdf().set(opt).from(printArea).save().then(restore).catch(err => {
        console.error(err); restore(); uiAlert("匯出 PDF 時發生錯誤。");
    });
}

Object.assign(window, {
    runSettleSearch, updateSettleSelectionUI, checkMonthClients, stRender, stOpenDD, stCloseDD, stRenderPop, stPick,
    stOnSearch, stResetFilters, stRowClick, handleSettleCheckbox, stToggleGroup, toggleAllSettle, clearSettleSelection,
    setRole, stGoStatement, showSettleSelected, downloadSettlePDF
});

window.statementRole = '公司';
let pendingExtraItemImage = null;

function compressImage(file, maxWidth, quality, callback) {
    let reader = new FileReader();
    reader.onload = function(e) {
        let img = new Image();
        img.onload = function() {
            let scale = Math.min(1, maxWidth / img.width);
            let canvas = document.createElement('canvas');
            canvas.width = img.width * scale;
            canvas.height = img.height * scale;
            let ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            callback(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

function previewExtraItemImage() {
    let fileInput = document.getElementById('extraItemImage');
    let file = fileInput.files[0];
    if (!file) return;
    compressImage(file, 500, 0.7, (dataUrl) => {
        pendingExtraItemImage = dataUrl;
        document.getElementById('extraItemImagePreview').src = dataUrl;
        document.getElementById('extraItemImagePreviewWrap').style.display = 'flex';
    });
}
window.previewExtraItemImage = previewExtraItemImage;

function clearExtraItemImage() {
    pendingExtraItemImage = null;
    document.getElementById('extraItemImage').value = '';
    document.getElementById('extraItemImagePreviewWrap').style.display = 'none';
}
window.clearExtraItemImage = clearExtraItemImage;

function viewExtraItemImage(i) {
    let item = extraItems[i];
    if (!item || !item.image) return;
    document.getElementById('image-lightbox-img').src = item.image;
    document.getElementById('image-lightbox').style.display = 'flex';
}
window.viewExtraItemImage = viewExtraItemImage;

function closeImageLightbox() {
    document.getElementById('image-lightbox').style.display = 'none';
}
window.closeImageLightbox = closeImageLightbox;
let extraItems = JSON.parse(localStorage.getItem(`vB_ExtraItems_${curY}`)) || [];

function saveExtraItems() {
    try {
        localStorage.setItem(`vB_ExtraItems_${curY}`, JSON.stringify(extraItems));
    } catch (e) {
        console.error(e);
        uiAlert("⚠️ 儲存失敗，可能是附的圖片太多、瀏覽器空間不夠了。建議刪除幾張舊圖片後再試一次。");
    }
}

function setStatementRole(role, el) {
    if (role !== '公司' && role !== '老闆') return;
    window.statementRole = role;
    document.querySelectorAll('.statement-role-btn').forEach(b => b.classList.remove('active'));
    if (el) el.classList.add('active');
    renderStatement();
}
window.setStatementRole = setStatementRole;

async function addExtraItem() {
    let descEl = document.getElementById('extraItemDesc');
    let amtEl = document.getElementById('extraItemAmount');
    let desc = descEl.value.trim();
    let amt = parseFloat(amtEl.value);
    if (!desc || isNaN(amt)) { await uiAlert("請輸入項目說明與金額喔！"); return; }
    extraItems.push({ desc, amount: amt, image: pendingExtraItemImage || null });
    saveExtraItems();
    descEl.value = ''; amtEl.value = '';
    clearExtraItemImage();
    renderStatement();
    descEl.focus();
}
window.addExtraItem = addExtraItem;

function deleteExtraItem(idx) {
    extraItems.splice(idx, 1);
    saveExtraItems();
    renderStatement();
}
window.deleteExtraItem = deleteExtraItem;

function renderStatement() {
    let summaryEl = document.getElementById('statement-settle-summary');
    let listEl = document.getElementById('extra-items-list');
    let totalEl = document.getElementById('statement-grand-total');
    if (!summaryEl || !listEl || !totalEl) return;

    let role = window.statementRole || '公司';
    let aIdx = stIdx(role).a;
    let settleTotal = 0;

    if (window.settleCheckedIdxs.size === 0) {
        summaryEl.innerHTML = `<div style="color:var(--light); padding:16px; text-align:center; font-size:13px;">尚未選取任何項目，請先到「分潤結算」頁勾選。</div>`;
    } else {
        let rows = '';
        window.settleCheckedIdxs.forEach(idx => {
            let d = getRowData(idx);
            let amt = parseFloat(String(d[aIdx]).replace(/,/g,'')) || 0;
            settleTotal += amt;
            rows += `<div style="display:flex; justify-content:space-between; padding:12px 0; border-bottom:1px solid rgba(0,0,0,0.05); font-size:13px;">
                <span style="font-weight:700; color:var(--text-main);">${d[3]||''}</span>
                <span style="font-weight:900; color:var(--primary);">$ ${amt.toLocaleString()}</span>
            </div>`;
        });
        summaryEl.innerHTML = rows;
    }

    let extraTotal = 0;
    if (extraItems.length === 0) {
        listEl.innerHTML = `<div style="color:var(--light); padding:16px; text-align:center; font-size:13px;">目前沒有額外項目。</div>`;
    } else {
        listEl.innerHTML = extraItems.map((item, i) => {
            extraTotal += item.amount;
            let thumb = item.image
                ? `<img src="${item.image}" onclick="viewExtraItemImage(${i})" title="點擊查看大圖" style="width:26px; height:26px; border-radius:6px; object-fit:cover; cursor:pointer; border:1px solid var(--card-border); flex-shrink:0;">`
                : '';
            return `<div style="display:flex; justify-content:space-between; align-items:center; padding:12px 0; border-bottom:1px solid rgba(0,0,0,0.05); font-size:13px;">
                <span style="display:flex; align-items:center; gap:10px; min-width:0;">
                    ${thumb}
                    <span style="font-weight:700; color:var(--text-main);">${item.desc}</span>
                </span>
                <span style="display:flex; align-items:center; gap:12px; flex-shrink:0;">
                    <span style="font-weight:900; color:var(--primary);">$ ${item.amount.toLocaleString()}</span>
                    <span onclick="deleteExtraItem(${i})" title="刪除" style="cursor:pointer; color:#D32F2F; font-weight:900;">✕</span>
                </span>
            </div>`;
        }).join('');
    }

    totalEl.innerText = (settleTotal + extraTotal).toLocaleString();
}
window.renderStatement = renderStatement;

async function downloadStatementPDF(btn = window.event?.currentTarget) {
    if (!await prepareStudioPdf()) return;
    if (window.settleCheckedIdxs.size === 0 && extraItems.length === 0) {
        await uiAlert("目前沒有任何項目可以匯出，請先到「分潤結算」頁勾選項目，或在這頁新增額外項目。");
        return;
    }
    let role = window.statementRole || '公司';
    let aIdx = stIdx(role).a;
    let total = 0;

    let settleSection = document.getElementById('statement-export-settle-section');
    let settleTb = document.getElementById('statement-export-settle-tb');
    settleTb.innerHTML = '';
    if (window.settleCheckedIdxs.size === 0) {
        settleSection.style.display = 'none';
    } else {
        settleSection.style.display = 'block';
        let n = 1;
        window.settleCheckedIdxs.forEach(idx => {
            let d = getRowData(idx);
            let amt = parseFloat(String(d[aIdx]).replace(/,/g,'')) || 0;
            total += amt;
            settleTb.innerHTML += `<tr style="page-break-inside: avoid;">
                <td style="padding:10px 12px; text-align:left; font-weight:800; border-bottom:1px solid #E5E5EA;">${n}. ${d[3]||''}</td>
                <td style="padding:10px 12px; text-align:right; font-weight:800; border-bottom:1px solid #E5E5EA; white-space:nowrap;">$ ${amt.toLocaleString()}</td>
            </tr>`;
            n++;
        });
    }

    let extraSection = document.getElementById('statement-export-extra-section');
    let extraTb = document.getElementById('statement-export-extra-tb');
    extraTb.innerHTML = '';
    if (extraItems.length === 0) {
        extraSection.style.display = 'none';
    } else {
        extraSection.style.display = 'block';
        let n = 1;
        extraItems.forEach(item => {
            total += item.amount;
            let imgHtml = item.image ? `<br><img src="${item.image}" style="max-width:140px; max-height:100px; margin-top:6px; border-radius:6px; border:1px solid #E5E5EA; display:block;">` : '';
            extraTb.innerHTML += `<tr style="page-break-inside: avoid;">
                <td style="padding:10px 12px; text-align:left; font-weight:800; border-bottom:1px solid #E5E5EA; vertical-align:top;">${n}. ${item.desc}${imgHtml}</td>
                <td style="padding:10px 12px; text-align:right; font-weight:800; border-bottom:1px solid #E5E5EA; vertical-align:top; white-space:nowrap;">$ ${item.amount.toLocaleString()}</td>
            </tr>`;
            n++;
        });
    }

    document.getElementById('statement-export-total').innerText = `$ ${total.toLocaleString()}`;
    document.getElementById('statement-export-title').innerText = `${curY}年 分潤結算單（${role}）`;

    const originalText = btn ? btn.innerHTML : null;
    if (btn) { btn.innerHTML = "⏳ 正在處理..."; btn.style.pointerEvents = 'none'; btn.style.opacity = '0.7'; }

    const el = document.getElementById('statement-export-content');
    el.style.display = 'block';
    let opt = {
        margin: [0.5, 0.5, 0.5, 0.5],
        filename: `${curY}年_分潤結算單.pdf`,
        image: { type: 'jpeg', quality: 0.92 },
        html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait', compress: true },
        pagebreak: { mode: ['css', 'legacy'], avoid: ['tr', 'img'] }
    };
    html2pdf().set(opt).from(el).save().then(() => {
        el.style.display = 'none';
        if (btn) { btn.innerHTML = originalText; btn.style.pointerEvents = 'auto'; btn.style.opacity = '1'; }
    }).catch(err => {
        console.error(err);
        el.style.display = 'none';
        if (btn) { btn.innerHTML = originalText; btn.style.pointerEvents = 'auto'; btn.style.opacity = '1'; }
        alert("匯出 PDF 時發生錯誤。");
    });
}
window.downloadStatementPDF = downloadStatementPDF;

// ================= V3.50 報價單（改版） =================
// 左邊編輯、右邊即時預覽；預覽跟匯出的 PDF 用同一份版型，看到什麼就印出什麼。
// 存檔資料放在 localStorage 'vB_SavedQuotes'（vB_ 開頭，搬家至 Firebase 時會一起備份）。

let qtItems = [
    { name: '', desc: '', spec: '', amount: '' },
    { name: '', desc: '', spec: '', amount: '' },
    { name: '', desc: '', spec: '', amount: '' }
];
let currentEditingQuoteId = null;
let qtDirty = false;
let qtPreviewTimer = null;

const QT_TERM_FIELDS = [
    ['termBasis', 'qt-term-basis', '製作基準'],
    ['termRevision', 'qt-term-revision', '修改次數'],
    ['termAddon', 'qt-term-addon', '追加項目'],
    ['termPayment', 'qt-term-payment', '付款方式'],
    ['termExclude', 'qt-term-exclude', '不含項目']
];

function qtEsc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function qtTodayISO() {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
}
function qtFormatDate(iso) {
    return iso ? String(iso).replace(/-/g, '/') : '';
}
function qtVal(id) { const el = document.getElementById(id); return el ? el.value : ''; }
function qtSet(id, v) { const el = document.getElementById(id); if (el) el.value = v == null ? '' : v; }

function qtToast(msg) {
    let t = document.getElementById('qt-toast');
    if (!t) { t = document.createElement('div'); t.id = 'qt-toast'; document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 1800);
}

// ---------- 存檔清單 ----------
function getSavedQuotes() {
    try { return JSON.parse(localStorage.getItem('vB_SavedQuotes')) || []; } catch (e) { return []; }
}
function saveSavedQuotes(list) { localStorage.setItem('vB_SavedQuotes', JSON.stringify(list)); }

function generateQuoteNo(dateISO) {
    const ymd = String(dateISO || qtTodayISO()).replace(/-/g, '');
    const prefix = `JAYRAN-${ymd}-`;
    let max = 0;
    getSavedQuotes().forEach(q => {
        if (q.id === currentEditingQuoteId) return;
        if (q.no && q.no.startsWith(prefix)) {
            const n = parseInt(q.no.slice(prefix.length), 10);
            if (!isNaN(n) && n > max) max = n;
        }
    });
    return prefix + String(max + 1).padStart(2, '0');
}
function regenerateQuoteNo() {
    qtSet('qt-no', generateQuoteNo(qtVal('qt-date') || qtTodayISO()));
    onQtFormChange();
}
window.regenerateQuoteNo = regenerateQuoteNo;

// ---------- 表單狀態 ----------
function collectQuotationFormState() {
    const state = {
        title: qtVal('qt-title'),
        subtitle: qtVal('qt-subtitle'),
        client: qtVal('qt-client'),
        validity: qtVal('qt-validity'),
        windowPerson: qtVal('qt-window'),
        days: qtVal('qt-days'),
        no: qtVal('qt-no'),
        date: qtVal('qt-date'),
        includeTax: document.getElementById('qt-include-tax') ? document.getElementById('qt-include-tax').checked : true,
        discountFinal: qtVal('qt-discount-final'),
        items: JSON.parse(JSON.stringify(qtItems))
    };
    QT_TERM_FIELDS.forEach(([key, id]) => { state[key] = qtVal(id); });
    return state;
}

function fillQuotationForm(q) {
    qtSet('qt-title', q.title);
    qtSet('qt-subtitle', q.subtitle);
    qtSet('qt-client', q.client);
    qtSet('qt-validity', q.validity);
    qtSet('qt-window', q.windowPerson);
    qtSet('qt-days', q.days);
    qtSet('qt-no', q.no);
    qtSet('qt-date', q.date);
    document.getElementById('qt-include-tax').checked = q.includeTax !== false;
    qtSet('qt-discount-final', q.discountFinal);
    QT_TERM_FIELDS.forEach(([key, id]) => { qtSet(id, q[key]); qeGrow(document.getElementById(id)); });
    qtItems = (q.items && q.items.length > 0)
        ? JSON.parse(JSON.stringify(q.items)).map(it => ({ name: it.name || '', desc: it.desc || '', spec: it.spec || '', amount: it.amount == null ? '' : it.amount }))
        : [{ name: '', desc: '', spec: '', amount: '' }];
}

function calcQuotationTotalsFromState(state) {
    const subtotal = (state.items || []).reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
    const includeTax = state.includeTax !== false;
    const tax = includeTax ? Math.round(subtotal * 0.05) : 0;
    const originalTotal = subtotal + tax;
    const discountFinalVal = parseFloat(state.discountFinal);
    const hasDiscount = !isNaN(discountFinalVal) && discountFinalVal > 0 && discountFinalVal < originalTotal;
    const total = hasDiscount ? discountFinalVal : originalTotal;
    const discountAmount = hasDiscount ? (originalTotal - discountFinalVal) : 0;
    // V3.52：優惠後金額是含稅價時，反推優惠後的未稅與稅金（未稅＝含稅÷1.05 四捨五入，稅金＝差額）
    const discountedNet = hasDiscount ? (includeTax ? Math.round(total / 1.05) : total) : subtotal;
    const discountedTax = hasDiscount ? (total - discountedNet) : tax;
    return { subtotal, tax, total, includeTax, originalTotal, hasDiscount, discountAmount, discountedNet, discountedTax };
}

function calcQuotationTotal(state = collectQuotationFormState()) {
    const t = calcQuotationTotalsFromState(state);
    const setText = (id, v) => { const el = document.getElementById(id); if (el) el.innerText = v; };
    setText('qt-subtotal', t.subtotal.toLocaleString());
    setText('qt-tax', t.tax.toLocaleString());
    setText('qt-total', t.total.toLocaleString());
    setText('qt-total-label', t.includeTax ? '總價（含稅）' : '總價（未稅）');
    setText('qt-orig-total', t.originalTotal.toLocaleString());
    const origLine = document.getElementById('qt-orig-line');
    if (origLine) origLine.style.display = t.hasDiscount ? 'flex' : 'none';
    const dal = document.getElementById('qt-disc-amt-line');
    if (dal) dal.style.display = t.hasDiscount ? 'flex' : 'none';
    setText('qt-disc-amt', t.discountAmount.toLocaleString());
    const showDiscBreakdown = t.hasDiscount && t.includeTax;
    const dnl = document.getElementById('qt-disc-net-line');
    const dtl = document.getElementById('qt-disc-tax-line');
    if (dnl) dnl.style.display = showDiscBreakdown ? 'flex' : 'none';
    if (dtl) dtl.style.display = showDiscBreakdown ? 'flex' : 'none';
    setText('qt-disc-net', t.discountedNet.toLocaleString());
    setText('qt-disc-tax', t.discountedTax.toLocaleString());
    return t;
}
window.calcQuotationTotal = calcQuotationTotal;

function updateQtStatusChip() {
    const chip = document.getElementById('qt-status-chip');
    if (!chip) return;
    let text;
    if (currentEditingQuoteId) {
        const q = getSavedQuotes().find(x => x.id === currentEditingQuoteId);
        text = q ? `已存檔・${q.savedAt}` : '編輯中';
    } else {
        text = '新報價單・尚未存檔';
    }
    if (qtDirty) text += '・有修改還沒存';
    if (chip.textContent !== text) chip.textContent = text;
    chip.classList.toggle('dirty', qtDirty);
}

function markQtDirty(v) {
    qtDirty = v;
    updateQtStatusChip();
}

function onQtFormChange() {
    if (!qtDirty) markQtDirty(true);
    refreshQtPreview();
}
window.onQtFormChange = onQtFormChange;

// ---------- 服務項目 ----------
function renderQtItems() {
    const container = document.getElementById('qt-items-list');
    if (!container) return;
    if (qtItems.length === 0) {
        container.innerHTML = `<div class="qt-items-empty">還沒有服務項目</div>`;
    } else {
        const last = qtItems.length - 1;
        container.innerHTML = qtItems.map((item, i) => `
            <div class="qt-item-card qe-item">
                <div class="qt-item-num">${i + 1}</div>
                <input type="text" value="${qtEsc(item.name)}" oninput="updateQtItem(${i}, 'name', this.value)" class="qt-input qe-name">
                <textarea rows="1" oninput="qeGrow(this); updateQtItem(${i}, 'desc', this.value)" class="qt-input qe-ta qe-desc">${qtEsc(item.desc)}</textarea>
                <input type="text" value="${qtEsc(item.spec)}" oninput="updateQtItem(${i}, 'spec', this.value)" class="qt-input">
                <input type="number" value="${qtEsc(item.amount)}" oninput="this.classList.toggle('qt-neg', parseFloat(this.value) < 0); updateQtItem(${i}, 'amount', this.value)" onwheel="this.blur()" class="qt-input qe-amt ${parseFloat(item.amount) < 0 ? 'qt-neg' : ''}">
                <div class="qt-item-actions">
                    <button class="qt-icon-btn" onclick="moveQtItem(${i}, -1)" title="往上移" ${i === 0 ? 'disabled' : ''}>↑</button>
                    <button class="qt-icon-btn" onclick="moveQtItem(${i}, 1)" title="往下移" ${i === last ? 'disabled' : ''}>↓</button>
                    <button class="qt-icon-btn" onclick="duplicateQtItem(${i})" title="複製這一項">⧉</button>
                    <button class="qt-icon-btn danger" onclick="deleteQtItem(${i})" title="刪除這一項">✕</button>
                </div>
            </div>
        `).join('');
        container.querySelectorAll('textarea.qe-ta').forEach(qeGrow);
    }
    refreshQtPreview();
}
window.renderQtItems = renderQtItems;

function addQuotationItem() {
    qtItems.push({ name: '', desc: '', spec: '', amount: '' });
    markQtDirty(true);
    renderQtItems();
    const inputs = document.querySelectorAll('#qt-items-list .qt-item-card:last-child input');
    if (inputs[0]) inputs[0].focus();
}
window.addQuotationItem = addQuotationItem;

function deleteQtItem(i) {
    qtItems.splice(i, 1);
    markQtDirty(true);
    renderQtItems();
}
window.deleteQtItem = deleteQtItem;

function moveQtItem(i, dir) {
    const j = i + dir;
    if (j < 0 || j >= qtItems.length) return;
    [qtItems[i], qtItems[j]] = [qtItems[j], qtItems[i]];
    markQtDirty(true);
    renderQtItems();
}
window.moveQtItem = moveQtItem;

function duplicateQtItem(i) {
    qtItems.splice(i + 1, 0, JSON.parse(JSON.stringify(qtItems[i])));
    markQtDirty(true);
    renderQtItems();
}
window.duplicateQtItem = duplicateQtItem;

function updateQtItem(i, field, value) {
    if (!qtItems[i]) return;
    qtItems[i][field] = value;
    onQtFormChange();
}
window.updateQtItem = updateQtItem;

// ---------- 客戶自動完成 ----------
function populateQtClientList() {
    const dl = document.getElementById('qt-client-list');
    if (!dl) return;
    const names = new Set();
    (vipClients || []).forEach(c => c && names.add(c));
    Object.keys(invoiceVips || {}).forEach(k => {
        if (invoiceVips[k] && invoiceVips[k].full) names.add(invoiceVips[k].full);
    });
    getSavedQuotes().forEach(q => { if (q.client && q.client.trim()) names.add(q.client.trim()); });
    dl.innerHTML = Array.from(names).sort((a, b) => a.localeCompare(b, 'zh-Hant')).map(n => `<option value="${qtEsc(n)}"></option>`).join('');
}

// ---------- 預設條款 ----------
function termsAreEmpty() {
    return QT_TERM_FIELDS.every(([, id]) => !qtVal(id).trim());
}
function saveDefaultTerms() {
    const obj = {};
    QT_TERM_FIELDS.forEach(([key, id]) => { obj[key] = qtVal(id); });
    if (Object.values(obj).every(v => !String(v).trim())) { uiAlert("條款都是空的，先填一些內容再存成預設。"); return; }
    localStorage.setItem('vB_QuoteDefaultTerms', JSON.stringify(obj));
    qtToast('已存成預設條款');
}
window.saveDefaultTerms = saveDefaultTerms;

function getDefaultTerms() {
    try { return JSON.parse(localStorage.getItem('vB_QuoteDefaultTerms')); } catch (e) { return null; }
}
function applyDefaultTerms() {
    const obj = getDefaultTerms();
    if (!obj) return false;
    QT_TERM_FIELDS.forEach(([key, id]) => { qtSet(id, obj[key] || ''); qeGrow(document.getElementById(id)); });
    return true;
}
async function applyDefaultTermsClick() {
    if (!getDefaultTerms()) { await uiAlert("還沒有存過預設條款。先把條款填好，按「存成預設條款」，之後就能一鍵套用。"); return; }
    if (!termsAreEmpty() && !(await uiConfirm("目前填的條款會被預設條款蓋掉，確定要套用嗎？", "套用預設條款"))) return;
    applyDefaultTerms();
    onQtFormChange();
    qtToast('已套用預設條款');
}
window.applyDefaultTermsClick = applyDefaultTermsClick;

// ---------- 版型（預覽跟 PDF 共用） ----------
function qtFormatTerm(val) {
    const lines = String(val).split('\n').map(s => s.trim()).filter(s => s);
    if (lines.length === 0) return '';
    if (lines.length === 1) return qtEsc(lines[0]);
    return lines.map(l => `<div style="margin-bottom:3px;">● ${qtEsc(l)}</div>`).join('');
}

function buildQuoteDocHTML(state, t, opts = {}) {
    const e = qtEsc;
    const preview = !!opts.preview;
    const ph = (txt) => preview ? `<span style="color:#C7C7CC;">${txt}</span>` : '－';
    const items = (state.items || []).filter(it => String(it.name || '').trim() !== '' || parseFloat(it.amount) > 0);
    const cell = 'border:1px solid #1D1D1F; padding:7px 8px; vertical-align:top;';

    const metaCell = (label, val) => `<div><div style="color:#8E8E93; font-size:11px; margin-bottom:2px;">${label}</div><div style="font-weight:700; font-size:12.5px;">${val}</div></div>`;
    let meta = metaCell('報價單號', state.no ? e(state.no) : ph('（單號）'))
        + metaCell('報價日期', state.date ? e(qtFormatDate(state.date)) : ph('（日期）'))
        + metaCell('客戶名稱', String(state.client || '').trim() ? e(state.client.trim()) : ph('（客戶名稱）'))
        + metaCell('報價效期', String(state.validity || '').trim() ? e(state.validity.trim()) : ph('（報價效期）'));
    if (String(state.windowPerson || '').trim()) meta += metaCell('案件窗口', e(state.windowPerson.trim()));
    if (String(state.days || '').trim()) meta += metaCell('製作天數', e(state.days.trim()));

    const title = String(state.title || '').trim() ? e(state.title.trim()) : ph('（案件標題）');
    const subtitle = String(state.subtitle || '').trim() ? `<div style="font-size:12px; color:#8E8E93; margin-top:4px;">${e(state.subtitle.trim())}</div>` : '';

    const rowsHtml = items.length
        ? items.map((it, i) => `<tr style="page-break-inside:avoid;">
            <td style="${cell} text-align:center;">${i + 1}</td>
            <td style="${cell} text-align:left; font-weight:700;">${e(it.name)}</td>
            <td style="${cell} text-align:left; color:#475467; line-height:1.55;">${e(it.desc || '').replace(/\n/g, '<br>')}</td>
            <td style="${cell} text-align:center;">${e(it.spec || '')}</td>
            <td style="${cell} text-align:right; white-space:nowrap; ${(parseFloat(it.amount) || 0) < 0 ? 'font-weight:900; color:#D32F2F;' : 'font-weight:800;'}">${(parseFloat(it.amount) || 0).toLocaleString()}</td>
        </tr>`).join('')
        : `<tr><td colspan="5" style="${cell} text-align:center; color:#C7C7CC; padding:22px;">${preview ? '左邊填了服務項目，這裡就會出現' : ''}</td></tr>`;

    const lab = `${cell} text-align:right; color:#667085;`;
    const val = `${cell} text-align:right; font-weight:700; white-space:nowrap;`;
    let foot = `<tr style="page-break-inside:avoid;"><td colspan="4" style="${lab}">未稅小計</td><td style="${val}">${t.subtotal.toLocaleString()}</td></tr>`;
    if (t.includeTax) foot += `<tr style="page-break-inside:avoid;"><td colspan="4" style="${lab}">營業稅 5%</td><td style="${val}">${t.tax.toLocaleString()}</td></tr>`;
    if (t.hasDiscount) {
        foot += `<tr style="page-break-inside:avoid;"><td colspan="4" style="${lab}">原價合計</td><td style="${val} text-decoration:line-through; color:#999;">${t.originalTotal.toLocaleString()}</td></tr>`;
        foot += `<tr style="page-break-inside:avoid;"><td colspan="4" class="qt-red" style="${cell} text-align:right; color:#D32F2F; font-weight:900; font-size:13px;">優惠折扣</td><td class="qt-red" style="${cell} text-align:right; color:#D32F2F; font-weight:900; font-size:14px; white-space:nowrap;">-${t.discountAmount.toLocaleString()}</td></tr>`;
        if (t.includeTax) {
            foot += `<tr style="page-break-inside:avoid;"><td colspan="4" style="${lab}">優惠後未稅</td><td style="${val}">${t.discountedNet.toLocaleString()}</td></tr>`;
            foot += `<tr style="page-break-inside:avoid;"><td colspan="4" style="${lab}">優惠後營業稅 5%</td><td style="${val}">${t.discountedTax.toLocaleString()}</td></tr>`;
        }
    }
    foot += `<tr style="page-break-inside:avoid;">
        <td colspan="4" class="qt-yellow" style="${cell} text-align:right; font-weight:900; font-size:14px;">${t.includeTax ? '總價（含稅）' : '總價（未稅）'}</td>
        <td class="qt-yellow" style="${cell} text-align:right; font-weight:900; font-size:14px; white-space:nowrap;">NT$ ${t.total.toLocaleString()}</td>
    </tr>`;

    const terms = QT_TERM_FIELDS.map(([key, , label]) => [label, state[key]]).filter(([, v]) => String(v || '').trim());
    const termsHtml = terms.length ? `
        <div class="qt-terms-block" style="margin-top:22px; page-break-inside:avoid; break-inside:avoid;">
            <div style="background:#1D1D1F; color:#FFF; font-weight:800; padding:8px 14px; font-size:13px;">合作與交付說明</div>
            <table style="page-break-inside:avoid; break-inside:avoid;">
                <colgroup><col style="width:96px;"><col></colgroup>
                <tbody>${terms.map(([label, v]) => `<tr style="page-break-inside:avoid;">
                    <td class="qt-yellow" style="${cell} font-weight:800; text-align:left;">${label}</td>
                    <td style="${cell} text-align:left; color:#475467; line-height:1.6;">${qtFormatTerm(v)}</td>
                </tr>`).join('')}</tbody>
            </table>
        </div>` : '';

    return `
        <div style="background:#1D1D1F; color:#FFF; padding:16px 20px; display:flex; justify-content:space-between; align-items:baseline; gap:20px; margin-bottom:22px;">
            <div style="font-size:20px; font-weight:900; letter-spacing:1px; white-space:nowrap;">JAYRAN 杰冉影像工作室</div>
            <div style="font-size:15px; font-weight:700; letter-spacing:3px; white-space:nowrap;">QUOTATION</div>
        </div>
        <div style="margin-bottom:18px;">
            <div style="font-size:20px; font-weight:900; line-height:1.3;">${title}</div>
            ${subtitle}
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px 40px; margin-bottom:18px;">${meta}</div>
        <table style="border:1px solid #1D1D1F;">
            <colgroup><col style="width:40px;"><col style="width:22%;"><col><col style="width:80px;"><col style="width:136px;"></colgroup>
            <thead><tr>
                <th style="text-align:center;">項次</th>
                <th style="text-align:left;">服務項目</th>
                <th style="text-align:left;">製作內容</th>
                <th style="text-align:center;">規格／數量</th>
                <th style="text-align:right;">金額（NTD）</th>
            </tr></thead>
            <tbody>${rowsHtml}</tbody>
            <tfoot>${foot}</tfoot>
        </table>
        ${termsHtml}
        <div class="qt-sign-block" style="display:flex; justify-content:space-between; align-items:center; margin-top:32px; font-size:12px; page-break-inside:avoid; break-inside:avoid;">
            <div>
                <div style="font-weight:700; margin-bottom:14px;">客戶確認</div>
                <div>簽章：＿＿＿＿＿＿＿＿＿＿＿＿</div>
                <div style="margin-top:10px;">日期：＿＿＿＿＿＿＿＿＿＿＿＿</div>
            </div>
            <div style="display:flex; align-items:center; gap:14px;">
                <div style="font-weight:700;">報價單位</div>
                <div style="font-weight:900; font-size:12px;">JAYRAN 杰冉影像工作室</div>
            </div>
        </div>
    `;
}

// ---------- 即時預覽 ----------
function refreshQtPreview() {
    const state = collectQuotationFormState();
    const totals = calcQuotationTotal(state);
    clearTimeout(qtPreviewTimer);
    if (!document.getElementById('qt-preview-dialog')?.open) return;
    qtPreviewTimer = setTimeout(() => paintStudioQuotePreview(state, totals), 140);
}

function paintStudioQuotePreview(state, totals) {
    const dialog = document.getElementById('qt-preview-dialog');
    if (!dialog?.open) return;
    const paper = document.getElementById('qt-preview-paper');
    paper.innerHTML = buildQuoteDocHTML(state, totals, { preview: true });
    requestAnimationFrame(fitQtPreview);
}

function openStudioQuotePreview() {
    const dialog = document.getElementById('qt-preview-dialog');
    dialog.showModal();
    const state = collectQuotationFormState();
    paintStudioQuotePreview(state, calcQuotationTotalsFromState(state));
}

function fitQtPreview() {
    if (!document.getElementById('qt-preview-dialog')?.open) return;
    const pane = document.getElementById('qt-preview-pane');
    const paper = document.getElementById('qt-preview-paper');
    const scaler = document.getElementById('qt-preview-scaler');
    const scale = Math.min(1, Math.max(0, (pane.clientWidth - 32) / 794));
    const height = paper.offsetHeight;
    paper.style.transform = `scale(${scale})`;
    scaler.style.width = `${794 * scale}px`;
    scaler.style.height = `${height * scale}px`;
    document.getElementById('qt-preview-scale').textContent = `${Math.round(scale * 100)}%`;
}
function qeGrow(el) {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = (el.scrollHeight + 2) + 'px';
}
window.qeGrow = qeGrow;
window.addEventListener('resize', () => { if (window.qtInitialized) fitQtPreview(); });

// ---------- 頁面進入點 ----------
function renderQuotationPage() {
    if (!window.qtInitialized) {
        window.qtInitialized = true;
        if (!qtVal('qt-date')) qtSet('qt-date', qtTodayISO());
        if (!qtVal('qt-no')) qtSet('qt-no', generateQuoteNo(qtVal('qt-date')));
        if (termsAreEmpty()) applyDefaultTerms();
        renderQtItems();
    }
    populateQtClientList();
    updateQtStatusChip();
    refreshQtPreview();
}
window.renderQuotationPage = renderQuotationPage;

// ---------- 新增／儲存／另存 ----------
async function newQuotation() {
    if (qtDirty && !(await uiConfirm("目前這份報價單有修改還沒存，開新的會把這些修改丟掉。確定要開新的嗎？", "開新報價單"))) return;
    currentEditingQuoteId = null;
    fillQuotationForm({ includeTax: true, items: [] });
    qtItems = [
        { name: '', desc: '', spec: '', amount: '' },
        { name: '', desc: '', spec: '', amount: '' },
        { name: '', desc: '', spec: '', amount: '' }
    ];
    qtSet('qt-date', qtTodayISO());
    qtSet('qt-no', generateQuoteNo(qtTodayISO()));
    applyDefaultTerms();
    markQtDirty(false);
    renderQtItems();
    const titleEl = document.getElementById('qt-title');
    if (titleEl) titleEl.focus();
}
window.newQuotation = newQuotation;

// 存目前這份：從舊報價單載入的會直接覆蓋原本那筆；全新的會新增一筆。回傳 true 代表有存成功
function saveCurrentQuotationSnapshot() {
    const state = collectQuotationFormState();
    if (!state.title || !state.title.trim()) return false;
    if (!state.date) { state.date = qtTodayISO(); qtSet('qt-date', state.date); }
    if (!state.no || !state.no.trim()) { state.no = generateQuoteNo(state.date); qtSet('qt-no', state.no); }

    let list = getSavedQuotes();
    const now = new Date();
    const savedAtLabel = `${now.getFullYear()}/${String(now.getMonth()+1).padStart(2,'0')}/${String(now.getDate()).padStart(2,'0')} ${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;

    try {
        const idx = currentEditingQuoteId ? list.findIndex(q => q.id === currentEditingQuoteId) : -1;
        if (idx !== -1) {
            list[idx] = { ...state, id: currentEditingQuoteId, savedAt: savedAtLabel };
            const [cur] = list.splice(idx, 1);
            list.unshift(cur);
        } else {
            const newId = 'q_' + Date.now();
            list.unshift({ ...state, id: newId, savedAt: savedAtLabel });
            if (list.length > 100) list = list.slice(0, 100);
            currentEditingQuoteId = newId;
        }
        saveSavedQuotes(list);
    } catch (e) {
        console.error(e);
        uiAlert("儲存失敗，瀏覽器空間可能滿了。可以到「匯入舊報價單」刪掉幾份不用的再試一次。");
        return false;
    }
    markQtDirty(false);
    populateQtClientList();
    return true;
}

async function manualSaveQuotation() {
    if (!qtVal('qt-title').trim()) { await uiAlert("先填「案件標題」才能儲存，之後要從清單找回來也是看標題。"); document.getElementById('qt-title').focus(); return; }
    if (saveCurrentQuotationSnapshot()) qtToast('已儲存');
}
window.manualSaveQuotation = manualSaveQuotation;

async function saveQuotationAsNew() {
    if (!qtVal('qt-title').trim()) { await uiAlert("先填「案件標題」才能另存。"); document.getElementById('qt-title').focus(); return; }
    currentEditingQuoteId = null;
    qtSet('qt-date', qtTodayISO());
    qtSet('qt-no', generateQuoteNo(qtTodayISO()));
    if (saveCurrentQuotationSnapshot()) {
        refreshQtPreview();
        qtToast(`已另存成新的一份：${qtVal('qt-no')}`);
    }
}
window.saveQuotationAsNew = saveQuotationAsNew;

// ---------- 匯入舊報價單 ----------
function toggleQuoteImportMenu(e) {
    e.stopPropagation();
    const menu = document.getElementById('quote-import-menu');
    if (menu.style.display === 'block') { menu.style.display = 'none'; return; }
    const search = document.getElementById('quote-import-search');
    if (search) search.value = '';
    renderQuoteImportMenu();
    menu.style.display = 'block';
    if (search) setTimeout(() => search.focus(), 30);
}
window.toggleQuoteImportMenu = toggleQuoteImportMenu;

function renderQuoteImportMenu() {
    const listEl = document.getElementById('quote-import-list');
    if (!listEl) return;
    const all = getSavedQuotes();
    if (all.length === 0) {
        listEl.innerHTML = `<div style="padding:20px; text-align:center; color:var(--light); font-size:12px; font-weight:700; line-height:1.6;">還沒有存過報價單<br>按「儲存」或「匯出 PDF」之後，就會出現在這裡</div>`;
        return;
    }
    const kw = qtVal('quote-import-search').trim().toLowerCase();
    const list = kw ? all.filter(q => [q.title, q.client, q.no].some(v => String(v || '').toLowerCase().includes(kw))) : all;
    if (list.length === 0) {
        listEl.innerHTML = `<div style="padding:20px; text-align:center; color:var(--light); font-size:12px; font-weight:700;">找不到符合「${qtEsc(kw)}」的報價單</div>`;
        return;
    }
    listEl.innerHTML = list.map(q => {
        const total = calcQuotationTotalsFromState(q).total;
        const sub = [q.client, q.no || '', q.savedAt].filter(Boolean).map(qtEsc).join('　');
        return `
        <div class="qt-import-row ${q.id === currentEditingQuoteId ? 'current' : ''}" onclick="loadSavedQuotation('${q.id}')">
            <div style="min-width:0; flex:1;">
                <div style="display:flex; justify-content:space-between; gap:8px;">
                    <span style="font-weight:800; font-size:13px; color:#1D1D1F; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${qtEsc(q.title || '(未命名)')}</span>
                    <span style="font-weight:800; font-size:12px; color:#C89B2C; flex-shrink:0;">$ ${total.toLocaleString()}</span>
                </div>
                <div style="font-size:11px; color:var(--light); margin-top:2px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${sub}</div>
            </div>
            <span class="qt-import-del" onclick="deleteSavedQuotation('${q.id}', event)" title="刪除這份存檔">✕</span>
        </div>`;
    }).join('');
}
window.renderQuoteImportMenu = renderQuoteImportMenu;

async function loadSavedQuotation(id) {
    const q = getSavedQuotes().find(x => x.id === id);
    if (!q) return;
    document.getElementById('quote-import-menu').style.display = 'none';
    if (qtDirty && id !== currentEditingQuoteId && !(await uiConfirm("目前這份報價單有修改還沒存，載入別份會把這些修改丟掉。確定要載入嗎？", "載入舊報價單"))) return;

    const fallbackDate = q.savedAt ? q.savedAt.split(' ')[0].replace(/\//g, '-') : qtTodayISO();
    fillQuotationForm({ ...q, date: q.date || fallbackDate });
    currentEditingQuoteId = q.id;
    if (!qtVal('qt-no')) qtSet('qt-no', generateQuoteNo(qtVal('qt-date')));
    markQtDirty(false);
    renderQtItems();
    qtToast(`已載入：${q.title || '(未命名)'}`);
}
window.loadSavedQuotation = loadSavedQuotation;

async function deleteSavedQuotation(id, ev) {
    if (ev) ev.stopPropagation();
    const q = getSavedQuotes().find(x => x.id === id);
    if (!(await uiConfirm(`確定要刪除「${q ? (q.title || '(未命名)') : '這份'}」的存檔嗎？刪掉就找不回來了。`, "刪除報價單存檔"))) return;
    saveSavedQuotes(getSavedQuotes().filter(x => x.id !== id));
    if (currentEditingQuoteId === id) { currentEditingQuoteId = null; markQtDirty(true); }
    renderQuoteImportMenu();
    document.getElementById('quote-import-menu').style.display = 'block';
}
window.deleteSavedQuotation = deleteSavedQuotation;

// ---------- 匯出 PDF ----------
async function downloadQuotationPDF(btn) {
    if (!await prepareStudioPdf()) return;
    const state = collectQuotationFormState();
    if (!state.title.trim()) { await uiAlert("請先填「案件標題」再匯出。"); document.getElementById('qt-title').focus(); return; }
    const validItems = state.items.filter(it => String(it.name || '').trim() !== '' || parseFloat(it.amount) > 0);
    if (validItems.length === 0) { await uiAlert("請至少填一項服務項目再匯出。"); return; }

    // 匯出同時自動存檔，之後可以從「匯入舊報價單」找回來
    saveCurrentQuotationSnapshot();
    const finalState = collectQuotationFormState();
    const totals = calcQuotationTotalsFromState(finalState);

    const el = document.getElementById('qt-export-content');
    el.innerHTML = buildQuoteDocHTML(finalState, totals, { preview: false });

    const originalText = btn ? btn.innerHTML : null;
    if (btn) { btn.innerHTML = "⏳ 正在處理..."; btn.style.pointerEvents = 'none'; btn.style.opacity = '0.7'; }
    const restore = () => {
        el.style.display = 'none';
        if (btn) { btn.innerHTML = originalText; btn.style.pointerEvents = 'auto'; btn.style.opacity = '1'; }
    };

    el.style.display = 'block';
    const safeTitle = finalState.title.trim().replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_');
    const opt = {
        margin: [0.3, 0.35, 0.3, 0.35],
        filename: `${safeTitle}_報價單.pdf`,
        image: { type: 'jpeg', quality: 0.92 },
        html2canvas: { scale: 3, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait', compress: true },
        pagebreak: { mode: ['css'], avoid: ['tr', '.qt-terms-block', '.qt-sign-block'] }
    };
    html2pdf().set(opt).from(el).save().then(() => {
        restore();
        qtToast('已匯出 PDF 並存檔');
    }).catch(err => {
        console.error(err);
        restore();
        alert("匯出 PDF 時發生錯誤。");
    });
}
window.downloadQuotationPDF = downloadQuotationPDF;

function updateMonthlyReport() {
    const container = document.getElementById('report-cards-container'); 
    if(!container) return;
    container.innerHTML = ''; 
    let count = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    let hasData = false;

    let monthStats = {};
    for(let i=0; i<count; i++) {
        let d = getRowData(i);
        if (!d[0]) continue;
        let m = monthStats[d[0]] || { n:0, t:0, r:0, re:0, c1:0, c2:0, c3:0, ct:0 };
        m.n += rowNet(d);
        m.t += parseFloat(String(d[11]).replace(/,/g,'')) || 0;
        m.r += (parseFloat(String(d[8]).replace(/,/g,'')) || 0) + (parseFloat(String(d[12]).replace(/,/g,'')) || 0);
        m.re += parseFloat(String(d[13]).replace(/,/g,'')) || 0;
        m.c1 += parseFloat(String(d[17]).replace(/,/g,'')) || 0;
        m.c2 += parseFloat(String(d[18]).replace(/,/g,'')) || 0;
        m.c3 += parseFloat(String(d[19]).replace(/,/g,'')) || 0;
        m.ct++;
        monthStats[d[0]] = m;
    }
    
    for(let mNum=1; mNum<=12; mNum++) {
        let mStr = `${curY}-${String(mNum).padStart(2,'0')}`;
        let s = monthStats[mStr];
        if(s && s.ct > 0) {
            let { n, t, r, re, c1, c2, c3, ct } = s;
            hasData = true;
            container.innerHTML += `
            <div class="jelly-card" onclick="this.classList.toggle('expanded')">
                <div class="jelly-header">
                    <div style="display:flex; align-items:center; gap:12px;">
                        <div class="jelly-month">${mNum} 月 <span class="jelly-arrow" style="font-size: 14px; color: var(--light); transition: 0.3s; display: inline-block;">▼</span></div>
                        <div style="font-size:12px; font-weight:800; color:var(--light); background: rgba(0,0,0,0.04); padding: 4px 10px; border-radius: 50px;">${ct} 件</div>
                    </div>
                    <div class="jelly-total">$ ${t.toLocaleString()}</div>
                </div>
                <div class="jelly-body">
                    <div class="jelly-stat"><span class="jelly-label">未稅總收</span><span class="jelly-val">$ ${n.toLocaleString()}</span></div>
                    <div class="jelly-stat"><span class="jelly-label">待收餘額</span><span class="jelly-val" style="color:#FF3B30;">$ ${re.toLocaleString()}</span></div>
                    <div class="jelly-stat"><span class="jelly-label">已收金額</span><span class="jelly-val" style="color:#00D26A;">$ ${r.toLocaleString()}</span></div>
                    <div class="jelly-stat"><span class="jelly-label">公司分潤</span><span class="jelly-val">$ ${c1.toLocaleString()}</span></div>
                    <div class="jelly-stat"><span class="jelly-label">老闆分潤</span><span class="jelly-val">$ ${c2.toLocaleString()}</span></div>
                </div>
            </div>`;
        }
    }
    if(!hasData) {
        container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 50px; color: var(--light); font-weight: 800; font-size: 15px;">尚無任何月份的營收資料</div>`;
    }
}

// V3.57：請款系統的資料來源有兩種
// 1. 一般搜尋：上面打客戶或月份（只找目前年度）
// 2. 從合約頁按「匯到請款系統」帶過來的指定案子（window._billSource，可以跨年度、跨客戶）
window._billSource = null;
function clearBillSource() { window._billSource = null; }
window.clearBillSource = clearBillSource;

function roundBillingAmount(amount) {
    return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function billingAmounts(record, parts = rowParts(record)) {
    const gross = roundBillingAmount(parts.reduce((sum, part) => sum + part.total, 0));
    const paid = roundBillingAmount(addonNum(record[8]) + addonNum(record[12]));
    return { gross, paid, due: Math.max(0, roundBillingAmount(gross - paid)) };
}

function contractBillingReason(record, due) {
    if (!String(record[3] || '').trim()) return '缺少案件名稱';
    if (due <= 0) return '無待收餘額';
    if (record.receivable?.billedAt) return '已請款';
    if (record[24] === '完') return '';
    return record[24] === '製' ? '尚未交件' : '交件狀態未確認';
}

function caseWithReceipt(record, amount) {
    const next = { ...record, 12: String(roundBillingAmount(addonNum(record[12]) + amount)),
        receivable: { ...record.receivable, lastReceivedAt: contractToday() } };
    recalcRowValues(next);
    next[13] = String(roundBillingAmount(addonNum(next[13])));
    return next;
}

function readBillingCase(year, row) {
    return JSON.parse(localStorage.getItem(`d_${year}_${row}`)) || {};
}

function billingCaseSignature(record) {
    return JSON.stringify([record[1], record[2], record[3], record[5], record[25]]);
}

function saveBillingCase(year, row, record) {
    if (String(year) === String(curY)) setRowData(row, record);
    else localStorage.setItem(`d_${year}_${row}`, JSON.stringify(record));
}

function openBillingCases(source) {
    window._billSource = source;
    studioBillingPending = true;
    return switchSlide(3);
}

function openContractBilling(name, cases, { fromReceivables = false, manual = new Map() } = {}) {
    return openBillingCases({
        label: name, contract: true, balanceOnly: true, fromReceivables,
        rows: cases.map(({ year, row, record }) => ({
            year, row, signature: billingCaseSignature(record), checked: manual.get(`${year}_${row}`)?.checked
        }))
    });
}

let billingResultEntries = [];

function setContractBillingClient(selected, fallback, initialize = false) {
    const input = document.getElementById('inv-official-name');
    if (!initialize && input.value !== input.dataset.autoContractClient) return;
    const entries = selected.length ? selected : fallback;
    const clients = new Set(entries.map(entry => String(entry.record[2] || '').trim()));
    const client = clients.size === 1 ? clients.values().next().value : '';
    input.value = client ? resolveOfficialClientName(client) : '';
    input.dataset.autoContractClient = input.value;
}

function refreshBillingStatus() {
    const button = document.getElementById('inv-mark-billed');
    if (!button) return;
    const selected = Array.from(document.querySelectorAll('#inv-list-wrapper .quote-cb:checked'));
    button.disabled = !selected.some(checkbox => {
        const record = billingResultEntries[Number(checkbox.dataset.billingEntry)]?.record;
        return record && !record.receivable?.billedAt && billingAmounts(record).due > 0;
    });
}

function markSelectedCasesBilled() {
    if (!document.getElementById('inv-mark-billed')) return;
    const discount = resolveDiscountPercent(document.getElementById('inv-discount-input').value);
    if (discount !== 100) {
        uiAlert('這張請款單有臨時折扣。請先在案件明細或合約更新成交金額，再標記已請款。');
        return;
    }
    let count = 0;
    try {
        for (const checkbox of document.querySelectorAll('#inv-list-wrapper .quote-cb:checked')) {
            const entry = billingResultEntries[Number(checkbox.dataset.billingEntry)];
            if (!entry) continue;
            const record = readBillingCase(entry.year, entry.row);
            const amount = billingAmounts(record);
            const displayed = billingAmounts(entry.record);
            if (billingCaseSignature(record) !== billingCaseSignature(entry.record) ||
                record.receivable?.billedAt || amount.due <= 0 ||
                amount.gross !== displayed.gross || amount.paid !== displayed.paid) continue;
            const next = { ...record, receivable: { ...record.receivable, billedAt: contractToday() } };
            saveBillingCase(entry.year, entry.row, next);
            entry.record = next;
            if (window._billSource?.fromReceivables) window._billSource.markedBilled = true;
            const badge = checkbox.closest('.quote-data-row').querySelector('.bill-status-label');
            if (window._billSource?.contract) entry.reason = contractBillingReason(next, amount.due);
            badge.textContent = entry.reason || '已請款';
            badge.hidden = false;
            count++;
        }
    } catch {
        uiAlert(`已標記 ${count} 筆。其餘案件儲存失敗，請檢查瀏覽器儲存空間後再試。`);
        refreshBillingStatus();
        return;
    }
    refreshBillingStatus();
    if (count) qtToast(`已標記 ${count} 筆案件為已請款`);
    else qtToast('案件資料已更新，請重新開啟請款清單。');
}

// V3.70 合約折扣在請款系統要看得到，而且有合約折扣的案子不能再打一次折
function contractDiscInfo(d) {
    const pct = itemDiscountPercent(d);
    if (!d || !d[25] || pct >= 100) return null;
    const addon = addonSum(d);
    const origBase = itemList(d).length ? itemRawSum(d) : (addonNum(d[26]) || addonNum(d[9]));
    const nowBase = itemList(d).length ? itemNets(d).reduce((t, it) => t + it.net, 0) : addonNum(d[9]);
    return { name: String(d[25]), pct, label: formatDiscountLabel(pct), origBase, saved: origBase - nowBase, addon };
}

function runQuoteSearch() {
    let sc = document.getElementById('qC').value.trim().toLowerCase(), sm = document.getElementById('qM').value.trim().padStart(2,'0'), rowCount = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    const src = window._billSource;

    let emptyState = document.getElementById('quote-empty-state');
    let resultBody = document.getElementById('quote-result-body');
    let invWrapper = document.getElementById('inv-list-wrapper');
    let banner = document.getElementById('bill-source-banner');

    let results = null;
    if (src) {
        results = [];
        src.rows.forEach(({ year, row, signature, checked }) => {
            let d = {};
            try { d = readBillingCase(year, row); } catch {}
            if (!d[3] || (src.contract && !String(d[3]).trim()) || (signature && signature !== billingCaseSignature(d))) return;
            const entry = { year, row, record: d };
            if (src.contract) {
                entry.parts = rowParts(d);
                entry.amounts = billingAmounts(d, entry.parts);
                entry.reason = contractBillingReason(d, entry.amounts.due);
                entry.checked = checked ?? !entry.reason;
            }
            results.push(entry);
        });
        document.getElementById('inv-cust-info').innerText = src.contract
            ? `合約：${src.label}`
            : (src.client ? `客戶：${src.client}` : '單筆案件');
        if (src.contract) {
            setContractBillingClient(results.filter(entry => entry.checked), results, true);
        } else {
            document.getElementById('inv-official-name').value = src.client ? resolveOfficialClientName(src.client) : '';
        }
        const srcDisc = results.map(entry => contractDiscInfo(entry.record)).find(Boolean);
        const sourceNote = src.contract
            ? `<span>合約「<b>${qtEsc(src.label)}</b>」共 ${results.length} 筆。預設勾選已交件、未請款且有餘額的案件，訂金或分期可手動勾選。${srcDisc ? `已套用 ${srcDisc.label}。` : ''}</span>`
            : '<span>從待收款帶入，應付金額已扣除訂金與先前收款。</span>';
        const backButton = src.fromReceivables ? '<button type="button" onclick="returnToReceivables()">回待收款</button>' : '';
        banner.innerHTML = sourceNote + `<div>${backButton}<button type="button" onclick="clearBillSource(); runQuoteSearch();">改回一般搜尋</button></div>`;
        banner.style.display = 'flex';
    } else {
        banner.style.display = 'none';
        if (sc !== "" || (sm !== "" && sm !== "00")) {
            let terms = sc ? sc.split(/[\s,，]+/) : [];
            document.getElementById('inv-cust-info').innerText = sc ? `客戶：${terms.join(" / ").toUpperCase()}` : `月份：${sm}月`;
            document.getElementById('inv-official-name').value = sc ? resolveOfficialClientName(sc) : '';
            results = [];
            for(let r=0; r<rowCount; r++){
                let d = getRowData(r);
                let matchC = terms.length === 0 || terms.some(t => (d[2]||"").toLowerCase().includes(t));
                if (matchC && (!sm || sm==='00' || (d[0]||"").includes(`-${sm}`)) && d[3]) results.push({ year: curY, row: r, record: d });
            }
        }
    }

    billingResultEntries = results || [];
    if (!results) {
        emptyState.style.display = 'block';
        resultBody.style.display = 'none';
        return;
    }
    emptyState.style.display = 'none';
    resultBody.style.display = 'flex';

    invWrapper.innerHTML = results.map((entry, index) => {
        const d = entry.record;
        const parts = entry.parts || rowParts(d);
        const amounts = src?.balanceOnly ? (entry.amounts || billingAmounts(d, parts)) : null;
        const paid = amounts?.paid || 0;
        const reason = src?.contract ? entry.reason : (d.receivable?.billedAt ? '已請款' : '');
        const checked = !src?.contract || entry.checked;
        const status = reason || (checked ? '' : '手動取消');
        const hasItems = parts[0].kind === 'item';
        const basePart = parts[0];
        const addons = hasItems ? parts : parts.slice(1);
        let preTax = parts.reduce((t, p) => t + p.pre, 0);
        let totalAmt = parts.reduce((t, p) => t + p.total, 0);
        let taxAmt = basePart.tax;
        const cd = contractDiscInfo(d);
        const cdTag = cd ? ` <span class="inv-cdisc-tag" title="合約「${qtEsc(cd.name)}」，案子原價未稅 $${cd.origBase.toLocaleString()}，已折 $${cd.saved.toLocaleString()}（追加費用不打折）">合約 ${cd.label}</span>` : '';
        const cdLine = cd ? `<div class="inv-cdisc-line">原價未稅 <s>$ ${cd.origBase.toLocaleString()}</s>　合約 ${cd.label}，已折 <b>-${cd.saved.toLocaleString()}</b>${cd.addon ? '（追加費用不打折）' : ''}</div>` : '';
        const addonHtml = addons.map(a => `
            <div class="inv-addon-line">
                <div style="width: 120px;"></div>
                <div style="flex: 1; padding-left: 10px;">${a.kind === 'addon' ? '<span class="inv-addon-tag">追加</span>' : '<span class="inv-item-dot">・</span>'}${qtEsc(a.desc)}</div>
                <div style="width: 100px; text-align: right;">$ ${a.pre.toLocaleString()}</div>
                <div style="width: 80px; text-align: right;">$ ${a.tax.toLocaleString()}</div>
                <div style="width: 120px; text-align: right; font-weight: 800;">$ ${a.total.toLocaleString()}</div>
            </div>`).join('');
        return `
        <div class="inv-item quote-data-row${src?.contract ? ' bill-contract-row' : ''}${checked ? '' : ' bill-not-selected'}" style="border-bottom: 1px solid #E4E7EC; transition: 0.2s; background: #FFF;" data-pre="${preTax}" data-total="${totalAmt}" data-paid="${paid}" data-type="${qtEsc(d[4] || '')}" data-parts="${qtEsc(JSON.stringify(parts))}" data-cdisc="${cd ? cd.pct : ''}" data-cname="${cd ? qtEsc(cd.name) : ''}" data-corig="${cd ? cd.origBase : ''}" data-csaved="${cd ? cd.saved : ''}">
        <div style="display: flex; align-items: center; padding: 12px 20px;">
            <div class="quote-cb-wrap" style="width: 40px; text-align: center;">
                <input type="checkbox" class="quote-cb" data-billing-entry="${index}" data-pre="${preTax}" data-amt="${totalAmt}" aria-label="選取 ${qtEsc(d[3])}"${src?.contract ? ` aria-describedby="bill-case-status-${index}"` : ''} ${checked ? 'checked' : ''} onchange="calcQuoteTotal(this)" style="width: 16px; height: 16px; accent-color: var(--primary); cursor: pointer; margin: auto;">
            </div>
            <div class="inv-col-id" style="width: 80px; font-size: 13px; font-weight: 800; color: #475467; text-align: center;">${qtEsc(d[1]||'')}</div>
            <div class="inv-col-info" style="flex: 1; font-size: 15px; font-weight: 800; color: #101828; padding-left: 10px;"><span class="inv-item-name-text">${qtEsc(d[3])}</span>${d[4] ? ` <span style="display:inline-block; margin-left:4px; padding:1px 8px; border-radius:20px; font-size:11px; font-weight:800; background:#FEF3C7; color:#92400E; vertical-align:middle;">${qtEsc(d[4])}</span>` : ''} <span class="bill-status-label" id="bill-case-status-${index}"${status ? '' : ' hidden'}>${status}</span>${cdTag}${cdLine}</div>
            <div style="width: 100px; text-align: right; font-size: 13px; font-weight: 600; color: #667085;">${hasItems ? '' : '$ ' + basePart.pre.toLocaleString()}</div>
            <div style="width: 80px; text-align: right; font-size: 13px; font-weight: 600; color: #667085;">${hasItems ? '' : '$ ' + taxAmt.toLocaleString()}</div>
            <div class="inv-col-total" style="width: 120px; text-align: right; font-size: 15px; font-weight: 900; color: var(--primary);">$ ${(hasItems ? totalAmt : basePart.total).toLocaleString()}</div>
        </div>${addonHtml}
        </div>`;
    }).join('');
    if (results.length === 0) invWrapper.innerHTML = `<div style="padding:40px; text-align:center; color:var(--light); font-weight:700;">沒有找到案子</div>`;

    document.getElementById('inv-discount-input').value = "10";
    let discPanel = document.getElementById('inv-discount-panel');
    let discToggle = document.getElementById('inv-discount-toggle');
    if (discPanel) discPanel.style.display = 'none';
    if (discToggle) discToggle.style.display = 'block';
    calcQuoteTotal();
}
window.runQuoteSearch = runQuoteSearch;

function returnToReceivables() {
    const tab = window._billSource?.markedBilled ? 'billed' : 'unbilled';
    switchSlide(studioHomeRoute).then(opened => {
        if (opened) window.focusStudioReceivables(tab);
    });
}

function renderQuoteVipChips() {
    let container = document.getElementById('quote-vip-chips');
    if (!container) return;
    if (!vipClients || vipClients.length === 0) { container.innerHTML = ''; return; }
    container.innerHTML = vipClients.map(c =>
        `<div class="client-chip" style="padding: 6px 14px; font-size: 12px; margin: 0;" onclick="clearBillSource(); document.getElementById('qC').value='${c}'; runQuoteSearch();">${c}</div>`
    ).join('');
}
window.renderQuoteVipChips = renderQuoteVipChips;

function toggleDiscountPanel() {
    if (window._billDiscLocked) return;
    let panel = document.getElementById('inv-discount-panel');
    let toggle = document.getElementById('inv-discount-toggle');
    let isOpening = panel.style.display === 'none' || !panel.style.display;
    if (isOpening) {
        panel.style.display = 'flex';
        toggle.style.display = 'none';
        document.getElementById('inv-discount-input').focus();
    } else {
        panel.style.display = 'none';
        toggle.style.display = 'block';
        document.getElementById('inv-discount-input').value = '10';
        calcQuoteTotal();
    }
}
window.toggleDiscountPanel = toggleDiscountPanel;

function resolveDiscountPercent(inputVal) {
    let v = parseFloat(inputVal);
    if (isNaN(v) || v < 0) return 100;
    if (v <= 10) return v * 10;
    return v;
}

function calcQuoteTotal(el = null) {
    if (el) {
        let item = el.closest('.inv-item');
        if (window._billSource?.contract) {
            const badge = item.querySelector('.bill-status-label');
            const entry = billingResultEntries[Number(el.dataset.billingEntry)];
            entry.checked = el.checked;
            badge.textContent = entry.reason || (el.checked ? '' : '手動取消');
            badge.hidden = !badge.textContent;
            item.classList.toggle('bill-not-selected', !el.checked);
            setContractBillingClient(billingResultEntries.filter(result => result.checked), billingResultEntries);
        } else if (el.checked) {
            item.style.opacity = '1';
            item.style.textDecoration = 'none';
        } else {
            item.style.opacity = '0.4';
            item.style.textDecoration = 'line-through';
        }
    }
    
    let totalPre = 0, totalAmt = 0, totalReceived = 0;
    const balanceOnly = Boolean(window._billSource?.balanceOnly);
    let lockedBy = [];
    document.querySelectorAll('.inv-item').forEach(item => {
        let cb = item.querySelector('.quote-cb');
        if (cb && cb.checked) {
            totalPre += parseFloat(item.getAttribute('data-pre')) || 0;
            totalAmt += parseFloat(item.getAttribute('data-total')) || 0; 
            totalReceived += addonNum(item.dataset.paid);
            if (item.getAttribute('data-cdisc')) lockedBy.push(item.getAttribute('data-cname'));
        }
    });
    const lockEl = document.getElementById('inv-discount-locked');
    const toggleEl = document.getElementById('inv-discount-toggle');
    const panelEl = document.getElementById('inv-discount-panel');
    window._billDiscLocked = balanceOnly || lockedBy.length > 0;
    if (window._billDiscLocked) {
        document.getElementById('inv-discount-input').value = '10';
        if (panelEl) panelEl.style.display = 'none';
        if (toggleEl) toggleEl.style.display = 'none';
        if (lockEl && lockedBy.length) {
            const names = [...new Set(lockedBy)];
            lockEl.innerHTML = `已含合約折扣（${names.map(qtEsc).join('、')}），不能再另外打折`;
            lockEl.style.display = 'block';
        } else if (lockEl) {
            lockEl.style.display = 'none';
        }
    } else {
        if (lockEl) lockEl.style.display = 'none';
        if (toggleEl && (!panelEl || panelEl.style.display === 'none' || !panelEl.style.display)) toggleEl.style.display = 'block';
    }
    
    let discountVal = document.getElementById('inv-discount-input').value;
    let resolvedPercent = resolveDiscountPercent(discountVal);
    let discount = resolvedPercent / 100;
    
    let finalAmt = balanceOnly ? Math.max(0, roundBillingAmount(totalAmt - totalReceived)) : Math.round(totalAmt * discount);
    
    let totalLabel = document.getElementById('inv-total-label');
    if (totalLabel) totalLabel.innerText = balanceOnly ? '本次應付餘額（含稅）' : (resolvedPercent !== 100) ? '折扣後應付總計 (含稅)' : '應付總計 (含稅)';
    const receivedLine = document.getElementById('inv-received-line');
    receivedLine.hidden = !balanceOnly || !totalReceived;
    receivedLine.textContent = '已收款 − NT$ ' + totalReceived.toLocaleString();
    
    document.getElementById('inv-total-pre').innerText = `$ ${totalPre.toLocaleString()}`;
    if(document.getElementById('inv-total-orig')) document.getElementById('inv-total-orig').innerText = `$ ${totalAmt.toLocaleString()}`;
    document.getElementById('inv-top-total').innerText = finalAmt.toLocaleString();

    // V3.52：打折後也要看得到未稅是多少（未稅照同一個折數打，稅金＝折後含稅－折後未稅）
    let hasDisc = resolvedPercent !== 100;
    let discPre = Math.round(totalPre * discount);
    let discTax = finalAmt - discPre;
    let bd = document.getElementById('inv-disc-breakdown');
    if (bd) bd.style.display = hasDisc ? 'block' : 'none';
    let discPreEl = document.getElementById('inv-disc-pre');
    if (discPreEl) discPreEl.innerText = `$ ${discPre.toLocaleString()}`;
    let discTaxEl = document.getElementById('inv-disc-tax');
    if (discTaxEl) discTaxEl.innerText = `$ ${discTax.toLocaleString()}`;
    let footLine = document.getElementById('inv-footer-disc-pre-line');
    if (footLine) footLine.style.display = hasDisc ? 'block' : 'none';
    let footVal = document.getElementById('inv-footer-disc-pre');
    if (footVal) footVal.innerText = `$ ${discPre.toLocaleString()}`;
    refreshBillingStatus();
}
window.calcQuoteTotal = calcQuoteTotal; 

function resolveOfficialClientName(shortName) {
    if (!shortName) return '';
    if (invoiceVips[shortName]) return invoiceVips[shortName].full;
    let key = Object.keys(invoiceVips).find(k => k.toLowerCase() === shortName.toLowerCase());
    return key ? invoiceVips[key].full : shortName;
}
window.resolveOfficialClientName = resolveOfficialClientName;

async function downloadPDF() {
    if (!await prepareStudioPdf()) return;
    const btn = document.getElementById('exportPdfBtn');
    let originalText = btn.innerHTML;

    let items = [];
    const balanceOnly = Boolean(window._billSource?.balanceOnly);
    document.querySelectorAll('.inv-item').forEach(item => {
        let cb = item.querySelector('.quote-cb');
        if (!cb || !cb.checked) return;
        let idEl = item.querySelector('.inv-col-id');
        let nameEl = item.querySelector('.inv-item-name-text') || item.querySelector('.inv-col-info');
        let pre = parseFloat(item.getAttribute('data-pre')) || 0;
        let total = parseFloat(item.getAttribute('data-total')) || 0;
        let type = item.getAttribute('data-type') || '';
        let parts = [];
        try { parts = JSON.parse(item.getAttribute('data-parts') || '[]'); } catch (e) {}
        const cdisc = item.getAttribute('data-cdisc');
        const cinfo = cdisc ? { label: formatDiscountLabel(parseFloat(cdisc)), orig: parseFloat(item.getAttribute('data-corig')) || 0, saved: parseFloat(item.getAttribute('data-csaved')) || 0 } : null;
        items.push({ id: idEl ? idEl.innerText : '', name: nameEl ? nameEl.innerText : '', type, pre, tax: total - pre, total, parts, cinfo, paid: addonNum(item.dataset.paid) });
    });
    if (items.length === 0) { uiAlert("目前沒有勾選任何項目可以匯出。"); return; }

    let discountVal = document.getElementById('inv-discount-input').value;
    let resolvedPercent = resolveDiscountPercent(discountVal);
    let hasRealDiscount = resolvedPercent !== 100;
    let discount = resolvedPercent / 100;

    let totalPre = 0, totalOrig = 0;
    let tb = document.getElementById('quote-export-tb');
    tb.innerHTML = '';
    items.forEach((it, i) => {
        totalPre += it.pre;
        totalOrig += it.total;
        let typeTag = it.type ? `<span style="display:inline-block; margin-left:6px; padding:1px 7px; border-radius:20px; font-size:10px; font-weight:800; background:#F0C64B; color:#1D1D1F; vertical-align:middle;">${it.type}</span>` : '';
        const hasItems = !!(it.parts && it.parts.length && it.parts[0].kind === 'item');
        const base = (it.parts && it.parts.length) ? it.parts[0] : { pre: it.pre, tax: it.tax, total: it.total };
        const addons = hasItems ? it.parts : (it.parts || []).slice(1);
        const line = addons.length ? 'none' : '1px solid #E5E5EA';
        let rowsHtml = `<tr style="page-break-inside: avoid; font-size: 12px;">
            <td style="padding: 6px; text-align: center; border-bottom: ${line};">${i + 1}</td>
            <td style="padding: 6px; text-align: left; border-bottom: ${line}; font-weight: 700;">${qtEsc(it.name)}${typeTag}${it.cinfo ? `<span style="display:inline-block; margin-left:6px; padding:1px 7px; border-radius:20px; font-size:10px; font-weight:800; background:#FDECEC; color:#D32F2F; vertical-align:middle;">合約 ${it.cinfo.label}</span><div style="font-size:10px; font-weight:600; color:#667085; margin-top:2px;">原價未稅 <s>$ ${it.cinfo.orig.toLocaleString()}</s>，已折 <span style="color:#D32F2F; font-weight:800;">-${it.cinfo.saved.toLocaleString()}</span></div>` : ''}</td>
            <td style="padding: 6px; text-align: right; border-bottom: ${line};">${hasItems ? '' : '$ ' + base.pre.toLocaleString()}</td>
            <td style="padding: 6px; text-align: right; border-bottom: ${line};">${hasItems ? '' : '$ ' + Math.round(base.tax).toLocaleString()}</td>
            <td style="padding: 6px; text-align: right; border-bottom: ${line}; font-weight: 800;">$ ${(hasItems ? it.total : base.total).toLocaleString()}</td>
        </tr>`;
        addons.forEach((a, ai) => {
            const bl = ai === addons.length - 1 ? '1px solid #E5E5EA' : 'none';
            rowsHtml += `<tr style="page-break-inside: avoid; font-size: 11px; color: #475467;">
                <td style="padding: 3px 6px; border-bottom: ${bl};"></td>
                <td style="padding: 3px 6px 3px 18px; text-align: left; border-bottom: ${bl};">${a.kind === 'addon' ? '└ 追加：' : '・'}${qtEsc(a.desc)}</td>
                <td style="padding: 3px 6px; text-align: right; border-bottom: ${bl};">$ ${a.pre.toLocaleString()}</td>
                <td style="padding: 3px 6px; text-align: right; border-bottom: ${bl};">$ ${a.tax.toLocaleString()}</td>
                <td style="padding: 3px 6px; text-align: right; border-bottom: ${bl}; font-weight: 700;">$ ${a.total.toLocaleString()}</td>
            </tr>`;
        });
        tb.innerHTML += rowsHtml;
    });
    const totalReceived = items.reduce((sum, item) => sum + item.paid, 0);
    let finalTotal = balanceOnly ? Math.max(0, roundBillingAmount(totalOrig - totalReceived)) : Math.round(totalOrig * discount);

    let sc = document.getElementById('qC').value.trim(), sm = document.getElementById('qM').value.trim();
    let today = new Date();
    let dateStr = `${today.getFullYear()}/${String(today.getMonth()+1).padStart(2,'0')}/${String(today.getDate()).padStart(2,'0')}`;
    let docNo = `JAYRAN-${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}${String(today.getDate()).padStart(2,'0')}-01`;

    document.getElementById('quote-export-no').innerText = docNo;
    document.getElementById('quote-export-date').innerText = dateStr;
    document.getElementById('quote-export-client').innerText = document.getElementById('inv-official-name').value.trim() || (window._billSource?.contract ? window._billSource.label : '') || resolveOfficialClientName(sc) || (sm ? sm + '月份' : '');

    let paymentTerms = document.getElementById('inv-payment-terms').value.trim();
    let termsCell = document.getElementById('quote-export-terms-cell');
    if (paymentTerms) {
        termsCell.style.display = 'block';
        document.getElementById('quote-export-terms').innerText = paymentTerms;
    } else {
        termsCell.style.display = 'none';
    }
    document.getElementById('quote-export-pre').innerText = `$ ${totalPre.toLocaleString()}`;

    let discountLine = document.getElementById('quote-export-discount-line');
    let origLine = document.getElementById('quote-export-orig-line');
    if (hasRealDiscount) {
        discountLine.style.display = 'block';
        origLine.style.display = 'block';
        document.getElementById('quote-export-discount-val').innerText = discountVal;
        document.getElementById('quote-export-orig').innerText = `$ ${totalOrig.toLocaleString()}`;
    } else {
        discountLine.style.display = 'none';
        origLine.style.display = 'none';
    }
    let discPreTotal = Math.round(totalPre * discount);
    document.getElementById('quote-export-disc-pre-line').style.display = hasRealDiscount ? 'block' : 'none';
    document.getElementById('quote-export-disc-tax-line').style.display = hasRealDiscount ? 'block' : 'none';
    document.getElementById('quote-export-disc-pre').innerText = `$ ${discPreTotal.toLocaleString()}`;
    document.getElementById('quote-export-disc-tax').innerText = `$ ${(finalTotal - discPreTotal).toLocaleString()}`;
    const exportReceived = document.getElementById('quote-export-received');
    exportReceived.hidden = !balanceOnly || !totalReceived;
    exportReceived.textContent = '已收款：− $ ' + totalReceived.toLocaleString();
    document.getElementById('quote-export-total-label').textContent = balanceOnly ? '本次應付餘額（含稅）' : '應付總額（含稅）';
    document.getElementById('quote-export-total').innerText = `$ ${finalTotal.toLocaleString()}`;

    btn.innerHTML = "⏳ 正在處理...";
    btn.style.pointerEvents = 'none';
    btn.style.opacity = '0.7';

    let el = document.getElementById('quote-export-content');
    el.style.display = 'block';
    let opt = {
        margin: [0.3, 0.35, 0.3, 0.35],
        filename: `${window._billSource ? window._billSource.label.replace(/[\\/:*?"<>|]/g,'').replace(/\s+/g,'_') : (sc.replace(/\s+/g,'_') || sm+'月')}_請款單.pdf`,
        image: { type: 'jpeg', quality: 0.92 },
        html2canvas: { scale: 3, useCORS: true, backgroundColor: '#ffffff' },
        jsPDF: { unit: 'in', format: 'a4', orientation: 'portrait', compress: true },
        pagebreak: { mode: ['css', 'legacy'] }
    };
    html2pdf().set(opt).from(el).save().then(() => {
        el.style.display = 'none';
        btn.innerHTML = originalText;
        btn.style.pointerEvents = 'auto';
        btn.style.opacity = '1';
    }).catch(err => {
        console.error(err);
        el.style.display = 'none';
        btn.innerHTML = originalText;
        btn.style.pointerEvents = 'auto';
        btn.style.opacity = '1';
        alert("匯出 PDF 時發生錯誤。");
    });
}

const CASE_FIRST_BATCH = 32;
const CASE_NEXT_BATCH = 64;
let initialCaseBuild;
let casePinObserver;

function resetCasePins(body) {
    casePinObserver?.disconnect();
    casePinObserver = new IntersectionObserver(entries => {
        for (const entry of entries) entry.target.classList.toggle('case-pinned', entry.isIntersecting);
    }, { root: body.closest('.table-scroll'), rootMargin: '440px 0px' });
}

function caseRowPlan() {
    const count = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    let empty = 0;
    for (let row = count - 1; row >= 0; row--) {
        const record = getRowData(row);
        if (record[0] || record[1] || record[2] || record[3] || record[9]) break;
        empty++;
    }
    return { count, total: empty < 10 ? count + 10 : count, year: curY };
}

function appendCaseBatch(body, start, end, existing) {
    const markup = [];
    for (let row = start; row < end; row++) markup.push(buildCaseRowMarkup(row));
    body.insertAdjacentHTML('beforeend', markup.join(''));
    for (let row = start; row < end; row++) {
        const element = document.getElementById(`r${row}`);
        const selected = document.getElementById(`r${row}c4`);
        casePinObserver.observe(element);
        if (selected.value) colorizeTypeSelect(selected);
        if (row < existing) calc(row, 0, false);
    }
}

function finishCaseTable(body, plan) {
    if (plan.count !== plan.total) localStorage.setItem(`rowCount_${plan.year}`, plan.total);
    const amountsHidden = localStorage.getItem('vB_AmountsHidden') === '1';
    document.getElementById('mainTable').classList.toggle('amounts-hidden', amountsHidden);
    document.getElementById('toggleAmountsBtn').classList.toggle('active', amountsHidden);
    delete body.dataset.needsRefresh;
    renderVipBubbles();
    filterTable(0);
    updateSplitWarnBadge();
}

function initTable() {
    const body = document.getElementById('tb');
    if (!body) return;
    body.dataset.needsRefresh = '';
    if (body.closest('.page-content').hidden || initialCaseBuild) return;
    if (window.useCompactStudioCases?.()) {
        filterTable(0);
        return;
    }

    const plan = caseRowPlan();
    body.replaceChildren();
    resetCasePins(body);
    appendCaseBatch(body, 0, plan.total, plan.count);
    finishCaseTable(body, plan);
}

function buildFirstCaseTable(body) {
    if (initialCaseBuild) return initialCaseBuild;
    const panel = body.closest('.page-content');
    const progress = document.getElementById('cases-load-progress');
    const batch = document.getElementById('simpleBatchBtn');
    const sort = document.getElementById('sortByClientBtn');
    panel.dataset.caseLoading = '';
    batch.disabled = true;
    sort.disabled = true;
    progress.hidden = false;

    const giveBrowserAFrame = () => new Promise(resolve => {
        requestAnimationFrame(() => setTimeout(resolve, 0));
    });
    initialCaseBuild = (async () => {
        try {
            await giveBrowserAFrame();
            while (true) {
                const plan = caseRowPlan();
                delete body.dataset.needsRefresh;
                body.replaceChildren();
                resetCasePins(body);

                for (let start = 0; start < plan.total;) {
                    if (plan.year !== curY || 'needsRefresh' in body.dataset) break;
                    const end = Math.min(plan.total, start + (start === 0 ? CASE_FIRST_BATCH : CASE_NEXT_BATCH));
                    appendCaseBatch(body, start, end, plan.count);
                    if (start === 0 || document.getElementById('fK').value || activeVipFilter || currentMonthFilter !== 'all') {
                        filterTable(0);
                    }
                    progress.textContent = `載入案件中 ${end} / ${plan.total}`;
                    start = end;
                    if (start < plan.total) await giveBrowserAFrame();
                }
                if (plan.year === curY && !('needsRefresh' in body.dataset)) {
                    finishCaseTable(body, plan);
                    return;
                }
            }
        } finally {
            delete panel.dataset.caseLoading;
            batch.disabled = false;
            sort.disabled = false;
            progress.hidden = true;
            initialCaseBuild = null;
        }
    })();
    return initialCaseBuild;
}

// V3.76 依客戶排列：一鍵把整年的案子重新排好，直接存成新的順序
// 排序：客戶名稱 → 年月 → 編號；有資料但沒填客戶的排在後面，空白列在最下面
function sortRowsByClient() {
    const rc = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    const rows = [];
    for (let i = 0; i < rc; i++) {
        let d = {};
        try { d = JSON.parse(localStorage.getItem(`d_${curY}_${i}`)) || {}; } catch (e) {}
        const empty = !(d[0] || d[1] || d[2] || d[3] || d[9]);
        const client = String(d[2] || '').trim();
        rows.push({ d, i, tier: empty ? 2 : (client ? 0 : 1), client, ym: String(d[0] || '9999'), id: String(d[1] || '') });
    }
    rows.sort((x, y) => {
        if (x.tier !== y.tier) return x.tier - y.tier;
        if (x.tier === 2) return x.i - y.i;
        const c = x.client.localeCompare(y.client, 'zh-Hant'); if (c) return c;
        if (x.ym !== y.ym) return x.ym.localeCompare(y.ym);
        const n = settlementCaseOrder.compare(x.id, y.id); if (n) return n;
        return x.i - y.i;
    });
    rows.forEach((x, i) => localStorage.setItem(`d_${curY}_${i}`, JSON.stringify(x.d)));

    clearRowCache();
    window.settleCheckedIdxs.clear();
    window._billSource = null;
    window._ctSel = null;
    initTable();
    filterTable();
    const scroll = document.getElementById('input-view');
    if (scroll) scroll.scrollTop = 0;
    qtToast('已依客戶排列好');
}
window.sortRowsByClient = sortRowsByClient;


let dragSrcRow = null;
let fStart = null, fCur = null, fCol = null;

function buildCaseRowMarkup(r) {
    const saved = getRowData(r);
    const editable = saved[1] || saved[2] || saved[3] || saved[5] || saved[9];
    const openLabel = qtEsc('開啟案件明細：' + (saved[3] || saved[1] || saved[2] || '案件'));
    const cells = [`<td class="case-row-tools"><div class="drag-handle" onmousedown="this.closest('tr').draggable=true" onmouseup="this.closest('tr').draggable=false" onmouseleave="this.closest('tr').draggable=false">⋮⋮</div><button type="button" class="case-row-open" data-case-detail="${r}" aria-label="${openLabel}" title="開啟案件明細"${editable ? '' : ' hidden'}>›</button></td>`];

    for (let c = 0; c < 22; c++) {
        const value = saved[c] || '';
        const val = qtEsc(String(value));
        const classes = ['calc-cell'];
        if (c === 9) classes.push('net-cell');
        if (c === 17 || c === 18) classes.push('amt-col');
        const hidden = [6,12,13,16,19,21].includes(c);
        const id = `r${r}c${c}`;
        let content;

        if (c === 1) {
            content = `<div class="id-ghost" id="${id}ghost"></div><input type="text" id="${id}" class="id-input" value="${val}" autocomplete="off" oninput="handleIdInput(${r})" onkeydown="handleIdKeydown(event, ${r})" onblur="checkIdDuplicate(${r})"><div class="fill-handle" onmousedown="startFill(event, ${r}, ${c})"></div>`;
        } else if (c === 2) {
            content = `<input type="text" id="${id}" value="${val}" autocomplete="off" onfocus="openMainVipMenu(this, ${r})" oninput="filterMainVipMenu(this.value); calc(${r},${c})">`;
        } else if (c === 7) {
            content = `<input type="checkbox" id="${id}" ${value === true || value === 'true' ? 'checked' : ''} onchange="calc(${r},${c})">`;
        } else if (c === 16 || c === 19) {
            content = `<input type="hidden" id="${id}" value="${val}">`;
        } else if (c === 21) {
            content = '';
        } else if (c === 4 || c === 6) {
            const options = (opts[c] || []).map(option => `<option value="${qtEsc(String(option))}" ${value === option ? 'selected' : ''}>${qtEsc(String(option))}</option>`).join('');
            content = `<select id="${id}" class="${c === 4 ? 'type-chip' : ''}" onchange="handleOptChange(${r},${c})"><option value="">--</option>${options}<option value="__ADD__">+</option><option value="__DEL__">-</option></select>`;
        } else if (c === 3) {
            content = `<div class="proj-name-cell"><div class="contract-trigger ${saved[25] ? 'has-value' : ''}" id="r${r}c25trigger" onclick="event.stopPropagation(); openContractMenu(this, ${r})" title="所屬合約包"><i class="fas fa-link"></i></div><input type="hidden" id="r${r}c25" value="${qtEsc(String(saved[25] || ''))}"><input type="text" id="${id}" value="${val}" oninput="calc(${r},${c})"><span class="addon-chip" id="r${r}addon" onclick="event.stopPropagation(); openAddonEditor(${r})" title="追加費用">＋</span><input type="hidden" id="r${r}c24" value="${qtEsc(String(saved[24] || '製'))}"><input type="hidden" id="r${r}c26" value="${qtEsc(String(saved[26] || ''))}"><span class="done-badge ${saved[24] === '完' ? 'active' : ''}" id="r${r}c24badge" onclick="event.stopPropagation(); toggleDoneFlag(${r})" title="綠：製作完成"></span><span class="settled-badge" id="r${r}c3badge" onclick="event.stopPropagation(); toggleSettled(${r})" title="黃：已收款"></span></div>`;
        } else if (c === 9) {
            content = `<input type="text" id="${id}" value="${val}" oninput="calc(${r},9)" onchange="onContractNetChange(${r})"><span class="net-total" id="r${r}c9total"></span>`;
        } else if (c === 20) {
            content = `<input type="text" id="${id}" value="${val}" title="${val}" oninput="this.title=this.value; calc(${r},${c})">`;
        } else {
            const readOnly = [0,10,11,13,17,18].includes(c);
            content = `<input type="text" id="${id}" value="${val}" ${readOnly ? 'class="readonly" readonly tabindex="-1"' : ''} oninput="calc(${r},${c})">`;
        }
        cells.push(`<td class="${classes.join(' ')}"${hidden ? ' style="display:none"' : ''}>${content}</td>`);

        if (c === 4) cells.push('<td hidden></td>');
    }
    cells.push(`<td class="calc-cell"><div class="row-actions"><span class="btn-row-copy" onclick="duplicateProjectRow(${r})" title="複製此案件">⧉</span><span class="btn-row-del" onclick="deleteProjectRow(${r})" title="刪除此案件">✕</span></div></td>`);
    return `<tr id="r${r}" ${r < 24 ? 'class="case-pinned"' : ''} ondragstart="handleDragStart.call(this,event)" ondragover="handleDragOver.call(this,event)" ondragleave="handleDragLeave.call(this,event)" ondrop="handleDrop.call(this,event)" ondragend="handleDragEnd.call(this,event)">${cells.join('')}</tr>`;
}

let currentMainRow = null;
function openMainVipMenu(el, r) {
    currentMainRow = r;
    let rect = el.getBoundingClientRect();
    let dd = document.getElementById('mainVipDropdown');
    dd.style.top = (rect.bottom + 5) + 'px';
    dd.style.left = rect.left + 'px';
    dd.style.width = Math.max(200, rect.width) + 'px';
    dd.style.display = 'flex';
    renderMainVipMenu(el.value);
}

function renderMainVipMenu(filterStr = "") {
    let dd = document.getElementById('mainVipDropdown');
    dd.innerHTML = '';
    let f = filterStr.trim().toLowerCase();
    let keys = vipClients;
    if (f) keys = keys.filter(k => k.toLowerCase().includes(f));
    
    if (keys.length === 0) {
        dd.innerHTML = `<div style="padding: 10px; font-size: 12px; color: var(--light); text-align: center;">無相符常用客戶<br><span style="font-size:10px;">(可直接手持輸入)</span></div>`;
    } else {
        keys.sort().forEach(k => {
            let div = document.createElement('div');
            div.className = 'status-option';
            div.innerHTML = `<div style="font-weight:900; color:var(--primary); font-size:14px; margin-bottom:2px;">${k}</div>`;
            div.style.textAlign = "left";
            div.style.padding = "8px 14px";
            div.onmousedown = (e) => {
                e.preventDefault(); e.stopPropagation();
                selectMainVip(k);
            };
            dd.appendChild(div);
        });
    }

    let actionRow = document.createElement('div');
    actionRow.style = "display: flex; justify-content: space-between; margin-top: 5px; padding-top: 5px; border-top: 1px solid rgba(0,0,0,0.05);";

    let addBtn = document.createElement('div');
    addBtn.style = "padding: 8px; font-size: 12px; font-weight: 800; color: var(--primary); text-align: center; cursor: pointer; flex: 1;";
    addBtn.innerText = "+ 新增";
    addBtn.onmousedown = (e) => { 
        e.preventDefault(); e.stopPropagation(); 
        dd.style.display='none'; 
        manageVip('add'); 
    };

    let delBtn = document.createElement('div');
    delBtn.style = "padding: 8px; font-size: 12px; font-weight: 800; color: #D32F2F; text-align: center; cursor: pointer; flex: 1; border-left: 1px solid rgba(0,0,0,0.05);";
    delBtn.innerText = "- 刪除";
    delBtn.onmousedown = (e) => { 
        e.preventDefault(); e.stopPropagation(); 
        dd.style.display='none'; 
        manageVip('del'); 
    };

    actionRow.appendChild(addBtn);
    actionRow.appendChild(delBtn);
    dd.appendChild(actionRow);
}

function filterMainVipMenu(val) {
    let dd = document.getElementById('mainVipDropdown');
    if (dd.style.display === 'flex') renderMainVipMenu(val);
}

function selectMainVip(k) {
    if (currentMainRow === null) return;
    document.getElementById(`r${currentMainRow}c2`).value = k;
    calc(currentMainRow, 2, true);
    document.getElementById('mainVipDropdown').style.display = 'none';
}

function startFill(e, r, c) {
    e.preventDefault(); e.stopPropagation();
    fStart = r; fCur = r; fCol = c;
    document.addEventListener('mousemove', onFillMove);
    document.addEventListener('mouseup', onFillEnd);
    highlightFill();
}

function onFillMove(e) {
    let el = document.elementFromPoint(e.clientX, e.clientY);
    if (el) {
        let td = el.closest('td');
        if (td) {
            let tr = td.closest('tr');
            if (tr && tr.id.startsWith('r')) {
                let r = parseInt(tr.id.replace('r', ''));
                if (r >= fStart) {
                    fCur = r;
                    highlightFill();
                }
            }
        }
    }
}

function highlightFill() {
    document.querySelectorAll('.cell-filling').forEach(td => td.classList.remove('cell-filling'));
    for(let i = fStart; i <= fCur; i++) {
        let cell = document.getElementById(`r${i}c${fCol}`);
        if(cell) cell.closest('td').classList.add('cell-filling');
    }
}

function onFillEnd(e) {
    document.removeEventListener('mousemove', onFillMove);
    document.removeEventListener('mouseup', onFillEnd);
    document.querySelectorAll('.cell-filling').forEach(td => td.classList.remove('cell-filling'));
    
    if (fStart !== null && fCur > fStart) {
        let startVal = document.getElementById(`r${fStart}c${fCol}`).value;
        let match = startVal.match(/^(.*?)(\d+)$/);
        let prefix = "", num = 0, pad = 0;
        if (match) {
            prefix = match[1];
            pad = match[2].length;
            num = parseInt(match[2], 10);
        } else if (/^\d+$/.test(startVal)) {
            pad = startVal.length;
            num = parseInt(startVal, 10);
        } else {
            prefix = startVal;
        }
        
        for(let i = fStart + 1; i <= fCur; i++) {
            let nextVal = startVal;
            if (match || /^\d+$/.test(startVal)) {
                num++;
                nextVal = prefix + String(num).padStart(pad, '0');
            }
            document.getElementById(`r${i}c${fCol}`).value = nextVal;
            let d = getRowData(i);
            d[fCol] = nextVal;
            setRowData(i, d);
        }
        calc(fCur, fCol, true);
    }
    fStart = null; fCur = null; fCol = null;
}

// V3.69 複製一列：細項、% 、指派、客戶、類型、合約都會帶過去；編號自動接下一號，日期、訂金、收款、備註、追加費用不會帶
function duplicateProjectRow(r) {
    const src = getRowData(r);
    if (!(src[1] || src[2] || src[3])) return;
    const rc = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    const all = [];
    for (let i = 0; i < rc; i++) {
        let d = {};
        try { d = JSON.parse(localStorage.getItem(`d_${curY}_${i}`)) || {}; } catch (e) {}
        all.push(d);
    }
    const copy = JSON.parse(JSON.stringify(src));
    const prefix = (String(src[1] || '').trim().match(/^[A-Za-z]+/) || [''])[0];
    copy[1] = prefix ? (computeNextIdForPrefix(prefix, -1) || '') : '';
    copy[0] = ''; copy[5] = ''; copy[8] = ''; copy[12] = ''; copy[20] = ''; copy[23] = '';
    delete copy[16];
    delete copy[19];
    delete copy[21];
    delete copy[22];
    delete copy.receivable;
    if (Array.isArray(copy[28])) for (const item of copy[28]) {
        if (!item) continue;
        item.pp = 0;
        delete item.assign;
    }
    copy[24] = '製'; copy[27] = [];
    recalcRowValues(copy);

    all.splice(r + 1, 0, copy);
    const isEmpty = o => !(o[0] || o[1] || o[2] || o[3] || o[9]);
    let newCount = rc;
    if (isEmpty(all[all.length - 1])) all.pop(); else newCount = rc + 1;
    for (let i = 0; i < newCount; i++) localStorage.setItem(`d_${curY}_${i}`, JSON.stringify(all[i] || {}));
    localStorage.setItem(`rowCount_${curY}`, newCount);

    clearRowCache();
    window.settleCheckedIdxs.clear();
    initTable();
    filterTable();
    setTimeout(() => {
        const tr = document.getElementById(`r${r + 1}`);
        const nameEl = document.getElementById(`r${r + 1}c3`);
        if (tr) { tr.classList.add('case-pinned', 'row-flash'); tr.scrollIntoView({ block: 'nearest', inline: 'start' }); setTimeout(() => tr.classList.remove('row-flash'), 1600); }
        if (nameEl) { nameEl.focus({ preventScroll: true }); nameEl.select(); }
    }, 320);
    if (copy[25]) { recomputeContract(copy[25]); initTable(); filterTable(); }
    qtToast(`已複製成 ${copy[1] || '新的一列'}，直接打新的案名就好`);
}
window.duplicateProjectRow = duplicateProjectRow;

async function deleteProjectRow(r) {
    let d = getRowData(r);
    let hasData = !!d[0] || !!d[1] || !!d[2] || !!d[3];
    if (!hasData) return;

    if (!(await uiConfirm(`確定要刪除 / 取消「${d[3] || '此案件'}」嗎？\n刪除後數據中心將同步扣除此筆資料。\n(管理表對應的專案要記得之後按「完整同步管理表」清掉)`, "刪除案件"))) return;

    let rc = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    for (let i = r; i < rc - 1; i++) {
        let nextData = localStorage.getItem(`d_${curY}_${i+1}`);
        if (nextData) localStorage.setItem(`d_${curY}_${i}`, nextData);
        else localStorage.setItem(`d_${curY}_${i}`, JSON.stringify({}));
    }
    localStorage.setItem(`d_${curY}_${rc-1}`, JSON.stringify({}));
    clearRowCache();
    if (d[25]) recomputeContract(d[25]);
    
    initTable();
    window.settleCheckedIdxs.clear();
    runSettleSearch();
}

function initInvoiceTable() {
    const b = document.getElementById('inv-tb');
    if (!b) return;
    b.dataset.needsRefresh = '';
    if (b.closest('.page-content').hidden) return;
    for (const input of b.querySelectorAll('.custom-date-picker')) input._flatpickr?.destroy();
    b.replaceChildren();
    let count = parseInt(localStorage.getItem(`invCount_${curY}`)) || 30; 
    for(let r=0; r<count; r++) { b.appendChild(createInvoiceRow(r)); calcInvoice(r, 0, false); }
    let ec = 0; for(let i=count-1; i>=0; i--) { let d = JSON.parse(localStorage.getItem(`inv_${curY}_${i}`)) || {}; if (!d[1] && !d[2] && !d[3] && !d[4] && !d[5]) ec++; else break; }
    if (ec < 10) { for(let i=0; i<10; i++) { b.appendChild(createInvoiceRow(count++)); } localStorage.setItem(`invCount_${curY}`, count); }
    delete b.dataset.needsRefresh;
}

function openInvVipMenu(el, r) {
    currentInvRow = r;
    let rect = el.getBoundingClientRect();
    let dd = document.getElementById('invVipDropdown');
    dd.style.top = (rect.bottom + 5) + 'px';
    dd.style.left = rect.left + 'px';
    dd.style.width = Math.max(250, rect.width) + 'px';
    dd.style.display = 'flex';
    renderInvVipMenu(el.value);
}

function renderInvVipMenu(filterStr = "") {
    let dd = document.getElementById('invVipDropdown');
    dd.innerHTML = '';
    let keys = Object.keys(invoiceVips);
    
    let f = filterStr.trim().toLowerCase();
    if (f) {
        keys = keys.filter(k => k.toLowerCase().includes(f) || invoiceVips[k].full.toLowerCase().includes(f) || invoiceVips[k].tax.includes(f));
    }
    
    if (keys.length === 0) {
        dd.innerHTML = `<div style="padding: 10px; font-size: 12px; color: var(--light); text-align: center;">無相符常用客戶<br><span style="font-size:10px;">(可直接手動輸入)</span></div>`;
    } else {
        keys.forEach(k => {
            let d = invoiceVips[k];
            let div = document.createElement('div');
            div.className = 'status-option';
            div.innerHTML = `<div style="font-weight:900; color:var(--primary); font-size:14px; margin-bottom:2px;">${k}</div><div style="font-size:11px; color:var(--mid); line-height: 1.2;">${d.full}<br>統編: ${d.tax || '無'}</div>`;
            div.style.textAlign = "left";
            div.style.padding = "8px 14px";
            div.onmousedown = (e) => {
                e.preventDefault();
                e.stopPropagation();
                selectInvVip(k);
            };
            dd.appendChild(div);
        });
    }
    
    let addBtn = document.createElement('div');
    addBtn.style = "margin-top: 5px; padding: 8px; border-top: 1px solid rgba(0,0,0,0.05); font-size: 12px; font-weight: 800; color: var(--primary); text-align: center; cursor: pointer;";
    addBtn.innerText = "+ 新增/管理客戶";
    addBtn.onmousedown = (e) => { 
        e.preventDefault(); 
        e.stopPropagation(); 
        document.getElementById('invVipDropdown').style.display='none'; 
        manageInvVips('add'); 
    };
    dd.appendChild(addBtn);
}

function filterInvVipMenu(val) {
    let dd = document.getElementById('invVipDropdown');
    if (dd.style.display === 'flex') {
        renderInvVipMenu(val);
    }
}

function selectInvVip(shortKey) {
    if (currentInvRow === null) return;
    let d = invoiceVips[shortKey];
    document.getElementById(`inv_r${currentInvRow}c2`).value = d.full;
    document.getElementById(`inv_r${currentInvRow}c3`).value = d.tax;
    calcInvoice(currentInvRow, 2, true);
    calcInvoice(currentInvRow, 3, true); 
    document.getElementById('invVipDropdown').style.display = 'none';
}

async function manageInvVips(action) {
    if (action === 'add') {
        let shortName = await uiPrompt("請輸入客戶「簡稱」 (下拉選單辨識用)\n例如：小花");
        if (!shortName || !shortName.trim()) return;
        let fullName = await uiPrompt(`請輸入「${shortName.trim()}」的「完整公司名稱」\n例如：小花宇宙股份有限公司`);
        if (!fullName || !fullName.trim()) return;
        let taxId = await uiPrompt(`請輸入「${fullName.trim()}」的「統一編號」\n(若無統編可直接按確定空白跳過)`);
        if (taxId === null) return;
        
        invoiceVips[shortName.trim()] = { full: fullName.trim(), tax: taxId.trim() };
        localStorage.setItem('vB_InvVips', JSON.stringify(invoiceVips));
        await uiAlert(`✅ 已成功儲存！\n\n簡稱：${shortName.trim()}\n全名：${fullName.trim()}\n統編：${taxId.trim() || '無'}`);
    } else if (action === 'del') {
        let keys = Object.keys(invoiceVips);
        if (keys.length === 0) {
            await uiAlert("目前沒有常用發票客戶可刪除。");
            return;
        }
        let listStr = keys.map((k, i) => `[${i + 1}] ${k} (${invoiceVips[k].full})`).join('\n');
        let target = await uiPrompt(`請輸入要刪除的發票客戶「數字編號」:\n\n${listStr}`);
        
        if (target && target.trim() !== "") {
            let num = parseInt(target.trim());
            if (!isNaN(num) && num > 0 && num <= keys.length) {
                let shortName = keys[num - 1];
                delete invoiceVips[shortName];
                localStorage.setItem('vB_InvVips', JSON.stringify(invoiceVips));
                await uiAlert(`🗑️ 已成功刪除：${shortName}`);
            } else if (invoiceVips[target.trim()]) {
                delete invoiceVips[target.trim()];
                localStorage.setItem('vB_InvVips', JSON.stringify(invoiceVips));
                await uiAlert(`🗑️ 已成功刪除：${target.trim()}`);
            } else {
                await uiAlert("❌ 找不到此編號或簡稱，請再試一次。");
            }
        }
    }
}

function handleInvNumFocus(el, r) {
    if(el.value.trim() === '') {
        let d = JSON.parse(localStorage.getItem(`inv_${curY}_${r}`)) || {};
        let p = d[0] || currentInvPeriodFilter; 
        if(p && p !== 'all' && invPrefixes[p]) {
            el.value = invPrefixes[p];
            setTimeout(() => { el.selectionStart = el.selectionEnd = el.value.length; }, 10);
            calcInvoice(r, 1, true); 
        }
    }
}

async function setInvPrefix() {
    if(currentInvPeriodFilter === 'all') {
        await uiAlert("請先在左側選擇特定的期別 (如 1-2月) 再設定預設字軌！");
        return;
    }
    let cur = invPrefixes[currentInvPeriodFilter] || "";
    let res = await uiPrompt(`請輸入「${currentInvPeriodFilter}」的預設發票字軌\n(通常為2位英文，例如: AB):`, cur);
    if(res !== null) {
        invPrefixes[currentInvPeriodFilter] = res.trim().toUpperCase();
        localStorage.setItem(`vB_InvPrefixes_${curY}`, JSON.stringify(invPrefixes));
        await uiAlert(`✅ 已成功將 ${currentInvPeriodFilter} 的預設字軌設為：${invPrefixes[currentInvPeriodFilter]}`);
    }
}

function createInvoiceRow(r) {
    let tr = document.createElement('tr'); tr.id = `inv_r${r}`;
    tr.addEventListener('dragstart', handleDragStart); tr.addEventListener('dragover', handleDragOver); tr.addEventListener('dragleave', handleDragLeave); tr.addEventListener('drop', handleDrop); tr.addEventListener('dragend', handleDragEnd);
    let hTd = document.createElement('td'); hTd.innerHTML = `<div class="drag-handle" onmousedown="this.closest('tr').setAttribute('draggable','true')" onmouseup="this.closest('tr').setAttribute('draggable','false')" onmouseleave="this.closest('tr').closest('tr').setAttribute('draggable','false')">⋮⋮</div>`;
    tr.appendChild(hTd);
    let saved = JSON.parse(localStorage.getItem(`inv_${curY}_${r}`)) || {};
    for(let c=0; c<9; c++) {
        let td = document.createElement('td'), val = saved[c] || '';
        td.className = 'calc-cell'; 
        if(c===0) { 
            td.style.display = 'none'; 
            td.innerHTML = `<input type="hidden" id="inv_r${r}c${c}" value="${val}">`; 
        } 
        else if (c===1) { 
            let isInvalid = val.trim().length > 0 && val.trim().length !== 10;
            let invalidClass = isInvalid ? 'inv-invalid' : '';
            let titleAttr = isInvalid ? 'title="發票號碼未填滿 (需10碼)"' : '';
            td.innerHTML = `<input type="text" id="inv_r${r}c${c}" value="${val}" class="${invalidClass}" ${titleAttr} onfocus="handleInvNumFocus(this, ${r})" oninput="calcInvoice(${r},${c})">`; 
        } 
        else if (c===4) { 
            td.innerHTML = `<input type="text" id="inv_r${r}c${c}" value="${val}" class="custom-date-picker" placeholder="選擇日期" onchange="calcInvoice(${r},${c})">`; 
        } 
        else if (c===2) { 
            td.innerHTML = `<input type="text" id="inv_r${r}c${c}" value="${val}" autocomplete="off" onfocus="openInvVipMenu(this, ${r})" oninput="filterInvVipMenu(this.value); calcInvoice(${r},${c})">`; 
        }
        else { 
            let ro = [6,7].includes(c); 
            td.innerHTML = `<input type="text" id="inv_r${r}c${c}" value="${val}" class="${ro?'readonly':''}" ${ro?'readonly tabindex="-1"':''} oninput="calcInvoice(${r},${c})">`; 
        }
        tr.appendChild(td);
    }
    return tr;
}

let currentInvPeriodFilter = 'all';
function selectInvPeriod(val, el) {
    currentInvPeriodFilter = val;
    let navs = el.parentElement.querySelectorAll('.month-btn');
    navs.forEach(b => b.classList.remove('active')); el.classList.add('active');
    
    let prefixBtn = document.getElementById('setPrefixBtn');
    if(prefixBtn) {
        if(val === 'all') {
            prefixBtn.style.display = 'none';
        } else {
            prefixBtn.style.display = 'inline-block';
            prefixBtn.innerText = `🔤 設定 ${val} 字軌`;
        }
    }
    filterInvoiceTable();
}

function calcInvoice(r, c, save=true) {
    const g = (col) => { let el = document.getElementById(`inv_r${r}c${col}`); return el ? el.value : ""; };
    const s = (col, val) => { if(document.getElementById(`inv_r${r}c${col}`)) document.getElementById(`inv_r${r}c${col}`).value = val; };
    let rc = parseInt(localStorage.getItem(`invCount_${curY}`)) || 30;
    
    if(c === 2) {
        let v = g(2).trim();
        let shortcuts = {
            'a': '小花',
            'A': '小花'
        };
        
        if (shortcuts[v]) {
            s(2, shortcuts[v]); 
            let dd = document.getElementById('invVipDropdown');
            if (dd) dd.style.display = 'none';
        }
    }

    if(c === 1) {
        let invInput = document.getElementById(`inv_r${r}c1`);
        if(invInput) {
            let v = invInput.value.trim().toUpperCase();
            invInput.value = v;
            if(v.length > 0 && v.length !== 10) { invInput.classList.add('inv-invalid'); invInput.title = '發票號碼未填滿 (需10碼)'; } 
            else { invInput.classList.remove('inv-invalid'); invInput.title = ''; }
        }
    }
    
    let dateStr = g(4);
    if(dateStr) {
        let mMatch = dateStr.match(/(?:-|^)(\d{1,2})(?:-|$)/);
        if(mMatch) {
            let m = parseInt(mMatch[1], 10), p = "";
            if (m <= 2) p = "1-2月"; else if (m <= 4) p = "3-4月"; else if (m <= 6) p = "5-6月"; else if (m <= 8) p = "7-8月"; else if (m <= 10) p = "9-10月"; else p = "11-12月";
            s(0, p);
        }
    }
    let preTax = parseFloat(String(g(5)).replace(/,/g,'')) || 0, tax = Math.round(preTax * 0.05), total = preTax + tax;
    s(6, tax); s(7, total);
    
    if(save) { 
        localStorage.setItem(`inv_${curY}_${r}`, JSON.stringify({0:g(0), 1:g(1), 2:g(2), 3:g(3), 4:g(4), 5:g(5), 6:g(6), 7:g(7), 8:g(8)})); 
        
        if(window.calcTimer2) clearTimeout(window.calcTimer2);
        window.calcTimer2 = setTimeout(() => {
            let ec = 0; for(let i=rc-1; i>=0; i--){ let dr = JSON.parse(localStorage.getItem(`inv_${curY}_${i}`))||{}; if(!dr[1]&&!dr[2]&&!dr[3]&&!dr[4]&&!dr[5]) ec++; else break; }
            if (ec < 10) { for(let i=0; i<10; i++) { document.getElementById('inv-tb').appendChild(createInvoiceRow(rc++)); } localStorage.setItem(`invCount_${curY}`, rc); }
            filterInvoiceTable(); 
        }, 400);
    }
}

document.addEventListener('focusin', event => {
    const field = event.target;
    if (!field.matches('#inv-tb .custom-date-picker') || field._flatpickr) return;
    const picker = flatpickr(field, { dateFormat: 'Y-m-d', disableMobile: true });
    picker.open();
});

function filterInvoiceTable() {
    const body = document.getElementById('inv-tb');
    if (!body || body.closest('.page-content').hidden) return;
    clearTimeout(window.invFilterTimer);
    window.invFilterTimer = setTimeout(() => {
        let sk = document.getElementById('invSearchK').value.trim().toLowerCase(), rc = parseInt(localStorage.getItem(`invCount_${curY}`)) || 30, terms = sk ? sk.split(/[\s,，]+/) : [];
        let pFilter = currentInvPeriodFilter, emptyVisible = 0; 
        for(let r=0; r<rc; r++) {
            let tr = document.getElementById(`inv_r${r}`); if(!tr) continue;
            let d = JSON.parse(localStorage.getItem(`inv_${curY}_${r}`)) || {};
            let matchK = terms.length === 0 ? true : terms.some(term => (d[1]||"").toLowerCase().includes(term) || (d[2]||"").toLowerCase().includes(term) || (d[3]||"").toLowerCase().includes(term));
            let matchP = (pFilter === 'all') || (d[0] === pFilter) || (!d[0] || d[0].trim() === "");
            let hasData = !!d[1] || !!d[2] || !!d[3] || !!d[4] || !!d[5];
            if (!hasData) { if (sk === "" && emptyVisible < 10) { tr.style.display = ''; emptyVisible++; } else tr.style.display = 'none'; } 
            else { if (matchK && matchP) tr.style.display = ''; else tr.style.display = 'none'; }
        }
    }, 250);
}

// V3.82 像 Excel 一樣框選格子看加總：按住滑鼠從一格拖到另一格（金額格也可以），會框出一個長方形範圍，
// 旁邊浮出「加總／平均／計數」。Shift＋點 延伸範圍、Ctrl（Mac 用 ⌘）＋點 加選單格，Esc 或點別的地方取消。
let selectedCells = new Set();
let selAnchor = null, selPending = false, selActive = false, selLastTd = null;
const SEL_SKIP = '.drag-handle, .fill-handle, select, input[type="checkbox"], .btn-row-del, .btn-row-copy, .addon-chip, .contract-trigger, .assign-badge, .done-badge, .settled-badge';

function selRows(tbody) { return [...tbody.children].filter(tr => tr.style.display !== 'none'); }
function selPos(td) {
    const tr = td.parentElement, tbody = tr.parentElement;
    return { td, tbody, r: selRows(tbody).indexOf(tr), c: [...tr.children].indexOf(td) };
}
function selectRect(a, b) {
    selectedCells.forEach(td => td.classList.remove('cell-selected'));
    selectedCells.clear();
    const rows = selRows(a.tbody);
    const r1 = Math.min(a.r, b.r), r2 = Math.max(a.r, b.r), c1 = Math.min(a.c, b.c), c2 = Math.max(a.c, b.c);
    for (let r = r1; r <= r2; r++) {
        const tr = rows[r];
        if (!tr) continue;
        for (let c = c1; c <= c2; c++) {
            const td = tr.children[c];
            if (td && td.classList.contains('calc-cell') && td.offsetParent !== null) { td.classList.add('cell-selected'); selectedCells.add(td); }
        }
    }
}
function selectCell(td) { td.classList.add('cell-selected'); selectedCells.add(td); }
function clearSelection() {
    selectedCells.forEach(td => td.classList.remove('cell-selected'));
    selectedCells.clear();
    selAnchor = null;
    document.getElementById('selectionStatsBar').classList.remove('visible');
}
function cellNumber(td) {
    const ip = td.querySelector('input:not([type="hidden"]):not([type="checkbox"])');
    const raw = ip ? ip.value : td.innerText;
    const t = String(raw || '').replace(/[,\s$＄]/g, '').replace(/%$/, '');
    if (t === '' || !/^-?\d+(\.\d+)?$/.test(t)) return null;
    return parseFloat(t);
}
function updateStatsBar(nearTd) {
    const bar = document.getElementById('selectionStatsBar');
    let sum = 0, n = 0;
    selectedCells.forEach(td => { const v = cellNumber(td); if (v !== null) { sum += v; n++; } });
    if (n < 2) { bar.classList.remove('visible'); return; }
    const fmt = v => v.toLocaleString(undefined, { maximumFractionDigits: 2 });
    document.getElementById('selSum').innerText = fmt(sum);
    document.getElementById('selAvg').innerText = fmt(sum / n);
    document.getElementById('selCount').innerText = n;
    bar.dataset.sum = String(Math.round(sum * 100) / 100);
    bar.classList.add('visible');
    const td = nearTd || selLastTd;
    if (td) {
        const rc = td.getBoundingClientRect();
        const bw = bar.offsetWidth || 260, bh = bar.offsetHeight || 56;
        let left = rc.right + 10, top = rc.bottom + 6;
        if (left + bw > window.innerWidth - 10) left = Math.max(10, rc.left - bw - 10);
        if (top + bh > window.innerHeight - 10) top = Math.max(10, rc.top - bh - 6);
        bar.style.left = left + 'px';
        bar.style.top = top + 'px';
    }
}
async function copySelectionSum() {
    const v = document.getElementById('selectionStatsBar').dataset.sum || '';
    try { await navigator.clipboard.writeText(v); qtToast(`已複製加總 ${Number(v).toLocaleString()}`); } catch (e) {}
}
window.copySelectionSum = copySelectionSum;

document.addEventListener('mousedown', function(e) {
    if (e.button !== 0) return;
    if (e.target.closest('.selection-stats-bar')) return;
    const td = e.target.closest('td.calc-cell');
    if (!td || e.target.closest(SEL_SKIP)) { if (!e.target.closest('.selection-stats-bar')) clearSelection(); return; }
    const pos = selPos(td);
    if (e.shiftKey && selAnchor && selAnchor.tbody === pos.tbody) {
        e.preventDefault();
        selectRect(selAnchor, pos);
        selLastTd = td;
        updateStatsBar(td);
        return;
    }
    if ((e.ctrlKey || e.metaKey) && (!selAnchor || selAnchor.tbody === pos.tbody)) {
        e.preventDefault();
        if (selectedCells.has(td)) { td.classList.remove('cell-selected'); selectedCells.delete(td); }
        else selectCell(td);
        if (!selAnchor) selAnchor = pos;
        selLastTd = td;
        updateStatsBar(td);
        return;
    }
    clearSelection();
    selAnchor = pos;
    selPending = true;
    selActive = false;
    selLastTd = td;
    if (e.target.tagName !== 'INPUT') selectCell(td);
});
document.addEventListener('mousemove', function(e) {
    if (!selPending || !selAnchor) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const td = el && el.closest('td.calc-cell');
    if (!td || td.parentElement.parentElement !== selAnchor.tbody) return;
    if (td === selAnchor.td && !selActive) return;
    if (!selActive) {
        selActive = true;
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
    e.preventDefault();
    if (window.getSelection) window.getSelection().removeAllRanges();
    selLastTd = td;
    selectRect(selAnchor, selPos(td));
    updateStatsBar(td);
});
document.addEventListener('mouseup', function() {
    if (!selPending) return;
    selPending = false;
    if (selActive) updateStatsBar(selLastTd);
    selActive = false;
});
document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && selectedCells.size) clearSelection(); });
document.addEventListener('scroll', function() { if (selectedCells.size) updateStatsBar(selLastTd); }, true);

function handleDragStart(e) { dragSrcRow = this; e.dataTransfer.effectAllowed = 'move'; setTimeout(() => this.classList.add('dragging'), 0); }
function handleDragOver(e) { e.preventDefault(); let tr = this.closest('tr'); if (tr && dragSrcRow && tr !== dragSrcRow) { let b = tr.getBoundingClientRect(), o = b.y + (b.height/2); tr.classList.remove('drag-over-top','drag-over-bottom'); if (e.clientY - o > 0) tr.classList.add('drag-over-bottom'); else tr.classList.add('drag-over-top'); } return false; }
function handleDragLeave(e) { this.classList.remove('drag-over-top', 'drag-over-bottom'); }
function handleDrop(e) { 
    e.stopPropagation(); e.preventDefault(); let tr = this.closest('tr'), tBody = tr.parentElement;
    tBody.querySelectorAll('tr').forEach(r => r.classList.remove('drag-over-top', 'drag-over-bottom')); 
    if (dragSrcRow && tr && dragSrcRow !== tr && dragSrcRow.parentElement === tBody) { 
        let si = parseInt(dragSrcRow.id.replace(/\D/g, '')), ti = parseInt(tr.id.replace(/\D/g, '')), b = tr.getBoundingClientRect(), o = b.y + (b.height/2); 
        if (e.clientY - o > 0) ti++; if (si < ti) ti--; 
        
        if (tBody.id === 'inv-tb') reorderData(si, ti, 'inv');
        else reorderData(si, ti, 'main');
    } return false; 
}
function handleDragEnd(e) { this.classList.remove('dragging'); this.setAttribute('draggable', 'false'); }

function reorderData(si, ti, type = 'main') {
    if (si === ti) return; 
    let prefix = '', countKey = '', rc = 0;
    
    if(type === 'inv') { prefix = 'inv_'; countKey = `invCount_${curY}`; rc = parseInt(localStorage.getItem(countKey)) || 30; }
    else { prefix = 'd_'; countKey = `rowCount_${curY}`; rc = parseInt(localStorage.getItem(countKey)) || 65; }

    let all = [];
    for (let i = 0; i < rc; i++) all.push(JSON.parse(localStorage.getItem(`${prefix}${curY}_${i}`)) || {});
    let moved = all.splice(si, 1)[0]; all.splice(ti, 0, moved);
    for (let i = 0; i < rc; i++) localStorage.setItem(`${prefix}${curY}_${i}`, JSON.stringify(all[i]));
    
    if (type === 'inv') { initInvoiceTable(); filterInvoiceTable(); } 
    else { clearRowCache(); window.settleCheckedIdxs.clear(); initTable(); filterTable(); runSettleSearch(); }
}

function toggleSettled(r) {
    let d = getRowData(r);
    let currentlySettled = document.getElementById(`r${r}`).classList.contains('is-settled');
    if (currentlySettled) {
        document.getElementById(`r${r}c12`).value = '';
    } else {
        let total = parseFloat(String(d[11]).replace(/,/g,'')) || 0;
        let deposit = parseFloat(String(d[8]).replace(/,/g,'')) || 0;
        document.getElementById(`r${r}c12`).value = total - deposit;
    }
    calc(r, 12, true);
}
window.toggleSettled = toggleSettled;



function toggleDoneFlag(r) {
    const hidden = document.getElementById(`r${r}c24`);
    if (!hidden) return;
    hidden.value = (hidden.value === '完') ? '製' : '完';
    calc(r, 24, true);
}
window.toggleDoneFlag = toggleDoneFlag;

function reflectCompletedCase(row) {
    const tr = document.getElementById(`r${row}`);
    if (!tr) return;
    document.getElementById(`r${row}c24`).value = '完';
    document.getElementById(`r${row}c24badge`).classList.add('active');
    tr.classList.toggle('is-all-done', tr.classList.contains('is-settled'));
}

// ---------- 追加費用：案件明細上的小標籤＋編輯視窗 ----------
// V3.81 分潤檢查只看一件事：公司％＋老闆％＋夥伴％ 加起來是不是 100。不限定任何比例
// 未稅額是 0 的免費案子不檢查；有細項的案子看每一項各自加起來是不是 100
function pctSumOk(pc, pb, pp) { return Math.abs(addonNum(pc) + addonNum(pb) + addonNum(pp) - 100) < 0.01; }
function pctSumText(pc, pb, pp) { return String(+(addonNum(pc) + addonNum(pb) + addonNum(pp)).toFixed(2)); }
function refreshSplitCheck(r, scheduleBadge = true) {
    const tr = document.getElementById(`r${r}`);
    const els = [14, 15, 16].map(c => document.getElementById(`r${r}c${c}`));
    if (!tr || els.some(el => !el)) return;
    const d = getRowData(r);
    const hasData = !!(d[1] || d[2] || d[3] || d[9]);
    const net = rowNet(d);
    let bad = false, tip = '';
    if (hasData && net !== 0) {
        const items = itemList(d);
        if (items.length) {
            const wrong = items.filter(it => !pctSumOk(it.pc, it.pb, it.pp));
            if (wrong.length) { bad = true; tip = `細項的 % 加起來不是 100：\n${wrong.map(it => `・${it.name}：${pctSumText(it.pc, it.pb, it.pp)}%`).join('\n')}\n點案名旁的標籤去改`; }
        } else if (!pctSumOk(els[0].value, els[1].value, els[2].value)) {
            bad = true;
            tip = `含已封存比例的分潤合計為 ${pctSumText(els[0].value, els[1].value, els[2].value)}%，要剛好 100%`;
        }
    }
    els.forEach(el => { const td = el.closest('td'); td.classList.toggle('split-warn', bad); td.title = bad ? tip : ''; });
    tr.classList.toggle('has-split-warn', bad);
    if (scheduleBadge) {
        clearTimeout(window._splitCountTimer);
        window._splitCountTimer = setTimeout(updateSplitWarnBadge, 300);
    }
}
function updateSplitWarnBadge() {
    const badge = document.getElementById('split-warn-badge');
    if (!badge) return;
    const n = document.querySelectorAll('#tb tr.has-split-warn').length;
    badge.style.display = n ? 'inline-flex' : 'none';
    badge.textContent = `⚠ % 加起來不是 100：${n} 筆`;
}
function jumpToSplitWarn() {
    const rows = [...document.querySelectorAll('#tb tr.has-split-warn')].filter(tr => tr.style.display !== 'none');
    if (!rows.length) { qtToast('目前畫面上的分潤都對，可能要切到「全部月份」才看得到'); return; }
    window._splitJump = ((window._splitJump ?? -1) + 1) % rows.length;
    const tr = rows[window._splitJump];
    tr.classList.add('case-pinned', 'row-flash');
    tr.scrollIntoView({ block: 'center' });
    setTimeout(() => tr.classList.remove('row-flash'), 1600);
    const r = tr.id.replace('r', '');
    const target = tr.querySelector('td.split-warn input');
    if (target) target.focus({ preventScroll: true });
}
Object.assign(window, { refreshSplitCheck, updateSplitWarnBadge, jumpToSplitWarn });

function refreshAddonChip(r) {
    const chip = document.getElementById(`r${r}addon`);
    if (!chip) return;
    const d = getRowData(r);
    const list = addonList(d);
    const sum = addonSum(d);
    const items = itemList(d);
    const netInput = document.getElementById(`r${r}c9`);
    const netTotal = document.getElementById(`r${r}c9total`);
    if (netInput && netTotal) {
        const td = netInput.closest('td');
        const base = addonNum(netInput.value);
        const has = list.length > 0;
        td.classList.toggle('net-has-addon', has);
        netInput.readOnly = items.length > 0;
        td.classList.toggle('net-from-items', items.length > 0);
        netTotal.textContent = has ? String(base + sum) : '';
        td.title = items.length
            ? `細項加總 ${base}${has ? ` ＋ 追加 ${sum} ＝ ${base + sum}` : ''}\n點案名旁的標籤可以改細項`
            : (has ? `案子本身 ${base} ＋ 追加 ${sum} ＝ ${base + sum}\n點一下可以改案子本身的金額` : '');
    }
    [14, 15, 16].forEach(c => {
        const el = document.getElementById(`r${r}c${c}`);
        if (!el) return;
        el.readOnly = items.length > 0;
        el.classList.toggle('pct-from-items', items.length > 0);
        el.title = items.length ? '有細項時，% 是照每一項的分潤換算出來的，要改請點案名旁的標籤' : '';
    });
    chip.classList.toggle('has', list.length > 0 && !items.length);
    chip.classList.toggle('has-items', items.length > 0);
    if (!items.length && !list.length) {
        chip.textContent = '＋';
        chip.title = '細項／追加費用';
    } else {
        chip.textContent = (items.length ? `${items.length}項` : '') + (list.length ? `${items.length ? ' ' : ''}+${addonShort(sum)}` : '');
        const lines = [];
        if (items.length) lines.push('細項：', ...items.map(it => `・${String(it.name || '').trim() || '項目'}　$${addonNum(it.amount).toLocaleString()}`));
        if (list.length) lines.push('追加：', ...list.map(a => `・${String(a.desc || '').trim() || '追加費用'}　$${addonNum(a.amount).toLocaleString()}`));
        chip.title = lines.join('\n');
    }
}

window._addonDraft = null;
function openAddonEditor(r) {
    const d = getRowData(r);
    const rowPct = [document.getElementById(`r${r}c14`), document.getElementById(`r${r}c15`), document.getElementById(`r${r}c16`)].map(el => el ? el.value : '');
    window._addonDraft = {
        r,
        defaultPct: rowPct,
        items: addonList(d).map(a => ({ desc: String(a.desc || ''), amount: a.amount === '' || a.amount == null ? '' : String(a.amount) })),
        lines: itemList(d).map(it => ({ name: String(it.name || ''), amount: it.amount == null ? '' : String(it.amount), assign: String(it.assign || ''), pc: String(it.pc ?? ''), pb: String(it.pb ?? ''), pp: String(it.pp ?? '') }))
    };
    document.getElementById('addon-modal-title').textContent = `${d[1] || ''} 案件內容`.trim();
    document.getElementById('addon-modal-sub').textContent = `${d[3] || '（未填案名）'}${d[2] ? '・' + d[2] : ''}`;
    renderCeItems();
    renderAddonList();
    document.getElementById('addon-modal').classList.add('active');
}

function renderCeItems() {
    const lines = window._addonDraft.lines;
    document.getElementById('ce-item-list').innerHTML = lines.map((it, i) => {
        const bad = (String(it.name).trim() || String(it.amount).trim()) && !pctSumOk(it.pc, it.pb, it.pp);
        return `
        <div class="ce-item-row ${bad ? 'bad' : ''}" ${bad ? `title="含已封存比例的分潤合計為 ${pctSumText(it.pc, it.pb, it.pp)}%，要剛好 100%"` : ''}>
            <input type="text" value="${qtEsc(it.name)}" oninput="window._addonDraft.lines[${i}].name=this.value">
            <input type="number" class="num" value="${qtEsc(it.amount)}" onwheel="this.blur()" oninput="window._addonDraft.lines[${i}].amount=this.value; updateAddonSum()">
            <input type="number" class="num pct" value="${qtEsc(it.pc)}" onwheel="this.blur()" oninput="cePct(${i}, 'pc', this.value)">
            <input type="number" class="num pct" value="${qtEsc(it.pb)}" onwheel="this.blur()" oninput="cePct(${i}, 'pb', this.value)">
            <button onclick="ceRemoveItem(${i})" title="刪除這項">✕</button>
        </div>`;
    }).join('') || `<div class="addon-empty">沒有細項，這個案子就照原本「未稅額」和整筆的 % 計算</div>`;
    updateAddonSum();
}
function cePct(i, key, v) {
    if (key !== 'pc' && key !== 'pb') return;
    window._addonDraft.lines[i][key] = v;
    const it = window._addonDraft.lines[i];
    const bad = (String(it.name).trim() || String(it.amount).trim()) && !pctSumOk(it.pc, it.pb, it.pp);
    const rowEl = document.querySelectorAll('#ce-item-list .ce-item-row')[i];
    rowEl.classList.toggle('bad', !!bad);
    rowEl.title = bad ? `含已封存比例的分潤合計為 ${pctSumText(it.pc, it.pb, it.pp)}%，要剛好 100%` : '';
    updateAddonSum();
}
function ceAddItem() {
    const lines = window._addonDraft.lines;
    const last = lines[lines.length - 1];
    const [pc, pb] = last ? [last.pc, last.pb] : window._addonDraft.defaultPct;
    lines.push({ name: '', amount: '', assign: '', pc: pc || '', pb: pb || '', pp: '' });
    renderCeItems();
    const rows = document.querySelectorAll('#ce-item-list .ce-item-row');
    if (rows.length) rows[rows.length - 1].querySelector('input').focus();
}
function ceRemoveItem(i) { window._addonDraft.lines.splice(i, 1); renderCeItems(); }

function renderAddonList() {
    const items = window._addonDraft.items;
    document.getElementById('addon-list').innerHTML = items.map((a, i) => `
        <div class="addon-row">
            <input type="text" value="${qtEsc(a.desc)}" oninput="window._addonDraft.items[${i}].desc=this.value">
            <input type="number" value="${qtEsc(a.amount)}" onwheel="this.blur()" oninput="window._addonDraft.items[${i}].amount=this.value; updateAddonSum()">
            <button onclick="addonRemoveRow(${i})" title="刪除這筆">✕</button>
        </div>`).join('');
    updateAddonSum();
}
function ceDraftRow() {
    const draft = window._addonDraft;
    const d = { ...getRowData(draft.r) };
    d[25] = (document.getElementById(`r${draft.r}c25`) || {}).value || d[25];
    d[27] = draft.items.map(a => ({ desc: a.desc, amount: addonNum(a.amount) }));
    d[28] = draft.lines.map(it => ({ name: it.name, amount: addonNum(it.amount), assign: it.assign, pc: addonNum(it.pc), pb: addonNum(it.pb), pp: addonNum(it.pp) }));
    return d;
}
function updateAddonSum() {
    const draft = window._addonDraft;
    if (!draft) return;
    const d = ceDraftRow();
    const addon = addonSum(d);
    const box = document.getElementById('addon-sum');
    const fmt = n => '$ ' + Math.round(n).toLocaleString();
    const sp = itemSplit(d);
    if (sp) {
        const disc = itemDiscountPercent(d);
        box.innerHTML = `
            <div class="ce-sum-row"><span>細項合計${disc < 100 ? `（合約折扣會在存檔後平均分攤）` : ''}</span><b>${fmt(sp.base)}</b></div>
            ${addon ? `<div class="ce-sum-row addon"><span>追加費用</span><b>＋${fmt(addon).slice(2)}</b></div>` : ''}
            <div class="ce-sum-row total"><span>未稅額</span><b>${fmt(sp.base + addon)}</b></div>
            <div class="ce-split"><span>公司 <b>${fmt(sp.c)}</b></span><span>老闆 <b>${fmt(sp.b)}</b></span></div>`;
    } else {
        box.innerHTML = addon ? `<div class="ce-sum-row addon"><span>追加費用合計</span><b>＋${fmt(addon).slice(2)}</b></div>` : '';
    }
}
function addonAddRow(desc) {
    window._addonDraft.items.push({ desc, amount: '' });
    renderAddonList();
    const rows = document.querySelectorAll('#addon-list .addon-row');
    const last = rows[rows.length - 1];
    if (last) last.querySelectorAll('input')[desc ? 1 : 0].focus();
}
function addonAddPreset(desc) {
    const items = window._addonDraft.items;
    const blank = items.findIndex(a => !String(a.desc).trim() && !String(a.amount).trim());
    if (blank !== -1) {
        items[blank].desc = desc;
        renderAddonList();
        document.querySelectorAll('#addon-list .addon-row')[blank].querySelectorAll('input')[1].focus();
    } else {
        addonAddRow(desc);
    }
}
function addonRemoveRow(i) { window._addonDraft.items.splice(i, 1); renderAddonList(); }
function closeAddonEditor() { document.getElementById('addon-modal').classList.remove('active'); window._addonDraft = null; }
async function saveAddonEditor() {
    const draft = window._addonDraft;
    if (!draft) return;
    const lines = draft.lines.filter(it => String(it.name).trim() || String(it.amount).trim());
    for (let i = 0; i < lines.length; i++) {
        const it = lines[i];
        if (!String(it.name).trim()) { await uiAlert(`第 ${i + 1} 個細項沒有填名稱。`); return; }
        if (String(it.amount).trim() === '' || isNaN(parseFloat(it.amount))) { await uiAlert(`「${it.name}」沒有填金額。`); return; }
    }
    const adds = draft.items.filter(a => String(a.desc).trim() || String(a.amount).trim());
    if (adds.some(a => !String(a.desc).trim())) { await uiAlert("每一筆追加都要填「說明」，客戶才知道這筆是什麼費用。"); return; }
    if (adds.some(a => String(a.amount).trim() === '' || isNaN(parseFloat(a.amount)))) { await uiAlert("每一筆追加都要填金額（未稅）。"); return; }

    const r = draft.r;
    const d = { ...getRowData(r) };
    const hadItems = itemList(d).length > 0;
    d[27] = adds.map(a => ({ desc: String(a.desc).trim(), amount: parseFloat(a.amount) }));
    d[28] = lines.map(it => ({ name: String(it.name).trim(), amount: parseFloat(it.amount), assign: it.assign, pc: addonNum(it.pc), pb: addonNum(it.pb), pp: addonNum(it.pp), disc: 0 }));
    setRowData(r, d);
    closeAddonEditor();
    if (hadItems && lines.length === 0) {
        [9, 14, 15, 16].forEach(c => { const el = document.getElementById(`r${r}c${c}`); if (el) el.readOnly = false; });
    }
    calc(r, 9, true);
    if (d[25]) { recomputeContract(d[25]); initTable(); }
    qtToast('已儲存案件內容');
}
Object.assign(window, { refreshAddonChip, openAddonEditor, renderCeItems, cePct, ceAddItem, ceRemoveItem, renderAddonList, updateAddonSum, addonAddRow, addonAddPreset, addonRemoveRow, closeAddonEditor, saveAddonEditor });

function escHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function computeNextIdForPrefix(prefix, currentRow) {
    let maxNum = 0, pad = 3;
    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    yList.forEach(year => {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let i = 0; i < rc; i++) {
            if (year === curY && i === currentRow) continue;
            let d;
            try { d = JSON.parse(localStorage.getItem(`d_${year}_${i}`)) || {}; } catch(e) { continue; }
            let existingId = (d[1] || '').trim();
            if (!existingId.startsWith(prefix)) continue;
            let rest = existingId.slice(prefix.length);
            let m = rest.match(/^(\d+)/);
            if (!m) continue;
            let num = parseInt(m[1], 10);
            if (num >= maxNum) { maxNum = num; pad = m[1].length; }
        }
    });
    if (maxNum === 0) return null;
    return prefix + String(maxNum + 1).padStart(pad, '0');
}

async function checkIdDuplicate(r) {
    const input = document.getElementById(`r${r}c1`);
    if (!input) return;
    const val = input.value.trim();
    if (!/^[A-Za-z]+\d+$/.test(val)) return;
    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    for (const year of yList) {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let i = 0; i < rc; i++) {
            if (year === curY && i === r) continue;
            let d;
            try { d = JSON.parse(localStorage.getItem(`d_${year}_${i}`)) || {}; } catch(e) { continue; }
            if ((d[1] || '').trim() === val) {
                await uiAlert(`編號「${val}」在 ${year}年 已經被用過了(${d[2] || '未填客戶'} - ${d[3] || '未填案名'})，這格已經幫你清空，請改用別的編號。`, "編號重複，不能使用");
                input.value = '';
                calc(r, 1, true);
                input.focus();
                return;
            }
        }
    }
}

function updateIdGhost(r) {
    const input = document.getElementById(`r${r}c1`);
    const ghostEl = document.getElementById(`r${r}c1ghost`);
    if (!input || !ghostEl) return;
    const val = input.value;
    const match = val.match(/^([A-Za-z]+)$/);
    if (!match) { ghostEl.innerHTML = ''; input.dataset.suggestion = ''; return; }
    const suggestion = computeNextIdForPrefix(match[1], r);
    if (!suggestion || suggestion.length <= val.length) { ghostEl.innerHTML = ''; input.dataset.suggestion = ''; return; }
    const remainder = suggestion.slice(val.length);
    ghostEl.innerHTML = `<span class="ghost-typed">${escHtml(val)}</span><span class="ghost-suggest">${escHtml(remainder)}</span>`;
    input.dataset.suggestion = suggestion;
}

function clearIdGhost(r) {
    const ghostEl = document.getElementById(`r${r}c1ghost`);
    if (ghostEl) ghostEl.innerHTML = '';
    const input = document.getElementById(`r${r}c1`);
    if (input) input.dataset.suggestion = '';
}

function handleIdInput(r) {
    updateIdGhost(r);
    calc(r, 1);
}

function handleIdKeydown(e, r) {
    if (e.key === 'Enter') {
        const input = document.getElementById(`r${r}c1`);
        const suggestion = input ? input.dataset.suggestion : '';
        if (suggestion && /^[A-Za-z]+$/.test(input.value)) {
            e.preventDefault();
            e.stopPropagation();
            input.value = suggestion;
            clearIdGhost(r);
            calc(r, 1);
        }
    }
}

function calc(r, c, save=true) {
    const g = (col) => { let el = document.getElementById(`r${r}c${col}`); return el ? (el.type==='checkbox'?el.checked:el.value) : ""; };
    const s = (col, val) => { if(document.getElementById(`r${r}c${col}`)) document.getElementById(`r${r}c${col}`).value = val; };
    let rc = parseInt(localStorage.getItem(`rowCount_${curY}`)) || 65;
    
    if(c === 1) {
        let vRaw = g(1).trim();
        let firstChar = vRaw.charAt(0);

        if (/^[A-Za-z]$/.test(firstChar)) {
            const clientName = resolveClientCode(firstChar);

            if (clientName) {
                s(2, clientName);
                let dd = document.getElementById('mainVipDropdown');
                if (dd) dd.style.display = 'none'; 
            }
        }
    }

    if(c === 2) {
        let v = g(2).trim();
        const client = /^[A-Za-z]$/.test(v) ? resolveClientCode(v, true) : '';
        if (client) {
            s(2, client);
            let dd = document.getElementById('mainVipDropdown');
            if (dd) dd.style.display = 'none';
        }
    }

    if(c === 5) {
        let v = g(5).trim();
        if (v === "") {
            s(0, "");
        } else if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
            s(0, v.slice(0, 7));
        } else {
            let separator = v.includes('/') ? '/' : (v.includes('-') ? '-' : null);
            if (separator) {
                let m = v.split(separator)[0].replace(/\D/g, '');
                if (m) s(0, `${curY}-${m.padStart(2,'0')}`);
            }
        }
    }
    
    const rowForItems = { ...getRowData(r), 25: g(25) };
    if (c === 0 || c === 1 || c === 2) syncVideoPriceButton(document.getElementById('r' + r), g(2));
    const iSplit = itemSplit(rowForItems);
    if (iSplit) {
        s(9, String(iSplit.base));
        const disc = itemDiscountPercent(rowForItems);
        s(26, disc < 100 ? String(itemRawSum(rowForItems)) : '');
    }
    let addonTotal = addonSum(getRowData(r));
    let net = (parseFloat(String(g(9)).replace(/,/g,'')) || 0) + addonTotal, tax = g(7) ? Math.round(net*0.05) : 0, total = net + tax;
    let deposit = parseFloat(String(g(8)).replace(/,/g,'')) || 0, tail = parseFloat(String(g(12)).replace(/,/g,'')) || 0, rem = total - deposit - tail;
    s(10, tax); s(11, total); s(13, rem); 
    
    let pComp = parseFloat(g(14))/100 || 0;
    let pBoss = parseFloat(g(15))/100 || 0;
    let pPart = parseFloat(g(16))/100 || 0;
    
    let amtBoss = Math.round(net * pBoss);
    let amtPart = Math.round(net * pPart);
    let amtComp = Math.round(net * pComp);
    
    if (Math.abs(pComp + pBoss + pPart - 1.0) < 0.01) {
        amtComp = net - amtBoss - amtPart;
    }
    if (iSplit) {
        amtComp = iSplit.c; amtBoss = iSplit.b; amtPart = iSplit.p;
        s(14, iSplit.pc); s(15, iSplit.pb); s(16, iSplit.pp);
    }
    
    s(17, amtComp); 
    s(18, amtBoss); 
    s(19, amtPart);
    
    let row = document.getElementById(`r${r}`); 
    let isSettled = false;
    if (row) { 
        let isFree = (String(g(9)).trim() === '0') && addonTotal === 0; 
        isSettled = (net > 0 && rem <= 0) || isFree;
        row.classList.remove('is-settled'); 
        if (isSettled) row.classList.add('is-settled'); 
    }

    let badge = document.getElementById(`r${r}c3badge`);
    if (badge) badge.classList.toggle('active', isSettled);
    let doneBadge = document.getElementById(`r${r}c24badge`);
    let isDone = g(24) === '完';
    if (doneBadge) doneBadge.classList.toggle('active', isDone);
    colorizeProjName(r);
    refreshAddonChip(r);
    refreshSplitCheck(r, save);

    if (row) row.classList.toggle('is-all-done', isSettled && isDone);
    
    if(save) {
        let existingRow = getRowData(r);
        setRowData(r, {...existingRow, 0:g(0), 1:g(1), 2:g(2), 3:g(3), 4:g(4), 5:g(5), 6:g(6), 7:g(7), 8:g(8), 9:g(9), 10:g(10), 11:g(11), 12:g(12), 13:rem, 14:g(14), 15:g(15), 16:g(16), 17:g(17), 18:g(18), 19:g(19), 20:g(20), 24:g(24), 25:g(25), 26:g(26)});
        const details = row?.querySelector('.case-row-open');
        if (details) {
            details.hidden = ![1, 2, 3, 5, 9].some(column => Boolean(g(column)));
            details.setAttribute('aria-label', '開啟案件明細：' + (g(3) || g(1) || g(2) || '案件'));
        }
        
        if(window.calcTimer1) clearTimeout(window.calcTimer1);
        const editedYear = curY;
        window.calcTimer1 = setTimeout(() => {
            if (editedYear !== curY) return;
            if (!initialCaseBuild) {
                const body = document.getElementById('tb');
                const plan = caseRowPlan();
                if (body && plan.total > plan.count) {
                    appendCaseBatch(body, plan.count, plan.total, plan.count);
                    localStorage.setItem(`rowCount_${plan.year}`, plan.total);
                }
            }
            filterTable();
        }, 400);
    }
}

async function handleOptChange(r, c) {
    let sel = document.getElementById(`r${r}c${c}`);
    if (sel.value === "__ADD__") { let n = await uiPrompt("新增:"); if (n && n.trim() !== "") { opts[c].push(n.trim()); localStorage.setItem('vB_Opts', JSON.stringify(opts)); initTable(); } else sel.value = ""; } 
    else if (sel.value === "__DEL__") { let target = await uiPrompt("刪除名稱:"); if (target && opts[c].includes(target)) { opts[c] = opts[c].filter(i => i !== target); localStorage.setItem('vB_Opts', JSON.stringify(opts)); initTable(); } else sel.value = ""; } 
    else { calc(r, c); if (c === 4) colorizeTypeSelect(sel); }
}

const TYPE_COLOR_PALETTE = [
    { bg: 'rgba(0,122,255,0.12)',  fg: '#007AFF' },
    { bg: 'rgba(255,149,0,0.14)',  fg: '#C96500' },
    { bg: 'rgba(52,199,89,0.14)',  fg: '#1F8A3B' },
    { bg: 'rgba(191,90,242,0.14)', fg: '#8E24C9' },
    { bg: 'rgba(255,59,48,0.12)',  fg: '#D32F2F' },
    { bg: 'rgba(90,200,250,0.16)', fg: '#0B7A99' },
    { bg: 'rgba(255,45,85,0.12)',  fg: '#C2185B' },
    { bg: 'rgba(142,142,147,0.16)',fg: '#5E5E63' }
];
const TYPE_COLOR_FIXED = {
    '影片': { bg: 'rgba(10,132,255,0.14)', fg: '#0A72E0' },
    '圖片': { bg: 'rgba(52,199,89,0.16)',  fg: '#1F8A3B' },
    '動畫': { bg: 'rgba(142,142,147,0.16)', fg: '#5E5E63' }
};
function colorizeTypeSelect(sel) {
    if (!sel) return;
    let v = (sel.value || '').trim();
    if (!v) { sel.style.background = ''; sel.style.color = ''; sel.style.fontWeight = ''; return; }
    let c = TYPE_COLOR_FIXED[v];
    if (!c) {
        let hash = 0;
        for (let i = 0; i < v.length; i++) hash = (hash * 31 + v.charCodeAt(i)) >>> 0;
        c = TYPE_COLOR_PALETTE[hash % TYPE_COLOR_PALETTE.length];
    }
    sel.style.background = c.bg;
    sel.style.color = c.fg;
    sel.style.fontWeight = '800';
}
window.colorizeTypeSelect = colorizeTypeSelect;

function colorizeProjName(r) {
    const nameInput = document.getElementById(`r${r}c3`);
    const contractHidden = document.getElementById(`r${r}c25`);
    const trigger = document.getElementById(`r${r}c25trigger`);
    if (!nameInput || !contractHidden) return;
    let v = (contractHidden.value || '').trim();
    if (trigger) trigger.classList.toggle('has-value', !!v);
    if (!v) {
        nameInput.style.color = ''; nameInput.style.fontWeight = '';
        if (trigger) { trigger.style.background = ''; trigger.style.boxShadow = ''; }
        return;
    }
    let c = contractColorFor(v);
    nameInput.style.color = c.fg;
    nameInput.style.fontWeight = '800';
    if (trigger) {
        trigger.style.background = c.fg;
        trigger.style.borderColor = c.fg;
        trigger.style.boxShadow = `0 3px 10px ${c.fg}66`;
    }
}
window.colorizeProjName = colorizeProjName;

function getContracts() {
    try { return JSON.parse(localStorage.getItem('vB_Contracts')) || {}; } catch (e) { return {}; }
}
function saveContracts(obj) { localStorage.setItem('vB_Contracts', JSON.stringify(obj)); }

// V3.51：折扣輸入照台灣習慣解讀
// 「9」或「9.2」→ 9折 / 92折（10 以下當成「幾折」）
// 「92」「85」「95.5」→ 92折 / 85折 / 95.5折（11~99 當成百分比）
// 「0」「10」「100」或空白 → 原價
// 也接受「92折」「9.2折」「92%」這種帶字的寫法；超過 100 或亂打的回傳 null
function discountInputToPercent(val) {
    const cleaned = String(val == null ? '' : val).replace(/[折%％\s]/g, '').replace(/[０-９．]/g, ch => ch === '．' ? '.' : String.fromCharCode(ch.charCodeAt(0) - 0xFEE0));
    if (cleaned === '') return 100;
    const n = parseFloat(cleaned);
    if (isNaN(n) || n < 0 || !/^\d*\.?\d*$/.test(cleaned)) return null;
    if (n === 0) return 100;
    let percent = n <= 10 ? n * 10 : n;
    if (percent > 100) return null;
    return Math.round(percent * 100) / 100;
}
// 存起來的百分比 → 輸入框要顯示的樣子：90 → "9"、92 → "92"、100 → ""
function percentToDiscountInput(percent) {
    if (percent == null || percent >= 100) return '';
    return (percent % 10 === 0) ? String(percent / 10) : String(+percent.toFixed(2));
}
// 百分比 → 給人看的文字：90 → "9 折"、92 → "92 折"、100 → "原價"
function formatDiscountLabel(percent) {
    if (percent == null || percent >= 100) return '原價';
    return `${percentToDiscountInput(percent)} 折`;
}
window.formatDiscountLabel = formatDiscountLabel;

function recalcRowValues(d) {
    const iSplitR = itemSplit(d);
    if (iSplitR) {
        d[9] = String(iSplitR.base);
        d[26] = itemDiscountPercent(d) < 100 ? String(itemRawSum(d)) : '';
    }
    let net = rowNet(d);
    let hasInvoice = d[7] === true || d[7] === 'true';
    let tax = hasInvoice ? Math.round(net * 0.05) : 0;
    let total = net + tax;
    d[10] = String(tax);
    d[11] = String(total);
    let pComp = (parseFloat(d[14]) || 0) / 100;
    let pBoss = (parseFloat(d[15]) || 0) / 100;
    let pPart = (parseFloat(d[16]) || 0) / 100;
    let amtBoss = Math.round(net * pBoss);
    let amtPart = Math.round(net * pPart);
    let amtComp = Math.round(net * pComp);
    if (Math.abs(pComp + pBoss + pPart - 1.0) < 0.01) amtComp = net - amtBoss - amtPart;
    if (iSplitR) {
        const x = itemSplit(d);
        amtComp = x.c; amtBoss = x.b; amtPart = x.p;
        d[14] = x.pc; d[15] = x.pb; d[16] = x.pp;
    }
    d[17] = String(amtComp); d[18] = String(amtBoss); d[19] = String(amtPart);
    let deposit = parseFloat(String(d[8] || '0').replace(/,/g, '')) || 0;
    let tailAmt = parseFloat(String(d[12] || '0').replace(/,/g, '')) || 0;
    d[13] = String(total - deposit - tailAmt);
    return d;
}

const CONTRACT_COLOR_PALETTE = ['#3B5B6B', '#3F5D3A', '#4B4B6E', '#5A4A3A', '#3E5C76', '#5C4B57', '#454545', '#5B3A47'];
function contractColorFor(name, contracts = getContracts()) {
    if (contracts[name] && contracts[name].color) return { fg: contracts[name].color };
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
    return { fg: CONTRACT_COLOR_PALETTE[hash % CONTRACT_COLOR_PALETTE.length] };
}

function openContractMenu(el, r) {
    currentMainRow = r;
    let rect = el.getBoundingClientRect();
    let dd = document.getElementById('contractDropdown');
    dd.style.top = (rect.bottom + 6) + 'px';
    dd.style.left = rect.left + 'px';
    dd.style.display = 'flex';
    window.contractDeleteMode = false;
    renderContractMenu(r);
}
window.openContractMenu = openContractMenu;

function renderContractMenu(r) {
    const dd = document.getElementById('contractDropdown');
    const d = getRowData(r);
    const curVal = d[25] || '';
    const contracts = getContracts();
    const names = Object.keys(contracts).sort((a, b) => (contracts[a].completed ? 1 : 0) - (contracts[b].completed ? 1 : 0));
    const deleteMode = !!window.contractDeleteMode;

    let html = deleteMode
        ? `<div style="padding:6px 10px 2px 10px; font-size:11px; font-weight:800; color:#D32F2F;">點選要刪除的合約</div>`
        : `<div class="contract-dd-item ${!curVal ? 'active' : ''}" onclick="selectContractFromMenu(${r}, '')">— 無合約</div>`;

    if (names.length === 0) {
        html += `<div style="padding:10px 12px; font-size:12px; color:rgba(0,0,0,0.35);">目前沒有合約</div>`;
    } else {
        names.forEach(n => {
            const c = contractColorFor(n);
            const isActive = !deleteMode && curVal === n;
            const clickAction = deleteMode ? `quickDeleteContract('${n.replace(/'/g, "\\'")}', ${r})` : `selectContractFromMenu(${r}, '${n.replace(/'/g, "\\'")}')`;
            const activeStyle = isActive ? ` style="background:${c.fg}22; box-shadow: inset 0 0 0 1.5px ${c.fg}; color:${c.fg};"` : '';
            const doneTag = contracts[n].completed ? `<span style="font-size:10px; color:var(--light); margin-left:4px; flex-shrink:0;">已完成</span>` : '';
            html += `<div class="contract-dd-item${isActive ? ' active' : ''}"${activeStyle} onclick="${clickAction}"${contracts[n].completed && !isActive ? ' style="opacity:0.45;"' : ''}>
                <span style="display:flex; align-items:center; gap:8px; overflow:hidden;"><span class="cdd-dot" style="background:${c.fg}"></span><span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:${isActive ? 900 : 700};">${n}</span>${doneTag}</span>
                ${deleteMode ? `<i class="fas fa-times" style="color:#D32F2F;"></i>` : ''}
            </div>`;
        });
    }

    html += `<div class="contract-dd-divider"></div>`;
    if (deleteMode) {
        html += `<div class="contract-dd-item" style="justify-content:center; color:rgba(0,0,0,0.4);" onclick="window.contractDeleteMode=false; renderContractMenu(${r})"><i class="fas fa-arrow-left" style="margin-right:6px;"></i> 返回</div>`;
    } else {
        html += `<div style="display:flex; gap:4px;">
            <div class="contract-dd-item cdd-add" style="flex:1; justify-content:center;" onclick="promptNewContractFromMenu(${r})"><i class="fas fa-plus" style="margin-right:6px;"></i> 新增</div>
            <div class="contract-dd-item cdd-remove" style="flex:1; justify-content:center;" onclick="window.contractDeleteMode=true; renderContractMenu(${r})"><i class="fas fa-minus" style="margin-right:6px;"></i> 刪除</div>
        </div>`;
    }
    dd.innerHTML = html;
}

function closeContractMenu() { document.getElementById('contractDropdown').style.display = 'none'; }

function selectContractFromMenu(r, name) {
    applyContractToRow(r, name);
    closeContractMenu();
}
window.selectContractFromMenu = selectContractFromMenu;

const CONTRACT_PALETTE_CHOICES = ['#2ECC40', '#FF4136', '#0074D9', '#FF851B', '#B10DC9', '#39CCCC', '#F012BE', '#3D9970', '#FFDC00', '#85144b', '#01FF70', '#AAAAAA'];
function pickContractColor() {
    return new Promise(resolve => {
        const modal = document.getElementById('color-picker-modal');
        const wrap = document.getElementById('color-picker-swatches');
        wrap.innerHTML = CONTRACT_PALETTE_CHOICES.map(c =>
            `<div onclick="resolveColorPick('${c}')" style="width:36px; height:36px; border-radius:50%; background:${c}; cursor:pointer; border:2px solid rgba(0,0,0,0.08); transition:transform 0.15s;" onmouseover="this.style.transform='scale(1.15)'" onmouseout="this.style.transform='scale(1)'"></div>`
        ).join('');
        window._colorPickResolve = resolve;
        modal.classList.add('active');
    });
}
function resolveColorPick(color) {
    document.getElementById('color-picker-modal').classList.remove('active');
    if (window._colorPickResolve) { window._colorPickResolve(color); window._colorPickResolve = null; }
}
window.resolveColorPick = resolveColorPick;

async function promptNewContractFromMenu(r) {
    const name = await uiPrompt("新增合約名稱：");
    if (!name || !name.trim()) return;
    const color = await pickContractColor();
    let contracts = getContracts();
    contracts[name.trim()] = { discount: 100, color: color || null };
    saveContracts(contracts);
    applyContractToRow(r, name.trim());
    initTable();
    closeContractMenu();
}
window.promptNewContractFromMenu = promptNewContractFromMenu;

async function quickDeleteContract(name, r) {
    if (!(await uiConfirm(`確定要刪除合約「${name}」嗎？已經套用這個合約折扣的案子，金額不會被還原，只是不再屬於任何合約。`, "刪除合約確認"))) return;
    let contracts = getContracts();
    delete contracts[name];
    saveContracts(contracts);
    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    yList.forEach(year => {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let i = 0; i < rc; i++) {
            const raw = localStorage.getItem(`d_${year}_${i}`);
            if (!raw) continue;
            let dd; try { dd = JSON.parse(raw); } catch (e) { continue; }
            if (dd[25] !== name) continue;
            dd[25] = ''; dd[26] = '';
            localStorage.setItem(`d_${year}_${i}`, JSON.stringify(dd));
        }
    });
    clearRowCache();
    initTable();
    if (typeof r === 'number') renderContractMenu(r);
}
window.quickDeleteContract = quickDeleteContract;

// 把一份合約底下所有影片重新平均分攤折扣。percentOverride 有給就用它試算（還沒存進合約）
// 回傳 { ok, units, off, share, tooSmall: [名稱...] }；dryRun 為 true 時只試算不寫入
function recomputeContract(name, opts = {}) {
    if (!name) return { ok: true, units: 0, off: 0, share: 0, tooSmall: [] };
    const contracts = getContracts();
    const pct = opts.percent != null ? opts.percent : ((contracts[name] || {}).discount ?? 100);
    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    const rows = [];
    yList.forEach(year => {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let r = 0; r < rc; r++) {
            const raw = localStorage.getItem(`d_${year}_${r}`);
            if (!raw) continue;
            let d; try { d = JSON.parse(raw); } catch (e) { continue; }
            if (d[25] === name) rows.push({ year, r, d });
        }
    });
    rows.sort((a, b) => a.year === b.year ? a.r - b.r : a.year.localeCompare(b.year));

    const units = [];
    rows.forEach(x => {
        const items = Array.isArray(x.d[28]) ? x.d[28] : [];
        const live = items.filter(it => it && (String(it.name || '').trim() !== '' || addonNum(it.amount) !== 0));
        if (live.length) live.forEach(it => units.push({ x, item: it, orig: addonNum(it.amount), label: `${x.d[1] || ''} ${it.name || ''}`.trim() }));
        else {
            const orig = addonNum(x.d[26]) || addonNum(x.d[9]);
            units.push({ x, item: null, orig, label: `${x.d[1] || ''} ${x.d[3] || ''}`.trim() });
        }
    });
    const total = units.reduce((t, u) => t + u.orig, 0);
    const off = pct < 100 ? total - Math.round(total * pct / 100) : 0;
    const n = units.length;
    const share = n ? Math.floor(off / n) : 0;
    units.forEach((u, i) => { u.disc = i === n - 1 ? off - share * (n - 1) : share; });
    const tooSmall = units.filter(u => u.disc > u.orig).map(u => u.label);
    const result = { ok: tooSmall.length === 0, units: n, off, share, tooSmall };
    if (opts.dryRun || !result.ok) return result;

    units.forEach(u => {
        const d = u.x.d;
        if (u.item) u.item.disc = pct < 100 ? u.disc : 0;
        else if (pct < 100) { d[26] = String(u.orig); d[9] = String(u.orig - u.disc); }
        else { d[9] = String(u.orig); d[26] = ''; }
    });
    rows.forEach(x => {
        const d = recalcRowValues(x.d);
        localStorage.setItem(`d_${x.year}_${x.r}`, JSON.stringify(d));
    });
    clearRowCache();
    return result;
}
window.recomputeContract = recomputeContract;

// V3.72 修正：有些合約案子沒有存到「原價」（d[26] 是空的或 '0'），系統就把已經打過折的價格當成原價，
// 結果請款系統顯示「已折 0」、平均分攤也算錯。開啟時自動補回原價（現在的價格 ÷ 折數），
// 然後把還沒標記完成的合約重新平均分攤一次。已收款完成的合約只補原價，金額不動。
function migrateContractOriginals() {
    let contracts;
    try { contracts = JSON.parse(localStorage.getItem('vB_Contracts')) || {}; } catch (e) { return; }
    const touched = new Set();
    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    yList.forEach(year => {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let r = 0; r < rc; r++) {
            const key = `d_${year}_${r}`;
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            let d; try { d = JSON.parse(raw); } catch (e) { continue; }
            const c = d[25] && contracts[d[25]];
            if (!c) continue;
            const pct = c.discount ?? 100;
            if (pct >= 100) continue;
            if (Array.isArray(d[28]) && d[28].some(it => it && (String(it.name || '').trim() || addonNum(it.amount)))) continue;
            if (addonNum(d[26]) > 0) continue;
            const net = addonNum(d[9]);
            if (!net) continue;
            d[26] = String(Math.round(net * 100 / pct));
            localStorage.setItem(key, JSON.stringify(d));
            touched.add(d[25]);
        }
    });
    touched.forEach(name => { if (!contracts[name].completed) recomputeContract(name); });
    clearRowCache();
    if (touched.size) setTimeout(() => qtToast(`已補回 ${[...touched].join('、')} 裡缺少的原價，並重新平均分攤`), 1200);
}
window.migrateContractOriginals = migrateContractOriginals;

// 合約案子（沒有細項）在「未稅額」改金額：當成改原價，改完自動重新平均分攤
function onContractNetChange(r) {
    const d = getRowData(r);
    const name = d[25];
    if (!name || itemDiscountPercent(d) >= 100 || itemList(d).length) return;
    const v = addonNum(document.getElementById(`r${r}c9`).value);
    const nd = { ...d, 26: String(v), 9: String(v) };
    setRowData(r, nd);
    recomputeContract(name);
    initTable();
    filterTable();
    qtToast(`合約案子的未稅額當成原價 $${v.toLocaleString()}，已重新平均分攤「${name}」的折扣`);
}
window.onContractNetChange = onContractNetChange;

function applyContractToRow(r, contractName) {
    const netInput = document.getElementById(`r${r}c9`);
    const origInput = document.getElementById(`r${r}c26`);
    const contractInput = document.getElementById(`r${r}c25`);
    if (!netInput || !origInput || !contractInput) return;
    const oldName = contractInput.value;

    if (!contractName) {
        if (origInput.value) netInput.value = origInput.value;
        origInput.value = '';
        contractInput.value = '';
        const d = { ...getRowData(r) };
        if (Array.isArray(d[28])) { d[28] = d[28].map(it => ({ ...it, disc: 0 })); setRowData(r, d); }
        calc(r, 9, true);
        if (oldName) recomputeContract(oldName);
        clearRowCache(); initTable();
        return;
    }

    let originalPrice = (origInput.value && parseFloat(origInput.value) > 0) ? parseFloat(origInput.value) : (parseFloat(netInput.value) || 0);
    if (!itemList(getRowData(r)).length) { origInput.value = String(originalPrice); netInput.value = String(originalPrice); }
    contractInput.value = contractName;
    calc(r, 9, true);
    const res = recomputeContract(contractName);
    if (!res.ok) uiAlert(`合約「${contractName}」平均分攤後，每支要折約 $${res.share.toLocaleString()}，但這些影片本身比這個金額還便宜：\n${res.tooSmall.join('\n')}\n\n金額先維持原價，請調整折扣或案子。`);
    if (oldName && oldName !== contractName) recomputeContract(oldName);
    clearRowCache(); initTable();
}
window.applyContractToRow = applyContractToRow;

let currentContractSelected = null;

// ================= V3.53 合約頁 =================
// 每份合約底下的案子，順便算好折扣前／折扣後的未稅、含稅，跟還沒收的錢
function contractJsArg(n) { return qtEsc(String(n).replace(/\\/g, '\\\\').replace(/'/g, "\\'")); }
function contractToday() {
    const t = new Date();
    return `${t.getFullYear()}/${String(t.getMonth() + 1).padStart(2, '0')}/${String(t.getDate()).padStart(2, '0')}`;
}
function contractNum(v) { const n = parseFloat(String(v == null ? '' : v).replace(/,/g, '')); return isNaN(n) ? 0 : n; }

function collectContractRows(names) {
    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    const byName = new Map([...names].map(name => [name, []]));
    yList.forEach(year => {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let r = 0; r < rc; r++) {
            const raw = localStorage.getItem(`d_${year}_${r}`);
            if (!raw) continue;
            let d; try { d = JSON.parse(raw); } catch (e) { continue; }
            const rows = byName.get(d[25]);
            if (!rows) continue;
            const hasInv = d[7] === true || d[7] === 'true';
            // V3.59：案子本身（會打折）跟追加費用（不打折）分開算，畫面才能分開列
            const parts = rowParts(d);
            const addonItems = parts.filter(p => p.kind === 'addon');
            const addon = addonItems.reduce((t, p) => t + p.pre, 0);
            const addonGross = addonItems.reduce((t, p) => t + p.total, 0);
            const base = contractNum(d[9]);
            const baseOrig = contractNum(d[26]) || base;
            const baseOrigGross = baseOrig + (hasInv ? Math.round(baseOrig * 0.05) : 0);
            const after = base + addon;
            const afterGross = contractNum(d[11]) || parts.reduce((t, p) => t + p.total, 0);
            const baseGross = afterGross - addonGross;
            const unpaid = Math.max(0, contractNum(d[13]));
            rows.push({ year, row: r, d, hasInv, base, baseOrig, baseOrigGross, baseGross, addon, addonGross, addonItems,
                orig: baseOrig + addon, origGross: baseOrigGross + addonGross, after, afterGross, unpaid,
                billingReason: contractBillingReason(d, billingAmounts(d, parts).due) });
        }
    });
    for (const rows of byName.values()) {
        rows.sort((a, b) => a.year === b.year ? a.row - b.row : a.year.localeCompare(b.year));
    }
    return byName;
}

function getContractRows(name) {
    return collectContractRows([name]).get(name);
}

let studioContractRows = new Map();

function summarizeContractRows(rows) {
    const keys = ['orig', 'origGross', 'after', 'afterGross', 'unpaid', 'base', 'baseOrig', 'baseOrigGross', 'baseGross', 'addon', 'addonGross'];
    const s = { count: rows.length };
    keys.forEach(k => { s[k] = 0; });
    rows.forEach(x => keys.forEach(k => { s[k] += x[k] || 0; }));
    s.allPaid = rows.length > 0 && s.unpaid <= 0;
    return s;
}

function renderContractPage() {
    const contracts = getContracts();
    const names = Object.keys(contracts);
    const listEl = document.getElementById('contract-list');
    if (!listEl) return;

    studioContractRows = collectContractRows(names);
    const active = names.filter(n => !contracts[n].completed);
    const done = names.filter(n => contracts[n].completed);
    if (!currentContractSelected || !contracts[currentContractSelected]) {
        currentContractSelected = active[0] || done[0] || null;
    }

    const itemHtml = (n) => {
        const info = contracts[n];
        const isActive = n === currentContractSelected;
        const sum = summarizeContractRows(studioContractRows.get(n) || []);
        const sub = info.completed
            ? [sum.count + ' 件', info.completedAt].filter(Boolean).join(' · ')
            : `${sum.count} 件${sum.unpaid > 0 ? ` · 待收 $${sum.unpaid.toLocaleString()}` : ''}`;
        return `
        <button type="button" class="ct-list-item ${isActive ? 'is-active' : ''}" data-contract-name="${qtEsc(n)}" aria-pressed="${isActive}" onclick="selectContract(this.dataset.contractName)">
            <span class="ct-list-name" title="${qtEsc(n)}">${qtEsc(n)}</span>
            <span class="ct-list-sub">${qtEsc(sub)}</span>
        </button>`;
    };

    const archiveOpen = localStorage.getItem('vB_ContractDoneCollapsed') === '0';
    listEl.innerHTML = `${active.map(itemHtml).join('')}
        ${done.length ? `<details class="ct-archive" ${archiveOpen ? 'open' : ''}>
            <summary>已收款完成 <span>${done.length}</span></summary>
            ${done.map(itemHtml).join('')}
        </details>` : ''}
        <p class="ct-list-empty" role="status" hidden></p>`;

    const search = document.getElementById('contract-search');
    const archive = listEl.querySelector('.ct-archive');
    const empty = listEl.querySelector('.ct-list-empty');
    const buttons = [...listEl.querySelectorAll('[data-contract-name]')];
    search.oninput = () => {
        const query = search.value.trim().toLocaleLowerCase();
        let matches = 0;
        for (const button of buttons) {
            button.hidden = !button.dataset.contractName.toLocaleLowerCase().includes(query);
            if (!button.hidden) matches++;
        }
        if (archive) {
            archive.hidden = !archive.querySelector('[data-contract-name]:not([hidden])');
            archive.open = query ? !archive.hidden : localStorage.getItem('vB_ContractDoneCollapsed') === '0';
        }
        empty.hidden = matches !== 0;
        empty.textContent = query ? '沒有符合的合約' : '還沒有合約';
    };
    if (archive) archive.ontoggle = () => {
        if (!search.value.trim()) localStorage.setItem('vB_ContractDoneCollapsed', archive.open ? '0' : '1');
    };
    search.oninput();

    const picker = document.getElementById('contract-picker');
    picker.replaceChildren();
    for (const [label, groupNames] of [['進行中', active], ['已收款完成', done]]) {
        if (!groupNames.length) continue;
        const group = document.createElement('optgroup');
        group.label = label;
        group.append(...groupNames.map(n => new Option(n, n)));
        picker.append(group);
    }
    if (!names.length) picker.append(new Option('還沒有合約', ''));
    picker.disabled = !names.length;
    picker.value = currentContractSelected || '';
    picker.onchange = () => selectContract(picker.value);

    const detailEl = document.getElementById('contract-detail');
    if (!detailEl) return;
    if (currentContractSelected && contracts[currentContractSelected]) {
        renderContractDetail(currentContractSelected, studioContractRows.get(currentContractSelected));
    } else {
        detailEl.innerHTML = `<div class="ct-empty"><h2>還沒有合約</h2><p>在案件明細選擇案件的合約欄位，即可建立合約。</p><button type="button" class="ct-btn" onclick="switchSlide(0)">前往案件明細</button></div>`;
    }
}
window.renderContractPage = renderContractPage;

function selectContract(name) {
    if (currentContractSelected === name || !studioContractRows.has(name)) return;
    currentContractSelected = name;
    document.getElementById('contract-picker').value = name;
    for (const button of document.querySelectorAll('#contract-list [data-contract-name]')) {
        const selected = button.dataset.contractName === name;
        button.classList.toggle('is-active', selected);
        button.setAttribute('aria-pressed', String(selected));
    }
    const detail = document.getElementById('contract-detail');
    detail.scrollTop = 0;
    renderContractDetail(name, studioContractRows.get(name));
}
window.selectContract = selectContract;

async function toggleContractCompleted(name) {
    let contracts = getContracts();
    const info = contracts[name];
    if (!info) return;
    if (!info.completed) {
        const sum = summarizeContractRows(getContractRows(name));
        if (sum.unpaid > 0 && !(await uiConfirm(`這份合約還有 $${sum.unpaid.toLocaleString()} 沒收齊，確定要標記為「已收款完成」嗎？`, "標記已收款完成"))) return;
        info.completed = true;
        info.completedAt = contractToday();
        saveContracts(contracts);
        qtToast(`「${name}」已收款完成，移到下方已完成區`);
    } else {
        info.completed = false;
        delete info.completedAt;
        saveContracts(contracts);
        qtToast(`「${name}」已重新開啟`);
    }
    renderContractPage();
}
window.toggleContractCompleted = toggleContractCompleted;

function renderContractDetail(name, preparedRows) {
    const contracts = getContracts();
    const info = contracts[name] || {};
    const discount = info.discount ?? 100;
    const isDone = !!info.completed;
    const hasDiscount = discount < 100;
    const labelColor = contractColorFor(name, contracts).fg;
    const rows = preparedRows || getContractRows(name);
    const sum = summarizeContractRows(rows);
    const arg = contractJsArg(name);
    const $ = (n) => '$ ' + Math.round(n).toLocaleString();

    const keyOf = x => `${x.year}_${x.row}`;
    if (!window._ctSel || window._ctSel.name !== name) {
        window._ctSel = { name, keys: new Set(), manual: new Map() };
    }
    const selection = window._ctSel;
    const manual = new Map();
    selection.keys.clear();
    for (const row of rows) {
        const key = keyOf(row);
        const previous = selection.manual.get(key);
        if (previous && previous.signature === billingCaseSignature(row.d)) manual.set(key, previous);
        if (manual.get(key)?.checked ?? !row.billingReason) selection.keys.add(key);
    }
    selection.manual = manual;
    window._ctRowsCache = rows;

    const unitCount = rows.reduce((t, x) => t + (itemList(x.d).length || 1), 0);
    window._contractPreviewBase = { name, totalOriginal: sum.baseOrig, currentPercent: discount, count: rows.length, units: unitCount };
    const presetChips = [100, 95, 92, 90, 88, 85, 80].map(p =>
        `<button type="button" class="contract-preset-chip" aria-pressed="${p === discount}" data-percent="${p}" onclick="setContractDiscountPreset(${p})">${formatDiscountLabel(p)}</button>`
    ).join('');

    // 右邊的大價格面板：大字是總共要收的含稅；下面把「案子本身／追加費用／合計／折扣少收」分開列
    const hasAddon = rows.some(row => row.addonItems.length);
    const received = rows.reduce((total, row) => total + contractNum(row.d[8]) + contractNum(row.d[12]), 0);
    const totals = `
        <dl class="ct-totals" aria-label="合約金額">
            <div><dt>合約總額（含稅）</dt><dd>${$(sum.afterGross)}</dd><small>未稅 ${$(sum.after)}</small></div>
            <div><dt>已收款</dt><dd>${$(received)}</dd></div>
            <div><dt>待收款</dt><dd>${$(sum.unpaid)}</dd></div>
        </dl>`;
    let pricePanel = '';
    if (hasDiscount || hasAddon) {
        pricePanel += `
            <details class="ct-price-breakdown"><summary>折扣與追加明細</summary><table class="ct-compare">
                <thead><tr><th></th><th>未稅</th><th>含稅</th></tr></thead>
                <tbody>
                    ${hasDiscount ? `<tr class="is-before"><td>案子原價</td><td>${$(sum.baseOrig)}</td><td>${$(sum.baseOrigGross)}</td></tr>` : ''}
                    <tr><td>${hasDiscount ? `案子折後` : '案子本身'}</td><td>${$(sum.base)}</td><td>${$(sum.baseGross)}</td></tr>
                    ${hasAddon ? `<tr class="is-addon"><td>追加費用<small>維持原價</small></td><td>＋${$(sum.addon).slice(2)}</td><td>＋${$(sum.addonGross).slice(2)}</td></tr>` : ''}
                    <tr class="is-after"><td>合計</td><td>${$(sum.after)}</td><td>${$(sum.afterGross)}</td></tr>
                    ${hasDiscount ? `<tr class="is-diff"><td>折扣少收</td><td>－${$(sum.baseOrig - sum.base).slice(2)}</td><td>－${$(sum.baseOrigGross - sum.baseGross).slice(2)}</td></tr>` : ''}
                </tbody>
            </table></details>`;
    }
    const caseName = x => x.d[3] || x.d[1] || '未命名案件';
    const paymentCell = amount => amount > 0 ? `<small>待收</small><strong>${amount.toLocaleString()}</strong>` : '<span class="ct-paid">已收齊</span>';
    const moneyCells = x => `
        ${hasDiscount ? `<td class="num ct-column-detail">${x.baseOrig.toLocaleString()}</td><td class="num ct-column-detail">${x.base.toLocaleString()}</td>` : ''}
        ${hasAddon ? `<td class="num ct-column-detail">${x.addon ? '＋' + x.addon.toLocaleString() : '—'}</td>` : ''}
        <td class="num ct-column-net">${x.after.toLocaleString()}</td>
        <td class="num ct-column-gross">${x.afterGross.toLocaleString()}</td>
        <td class="num ct-row-payment">${paymentCell(x.unpaid)}</td>`;
    const body = rows.map(x => {
        const k = qtEsc(keyOf(x));
        const metadata = [x.d[1], x.d[2], x.year, x.hasInv ? '' : '免稅'].filter(Boolean).join(' · ');
        const addonLines = x.addonItems.map(a => `<div>${qtEsc(a.desc || '追加')} · $${a.pre.toLocaleString()}</div>`).join('');
        const unnamed = !String(x.d[3] || '').trim();
        return `<tr class="ct-row" data-key="${k}" onclick="ctToggleRow(event, this.dataset.key)">
            <td class="ct-check"><input type="checkbox" class="ct-cb" aria-label="選取 ${qtEsc(caseName(x))}" aria-describedby="ct-choice-${k}" ${unnamed ? 'disabled' : ''} onchange="ctToggleRow(null, this.closest('tr').dataset.key)"></td>
            <td class="ct-case"><strong>${qtEsc(caseName(x))}</strong><small>${qtEsc(metadata)}</small><span class="ct-choice-reason" id="ct-choice-${k}" hidden></span>${addonLines ? `<div class="ct-addon-lines">${addonLines}</div>` : ''}</td>
            ${moneyCells(x)}
        </tr>`;
    }).join('');
    const detail = document.getElementById('contract-detail');
    detail.innerHTML = `
        <section class="ct-workbench-head" aria-labelledby="ct-contract-title">
            <div class="ct-contract-heading">
                <div>
                    <h2 id="ct-contract-title">${qtEsc(name)}</h2>
                    <p>${rows.length} 件案件 · ${formatDiscountLabel(discount)}${isDone ? ` · 已收款完成${info.completedAt ? ' · ' + qtEsc(info.completedAt) : ''}` : ''}</p>
                </div>
                <details class="ct-management">
                    <summary class="ct-btn">管理合約</summary>
                    <div class="ct-management-actions">
                        <button type="button" onclick="toggleContractCompleted('${arg}')">${isDone ? '重新開啟' : '標記已收款完成'}</button>
                        <button type="button" onclick="renameContract('${arg}')">更改名稱</button>
                        ${isDone ? '' : `<details class="ct-label-settings"><summary>案件標籤顏色</summary><div class="ct-label-colors">
                            ${CONTRACT_PALETTE_CHOICES.map((color, index) => `<button type="button" aria-label="標籤顏色 ${index + 1}" aria-pressed="${labelColor === color}" onclick="changeContractColor('${arg}', '${color}')" style="--label-color:${color}"></button>`).join('')}
                        </div></details>`}
                        <button type="button" class="ct-delete" onclick="deleteContractFromPage('${arg}')">刪除合約</button>
                    </div>
                </details>
            </div>
            ${totals}
            ${!isDone || pricePanel ? `<div class="ct-options">
                ${isDone ? '' : `<details class="ct-settings">
                    <summary>折扣設定</summary>
                    <div class="ct-discount-controls">
                        <label for="contract-discount-input">折數</label>
                        <div class="contract-discount-field">
                            <input type="text" inputmode="decimal" id="contract-discount-input" value="${percentToDiscountInput(discount)}" placeholder="原價" autocomplete="off" aria-describedby="ct-discount-help"
                                oninput="updateContractDiscountPreview()" onkeydown="if(event.key==='Enter') applyContractDiscount('${arg}')">
                            <span>折</span>
                        </div>
                        <button type="button" class="ct-btn" id="contract-discount-apply" onclick="applyContractDiscount('${arg}')">套用折扣</button>
                    </div>
                    <div class="ct-discount-presets">${presetChips}</div>
                    <p id="ct-discount-help">例如 9 或 90 代表九折。輸入 0 或留白可恢復原價。</p>
                    <div id="contract-discount-preview" class="contract-discount-preview" role="status"></div>
                </details>`}
                ${pricePanel}
            </div>` : ''}
        </section>
        <section class="ct-cases-panel" aria-labelledby="ct-cases-title">
            <div class="ct-cases-heading">
                <h3 id="ct-cases-title">合約案件</h3>
                ${rows.length && (hasDiscount || hasAddon) ? `<button type="button" class="ct-btn ct-columns" aria-controls="ct-case-table" aria-pressed="false">顯示金額明細</button>` : ''}
            </div>
            ${rows.length ? `<div class="ct-bill-bar">
                <div class="ct-bill-info" id="ct-bill-info" role="status"></div>
                <button type="button" class="ct-btn ct-primary" id="ct-bill-btn" onclick="ctSendToBilling()">帶入請款 <span aria-hidden="true">→</span></button>
            </div>
            <div class="ct-table-wrap">
                <table class="ct-table" id="ct-case-table" aria-labelledby="ct-cases-title">
                    <thead><tr>
                        <th scope="col" class="ct-check"><input type="checkbox" id="ct-sel-all" onchange="ctToggleAll(this.checked)" aria-label="選取全部案件"></th>
                        <th scope="col">案件</th>
                        ${hasDiscount ? '<th scope="col" class="num ct-column-detail">案子原價</th><th scope="col" class="num ct-column-detail">案子折後</th>' : ''}
                        ${hasAddon ? '<th scope="col" class="num ct-column-detail">追加費用</th>' : ''}
                        <th scope="col" class="num ct-column-net">未稅</th><th scope="col" class="num ct-column-gross">含稅</th>
                        <th scope="col" class="num ct-row-payment">收款</th>
                    </tr></thead>
                    <tbody>${body}</tbody>
                    <tfoot><tr><th scope="row" colspan="2">合計</th>${moneyCells(sum)}</tr></tfoot>
                </table>
            </div>` : `<div class="ct-empty"><p>目前沒有案件。到案件明細即可將案件加入這份合約。</p><button type="button" class="ct-btn" onclick="switchSlide(0)">前往案件明細</button></div>`}
        </section>`;
    const columns = detail.querySelector('.ct-columns');
    if (columns) columns.onclick = () => {
        const expanded = detail.querySelector('.ct-table-wrap').classList.toggle('is-expanded');
        columns.setAttribute('aria-pressed', String(expanded));
        columns.textContent = expanded ? '收合金額明細' : '顯示金額明細';
    };
    ctUpdateSelUI();
    updateContractDiscountPreview();
}
window.renderContractDetail = renderContractDetail;

// 只更新勾選相關的畫面，不整頁重畫（才不會把正在打的折扣數字洗掉）
function ctUpdateSelUI() {
    const sel = window._ctSel;
    const rows = window._ctRowsCache || [];
    if (!sel) return;
    let n = 0, net = 0, gross = 0, addon = 0;
    const byKey = new Map();
    let selectable = 0;
    for (const x of rows) {
        const key = `${x.year}_${x.row}`;
        byKey.set(key, x);
        if (String(x.d[3] || '').trim()) selectable++;
        if (sel.keys.has(key)) { n++; net += x.after; gross += x.afterGross; addon += x.addon; }
    }
    for (const row of document.querySelectorAll('#contract-detail tr.ct-row')) {
        const on = sel.keys.has(row.dataset.key);
        row.classList.toggle('is-on', on);
        row.querySelector('.ct-cb').checked = on;
        const status = row.querySelector('.ct-choice-reason');
        status.textContent = byKey.get(row.dataset.key).billingReason || (on ? '' : '手動取消');
        status.hidden = !status.textContent;
    }
    const all = document.getElementById('ct-sel-all');
    if (all) {
        all.checked = selectable > 0 && n === selectable;
        all.indeterminate = n > 0 && n < selectable;
        all.disabled = selectable === 0;
    }
    const info = document.getElementById('ct-bill-info');
    if (info) info.innerHTML = n
        ? `<strong>已選 ${n} 件</strong><span class="ct-bill-gross">含稅 <b>$ ${Math.round(gross).toLocaleString()}</b></span><small>未稅 $ ${Math.round(net).toLocaleString()}${addon ? ` · 含追加 $ ${Math.round(addon).toLocaleString()}` : ''}</small>`
        : '<span>尚未勾選案件，可手動選取要請款的案件</span>';
    const btn = document.getElementById('ct-bill-btn');
    if (btn) btn.disabled = selectable === 0;
}

function ctSetCaseSelected(row, checked) {
    if (!String(row.d[3] || '').trim()) return;
    const key = `${row.year}_${row.row}`;
    const selection = window._ctSel;
    if (checked) selection.keys.add(key);
    else selection.keys.delete(key);
    if (checked === !row.billingReason) selection.manual.delete(key);
    else selection.manual.set(key, { checked, signature: billingCaseSignature(row.d) });
}

function ctToggleRow(e, key) {
    if (e && e.target.closest('input, button, a')) return;
    const row = (window._ctRowsCache || []).find(entry => `${entry.year}_${entry.row}` === key);
    if (!row) return;
    ctSetCaseSelected(row, !window._ctSel.keys.has(key));
    ctUpdateSelUI();
}
function ctToggleAll(on) {
    for (const row of window._ctRowsCache || []) ctSetCaseSelected(row, on);
    ctUpdateSelUI();
}
async function ctSendToBilling() {
    const sel = window._ctSel;
    if (!sel) return;
    const rows = (window._ctRowsCache || []).filter(x => String(x.d[3] || '').trim());
    if (!rows.length) return;
    const opened = await openContractBilling(sel.name, rows.map(({ year, row, d }) => ({ year, row, record: d })), { manual: sel.manual });
    if (opened && window._ctSel === sel) window._ctSel = null;
}
Object.assign(window, { ctUpdateSelUI, ctToggleRow, ctToggleAll, ctSendToBilling });

function setContractDiscountPreset(percent) {
    const input = document.getElementById('contract-discount-input');
    if (!input) return;
    input.value = percentToDiscountInput(percent);
    updateContractDiscountPreview();
    input.focus();
}
window.setContractDiscountPreset = setContractDiscountPreset;

// 輸入的同時就算給你看：會變成幾折、原價合計多少、打完剩多少、少收多少
function updateContractDiscountPreview() {
    const input = document.getElementById('contract-discount-input');
    const box = document.getElementById('contract-discount-preview');
    const applyBtn = document.getElementById('contract-discount-apply');
    const base = window._contractPreviewBase;
    if (!input || !box || !base) return;
    const percent = discountInputToPercent(input.value);

    document.querySelectorAll('#contract-detail .contract-preset-chip').forEach(chip => {
        const selected = Number(chip.dataset.percent) === percent;
        chip.classList.toggle('selected', selected);
        chip.setAttribute('aria-pressed', String(selected));
    });

    if (percent === null) {
        input.classList.add('invalid');
        input.setAttribute('aria-invalid', 'true');
        box.innerHTML = '<span class="ct-invalid">請輸入有效折數，例如 9、92 或 9.5。</span>';
        if (applyBtn) applyBtn.disabled = true;
        return;
    }
    input.classList.remove('invalid');
    input.removeAttribute('aria-invalid');
    if (applyBtn) applyBtn.disabled = false;

    if (base.count === 0) {
        box.innerHTML = `會設成 <b>${formatDiscountLabel(percent)}</b>，之後加進這份合約的案子都會照這個折扣算`;
        return;
    }
    if (percent === base.currentPercent) {
        box.textContent = `目前折扣為${formatDiscountLabel(percent)}`;
        return;
    }
    const after = Math.round(base.totalOriginal * percent / 100);
    const off = base.totalOriginal - after;
    const each = base.units ? Math.floor(off / base.units) : 0;
    box.innerHTML = `套用後：未稅 <b>$${after.toLocaleString()}</b>（原價 $${base.totalOriginal.toLocaleString()}），總共折 <b>$${off.toLocaleString()}</b>，平均分攤到 ${base.units} 支影片，每支折約 <b>$${each.toLocaleString()}</b>（追加費用不打折）`;
}
window.updateContractDiscountPreview = updateContractDiscountPreview;

async function renameContract(oldName) {
    const newName = await uiPrompt("輸入新的合約名稱：", oldName);
    if (!newName || !newName.trim() || newName.trim() === oldName) return;
    const trimmed = newName.trim();

    let contracts = getContracts();
    if (contracts[trimmed]) { await uiAlert("已經有一個同名的合約了，請換一個名稱。"); return; }
    if (!contracts[oldName]) return;

    contracts[trimmed] = contracts[oldName];
    delete contracts[oldName];
    saveContracts(contracts);

    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    yList.forEach(year => {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let r = 0; r < rc; r++) {
            const raw = localStorage.getItem(`d_${year}_${r}`);
            if (!raw) continue;
            let d; try { d = JSON.parse(raw); } catch (e) { continue; }
            if (d[25] !== oldName) continue;
            d[25] = trimmed;
            localStorage.setItem(`d_${year}_${r}`, JSON.stringify(d));
        }
    });

    currentContractSelected = trimmed;
    clearRowCache();
    initTable();
    renderContractPage();
    await uiAlert(`合約已改名為「${trimmed}」`);
}
window.renameContract = renameContract;

function changeContractColor(name, color) {
    let contracts = getContracts();
    if (!contracts[name]) return;
    contracts[name].color = color;
    saveContracts(contracts);
    renderContractPage();
    initTable();
}
window.changeContractColor = changeContractColor;

async function applyContractDiscount(name) {
    const input = document.getElementById('contract-discount-input');
    const discount = discountInputToPercent(input.value);
    if (discount === null) { await uiAlert("看不懂這個折數。\n\n打 9 或 90 = 九折\n打 92 或 9.2 = 92 折\n空白或 0 = 原價"); input.focus(); return; }
    const displayText = discount >= 100 ? '原價(不打折)' : `打 ${formatDiscountLabel(discount)}`;
    if (!(await uiConfirm(`確定要把「${name}」底下所有案子的折扣改成 ${displayText} 嗎？\n\n折扣金額會平均分攤到每一支影片（有細項的案子每一項算一支）。\n會直接改動未稅額、稅金、含稅總額、分潤金額。`, "套用折扣確認"))) return;

    const test = recomputeContract(name, { percent: discount, dryRun: true });
    if (!test.ok) { await uiAlert(`平均分攤後每支要折約 $${test.share.toLocaleString()}，但這些影片本身比這個金額還便宜，沒辦法套用：\n\n${test.tooSmall.join('\n')}`); return; }

    let contracts = getContracts();
    contracts[name] = { ...(contracts[name] || {}), discount };
    saveContracts(contracts);
    const res = recomputeContract(name);

    initTable();
    renderContractPage();
    await uiAlert(discount >= 100 ? `✅ 已改回原價，共 ${res.units} 支影片` : `✅ 已套用 ${formatDiscountLabel(discount)}：總共折 $${res.off.toLocaleString()}，平均分攤到 ${res.units} 支影片，每支折約 $${res.share.toLocaleString()}`);
}
window.applyContractDiscount = applyContractDiscount;

async function deleteContractFromPage(name) {
    if (!(await uiConfirm(`確定要刪除合約「${name}」嗎？已經套用這個合約折扣的案子，金額不會被還原，只是不再屬於任何合約。`, "刪除合約確認"))) return;
    let contracts = getContracts();
    delete contracts[name];
    saveContracts(contracts);

    const yList = JSON.parse(localStorage.getItem('vB_List')) || [curY];
    yList.forEach(year => {
        const rc = parseInt(localStorage.getItem(`rowCount_${year}`)) || 65;
        for (let r = 0; r < rc; r++) {
            const raw = localStorage.getItem(`d_${year}_${r}`);
            if (!raw) continue;
            let d; try { d = JSON.parse(raw); } catch (e) { continue; }
            if (d[25] !== name) continue;
            d[25] = ''; d[26] = '';
            localStorage.setItem(`d_${year}_${r}`, JSON.stringify(d));
        }
    });

    currentContractSelected = null;
    clearRowCache();
    initTable();
    renderContractPage();
}
window.deleteContractFromPage = deleteContractFromPage;

// V3.60 電腦備份：下載和還原整合在同一個視窗。只處理營收表自己的資料（不會把同網址其他系統的登入資訊一起打包）
const REVENUE_KEY_PREFIXES = ['d_', 'vB_', 'rowCount_', 'inv_', 'invCount_'];
function isRevenueKey(k) { return REVENUE_KEY_PREFIXES.some(p => String(k).startsWith(p)); }
function collectRevenueData() {
    const out = {};
    for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (isRevenueKey(k)) out[k] = localStorage.getItem(k);
    }
    return out;
}
function lbStamp() {
    const t = new Date();
    const p = n => String(n).padStart(2, '0');
    return `${t.getFullYear()}${p(t.getMonth() + 1)}${p(t.getDate())}_${p(t.getHours())}${p(t.getMinutes())}`;
}
function downloadRevenueFile(data, filename) {
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
function summarizeRevenueData(obj) {
    const years = {};
    let cases = 0, invoices = 0;
    Object.keys(obj).forEach(k => {
        let m = k.match(/^d_(\d{4})_\d+$/);
        if (m) {
            let d = {};
            try { d = JSON.parse(obj[k]) || {}; } catch (e) {}
            if (d[1] || d[2] || d[3]) { cases++; years[m[1]] = (years[m[1]] || 0) + 1; }
            return;
        }
        m = k.match(/^inv_(\d{4})_\d+$/);
        if (m) {
            let d = {};
            try { d = JSON.parse(obj[k]) || {}; } catch (e) {}
            if (d[1] || d[2] || d[5]) invoices++;
        }
    });
    const count = key => { try { const v = JSON.parse(obj[key] || 'null'); return v ? (Array.isArray(v) ? v.length : Object.keys(v).length) : 0; } catch (e) { return 0; } };
    return { years, cases, invoices, quotes: count('vB_SavedQuotes'), contracts: count('vB_Contracts') };
}
function summaryHtml(sum) {
    if (sum.cases === 0 && sum.invoices === 0) return '<span class="lb-empty">沒有資料</span>';
    const yrs = Object.keys(sum.years).sort().map(y => `${y} 年 ${sum.years[y]} 筆`).join('、') || '—';
    return `<b>${sum.cases}</b> 筆案件<small>${yrs}</small><b>${sum.invoices}</b> 筆發票<small>報價單存檔 ${sum.quotes} 份・合約 ${sum.contracts} 份</small>`;
}

function exportData() {
    const data = collectRevenueData();
    const sum = summarizeRevenueData(data);
    if (sum.cases === 0 && sum.invoices === 0) { uiAlert("這台電腦上沒有營收表資料可以備份。"); return; }
    downloadRevenueFile(data, `營收表備份_${lbStamp()}.json`);
    qtToast(`已下載備份檔（${sum.cases} 筆案件、${sum.invoices} 筆發票）`);
}

function openLocalBackupModal() {
    resetLocalBackupModal();
    const sum = summarizeRevenueData(collectRevenueData());
    document.getElementById('lb-current-summary').textContent = `目前這台電腦有 ${sum.cases} 筆案件、${sum.invoices} 筆發票`;
    document.getElementById('local-backup-modal').classList.add('active');
}
function closeLocalBackupModal() {
    document.getElementById('local-backup-modal').classList.remove('active');
    resetLocalBackupModal();
}
function resetLocalBackupModal() {
    window._lbPending = null;
    document.getElementById('lb-step-main').style.display = 'block';
    document.getElementById('lb-step-confirm').style.display = 'none';
    document.getElementById('lb-close').style.display = 'block';
    document.getElementById('lb-file').value = '';
}

function handleLocalBackupFile(input) {
    const file = input.files && input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
        let raw;
        try { raw = JSON.parse(reader.result); } catch (e) { await uiAlert("這個檔案打不開，可能不是營收表的備份檔。"); resetLocalBackupModal(); return; }
        if (!raw || typeof raw !== 'object' || Array.isArray(raw)) { await uiAlert("這個檔案的格式不對，不是營收表的備份檔。"); resetLocalBackupModal(); return; }
        const data = {};
        Object.keys(raw).forEach(k => {
            if (!isRevenueKey(k)) return;
            const v = raw[k];
            if (v === null || v === undefined || v === 'undefined' || v === 'null') return;
            data[k] = typeof v === 'string' ? v : JSON.stringify(v);
        });
        const fileSum = summarizeRevenueData(data);
        if (fileSum.cases === 0 && fileSum.invoices === 0) { await uiAlert("這個檔案裡沒有營收表的案件或發票資料，已取消。"); resetLocalBackupModal(); return; }
        const nowSum = summarizeRevenueData(collectRevenueData());
        window._lbPending = { data, fileSum, nowSum, name: file.name };

        document.getElementById('lb-file-summary').innerHTML = summaryHtml(fileSum);
        document.getElementById('lb-now-summary').innerHTML = summaryHtml(nowSum);
        const warn = [];
        if (nowSum.cases > fileSum.cases) warn.push(`備份檔的案件比目前少 ${nowSum.cases - fileSum.cases} 筆，還原後這些會不見。`);
        if (nowSum.invoices > fileSum.invoices) warn.push(`備份檔的發票比目前少 ${nowSum.invoices - fileSum.invoices} 筆。`);
        if (nowSum.cases > 0) warn.push('還原前會先自動下載一份「目前資料」的備份檔，萬一選錯檔案還救得回來。');
        document.getElementById('lb-warn').innerHTML = warn.map(w => `<div>${qtEsc(w)}</div>`).join('');
        document.getElementById('lb-step-main').style.display = 'none';
        document.getElementById('lb-step-confirm').style.display = 'block';
        document.getElementById('lb-close').style.display = 'none';
    };
    reader.readAsText(file, 'utf-8');
}

async function confirmLocalRestore() {
    const pending = window._lbPending;
    if (!pending) return;
    if (pending.nowSum.cases > 0 || pending.nowSum.invoices > 0) {
        downloadRevenueFile(collectRevenueData(), `營收表_還原前自動備份_${lbStamp()}.json`);
    }
    const toRemove = [];
    for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (isRevenueKey(k)) toRemove.push(k); }
    try {
        toRemove.forEach(k => localStorage.removeItem(k));
        Object.keys(pending.data).forEach(k => localStorage.setItem(k, pending.data[k]));
    } catch (e) {
        console.error(e);
        await uiAlert("還原到一半失敗了（可能是瀏覽器空間不夠）。剛剛自動下載的「還原前自動備份」檔可以用來救回原本的資料。");
        return;
    }
    closeLocalBackupModal();
    await uiAlert(`✅ 已還原 ${pending.fileSum.cases} 筆案件、${pending.fileSum.invoices} 筆發票。\n\n畫面會重新整理。確認資料沒問題後，記得按「搬家至 Firebase」讓雲端也更新。`);
    location.reload();
}
Object.assign(window, { exportData, openLocalBackupModal, closeLocalBackupModal, resetLocalBackupModal, handleLocalBackupFile, confirmLocalRestore });

document.addEventListener('keydown', function(e) {
    if (!e.target.matches('input[type="text"], select, input[type="checkbox"]')) return;
    let id = e.target.id;
    let isInv = id.startsWith('inv_r');
    let prefix = isInv ? 'inv_r' : 'r';
    
    if (!id.startsWith(prefix) || !id.includes('c')) return;
    let parts = id.replace(prefix, '').split('c'), r = parseInt(parts[0]), c = parseInt(parts[1]), nextId = null;
    if (e.shiftKey) return; 
    
    let selStart = 0;
    let valLen = 0;
    try { 
        if(e.target.tagName !== 'SELECT' && e.target.type !== 'checkbox') {
            selStart = e.target.selectionStart || 0; 
            valLen = (e.target.value || "").length;
        }
    } catch(err) {}

    if (!isInv && (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'Enter')) {
        let tr = document.getElementById(`r${r}`);
        const step = e.key === 'ArrowUp' ? 'previousElementSibling' : 'nextElementSibling';
        let next = tr ? tr[step] : null;
        while (next && next.style.display === 'none') next = next[step];
        if (next) nextId = `${next.id}c${c}`;
    }
    else if (e.key === 'ArrowUp') nextId = `${prefix}${r-1}c${c}`;
    else if (e.key === 'ArrowDown' || e.key === 'Enter') { nextId = `${prefix}${r+1}c${c}`; }
    else if (e.key === 'ArrowLeft' && (e.target.tagName==='SELECT' || e.target.type==='checkbox' || selStart === 0)) nextId = `${prefix}${r}c${c-1}`;
    else if (e.key === 'ArrowRight' && (e.target.tagName==='SELECT' || e.target.type==='checkbox' || selStart === valLen)) nextId = `${prefix}${r}c${c+1}`;
    
    if (nextId) { 
        let el = document.getElementById(nextId);
        if (!isInv) el?.closest('tr')?.classList.add('case-pinned');
        if (!isInv && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
            const direction = e.key === 'ArrowLeft' ? -1 : 1;
            let column = c + direction;
            while (column >= 0 && column <= 21 && (!el || el.type === 'hidden' || !el.getClientRects().length)) {
                column += direction;
                el = document.getElementById(`r${r}c${column}`);
            }
        }
        if (el && el.type !== 'hidden' && el.getClientRects().length) {
            e.preventDefault(); 
            el.focus(); 
            if(el.tagName==='INPUT' && el.type !== 'checkbox') {
                try { el.select(); } catch(err) {}
            }
        } 
    }
});

window.exportData = exportData;
window.switchSlide = switchSlide;
window.manageVip = manageVip;
window.runSettleSearch = runSettleSearch;
window.deleteProjectRow = deleteProjectRow;

// Restore years found in stored cases or invoices even if an older backup omitted the year list.
const yearsInStorage = [];
for (let index = 0; index < localStorage.length; index++) {
    const year = /^(?:d|rowCount|inv|invCount)_([12]\d{3})(?:_|$)/.exec(localStorage.key(index))?.[1];
    if (year) yearsInStorage.push(year);
}
for (const year of new Set([...yearsInStorage, curY])) rememberStudioYear(year);
if (isStudioYear(urlYear)) localStorage.setItem('vB_Y', curY);
migrateRitaToYiminjia();
migrateContractOriginals();
applyTheme(curY);
document.getElementById('appSidebar').classList.toggle('collapsed', localStorage.getItem('vB_SidebarCollapsed') === '1');
renderYearList();


const CLIENT_CODE_KEY = 'vB_ClientCodes';
const CLIENT_CODE_DEFAULTS = {
    A: '小花宇宙', B: '醫敏家', C: '欣榮鑫', D: '海沃', E: '博通科技',
    F: '易裝修', G: '永騰', H: '保羅醫師', I: '有朗蘊', J: '徐仙梅',
    K: '游秉諭', L: '瑞迪健康', M: '中信', N: '日幸', O: '草菴行銷'
};

function readClientCodeEdits() {
    try { return JSON.parse(localStorage.getItem(CLIENT_CODE_KEY)) || {}; }
    catch { return {}; }
}

function lookupClientCode(code, edits, history, inCustomerField = false) {
    if (Object.hasOwn(edits, code)) return edits[code] || '';
    if (code === 'O') return CLIENT_CODE_DEFAULTS.O;
    if (inCustomerField && (code === 'A' || code === 'a')) return '小花';
    if (code === 'Z' || code === 'z') return '';
    return window.pmCodeMap?.[code] || history[code] || CLIENT_CODE_DEFAULTS[code] || '';
}

function clientCodeHistory() {
    const history = Object.create(null);
    const count = Number(localStorage.getItem(`rowCount_${curY}`)) || 65;
    for (let index = count - 1; index >= 0; index--) {
        const record = getRowData(index);
        const code = String(record[1] || '').trim().charAt(0);
        const client = String(record[2] || '').trim();
        if (client && /^[A-Za-z]$/.test(code) && !Object.hasOwn(history, code)) history[code] = client;
    }
    return history;
}

function resolveClientCode(code, inCustomerField = false) {
    const edits = readClientCodeEdits();
    if (Object.hasOwn(edits, code) || code === 'O' || window.pmCodeMap?.[code] ||
        code === 'Z' || code === 'z' || (inCustomerField && /^[Aa]$/.test(code))) {
        return lookupClientCode(code, edits, {}, inCustomerField);
    }
    return lookupClientCode(code, edits, clientCodeHistory(), inCustomerField);
}

function renderClientCodes() {
    const panel = document.querySelector('[data-studio-panel="customers"]:not([hidden])');
    if (!panel) return;
    renderVideoPriceSettings(panel);
    const edits = readClientCodeEdits();
    const history = clientCodeHistory();
    const dialog = panel.querySelector('dialog');
    const form = dialog.querySelector('form');
    const codeInput = form.elements.namedItem('code');
    const nameInput = form.elements.namedItem('client');
    const error = form.querySelector('[role="alert"]');
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (const [kind, codes] of [['upper', alphabet], ['lower', alphabet.toLowerCase()]]) {
        const body = panel.querySelector(`[data-code-list="${kind}"]`);
        body.replaceChildren(...[...codes].map(code => {
            const row = document.createElement('tr');
            const idClient = lookupClientCode(code, edits, history);
            const directClient = lookupClientCode(code, edits, history, true);
            for (const value of [code, idClient || '未設定', directClient || '未設定']) {
                row.insertCell().textContent = value;
            }
            const button = document.createElement('button');
            button.type = 'button';
            button.textContent = '編輯';
            button.setAttribute('aria-label', '編輯代碼 ' + code);
            button.className = 'month-btn';
            button.onclick = () => {
                form.dataset.original = code;
                codeInput.value = code;
                nameInput.value = idClient || directClient;
                error.textContent = '';
                dialog.showModal();
                nameInput.focus();
            };
            row.insertCell().append(button);
            return row;
        }));
    }
    form.querySelector('[data-cancel]').onclick = () => dialog.close();
    form.onsubmit = event => {
        event.preventDefault();
        const code = codeInput.value.trim();
        const original = form.dataset.original;
        const name = nameInput.value.trim();
        if (!/^[A-Za-z]$/.test(code) || !name) {
            error.textContent = '請輸入一個英文字母和客戶名稱。';
            return;
        }
        const latest = readClientCodeEdits();
        if (code !== original && (lookupClientCode(code, latest, history) || lookupClientCode(code, latest, history, true))) {
            error.textContent = '這個代碼已對應其他設定，請選用未設定的代碼。';
            return;
        }
        if (code !== original) latest[original] = null;
        latest[code] = name;
        try { localStorage.setItem(CLIENT_CODE_KEY, JSON.stringify(latest)); }
        catch { error.textContent = '無法儲存，請確認瀏覽器儲存空間後再試。'; return; }
        dialog.close();
        renderClientCodes();
        panel.querySelector(`button[aria-label="編輯代碼 ${code}"]`)?.focus();
        qtToast('已儲存客戶代碼');
    };
}

const VIDEO_PRICE_KEY = 'vB_VideoDurationPrices';
const VIDEO_PRICE_CLIENTS = ['草菴行銷', '日幸'];
const VIDEO_PRICE_LIMITS = [30, 60, 90, 120];

function getVideoPrices() {
    try { return JSON.parse(localStorage.getItem(VIDEO_PRICE_KEY)) || {}; }
    catch { return {}; }
}

function parseVideoSeconds(value) {
    value = value.trim();
    const clock = /^(\d+):([0-5]\d)$/.exec(value);
    const seconds = clock ? Number(clock[1]) * 60 + Number(clock[2]) : /^\d+$/.test(value) ? Number(value) : 0;
    return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : null;
}

function videoPriceFor(client, seconds) {
    if (!seconds) return null;
    const index = VIDEO_PRICE_LIMITS.findIndex(limit => seconds <= limit);
    const value = getVideoPrices()[client]?.[index];
    return Number.isFinite(value) && value >= 0 ? value : null;
}

function hasVideoPricing(client) {
    return VIDEO_PRICE_CLIENTS.includes(client) && getVideoPrices()[client]?.some(Number.isFinite);
}

function renderVideoPriceSettings(panel) {
    if (panel.querySelector('[data-video-settings]')) return;
    const section = document.createElement('section');
    section.dataset.videoSettings = '';
    section.className = 'overview-card video-rate-card';
    section.innerHTML = `<style>
        .video-rate-card { padding: 16px; margin-bottom: 14px; }
        .video-rate-card .overview-card-heading h2 { margin: 0; font-size: 17px; }
        .video-rate-card .video-rate-note { margin: 5px 0 14px; color: var(--studio-muted); font-size: 12px; }
        .video-rate-groups { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; }
        .video-rate-group { min-width: 0; border: 1px solid var(--studio-line); border-radius: var(--studio-control); padding: 12px; background: var(--studio-surface); }
        .video-rate-group h3 { margin: 0; font-size: 14px; }
        .video-rate-fields { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 8px; margin: 10px 0; }
        .video-rate-fields label { display: grid; gap: 4px; min-width: 0; color: var(--studio-muted); font-size: 12px; }
        .video-rate-fields input { box-sizing: border-box; width: 100%; min-width: 0; height: 36px; padding: 5px 8px; text-align: right; color: var(--studio-text); background: var(--studio-hover); border: 1px solid var(--studio-line); border-radius: 8px; font: inherit; font-variant-numeric: tabular-nums; }
        .video-rate-actions { display: flex; align-items: center; justify-content: flex-end; gap: 8px; }
        .video-rate-actions .ct-btn.ct-primary { background: var(--studio-blue-deep); border-color: transparent; color: #fff; }
        .video-rate-actions [role="status"] { color: var(--studio-muted); font-size: 12px; }
        @media(max-width: 720px) { .video-rate-groups { grid-template-columns: minmax(0,1fr); } }
    </style><div class="overview-card-heading"><h2>影片秒數報價</h2></div><p class="video-rate-note">未稅金額（NT$） · 空白區間採手動報價</p><div class="video-rate-groups"></div>`;
    const prices = getVideoPrices();
    for (const client of VIDEO_PRICE_CLIENTS) {
        const form = document.createElement('form');
        form.className = 'video-rate-group';
        form.innerHTML = `<h3>${client}</h3><div class="video-rate-fields">${VIDEO_PRICE_LIMITS.map((limit,index)=>`<label>${index ? (VIDEO_PRICE_LIMITS[index-1]+1)+'–'+limit+' 秒' : '30 秒以內'}<input aria-label="${client} ${limit} 秒價格" type="number" min="0" step="1" placeholder="—"></label>`).join('')}</div><div class="video-rate-actions"><span role="status"></span><button class="ct-btn ct-primary" aria-label="儲存 ${client} 價目" type="submit">儲存價目</button></div>`;
        const fields = [...form.querySelectorAll('input')];
        fields.forEach((input,index) => { input.value = prices[client]?.[index] ?? ''; });
        form.onsubmit = event => {
            event.preventDefault();
            const latest = getVideoPrices();
            latest[client] = fields.map(input => input.value === '' ? null : input.valueAsNumber);
            const status = form.querySelector('[role="status"]');
            try {
                localStorage.setItem(VIDEO_PRICE_KEY, JSON.stringify(latest));
                const table = document.getElementById('tb');
                if (table) table.dataset.needsRefresh = '';
                status.textContent = '已儲存';
            } catch { status.textContent = '無法儲存，請稍後再試。'; }
        };
        section.querySelector('.video-rate-groups').append(form);
    }
    panel.prepend(section);
}

function syncVideoPriceButton(row, client) {
    const button = row?.querySelector('.case-row-open');
    if (!button) return;
    const enabled = Boolean(hasVideoPricing(client));
    button.textContent = enabled ? '秒數' : '›';
    button.title = enabled ? '開啟影片秒數報價' : '開啟案件明細';
    button.style.fontSize = enabled ? '10px' : '';
}
