(function () {
    'use strict';

    const CFG = window.DARO_CONFIG || { basePath: '', appName: '' };
    CFG.map = null;
    const API = (path, options = {}) => {
        if (typeof window.DaroAPI === 'function') {
            return window.DaroAPI(path, options);
        }
        return Promise.reject(new Error('موتور دمو بارگذاری نشد'));
    };

    const state = {
        view: 'user',
        pharmacies: [],
        categories: [],
        selectedId: null,
        filter: 'all',
        query: '',
        radius: 15,
        userLocation: null,
        map: null,
        markers: [],
        markerById: {},
        userMarker: null,
        radiusCircle: null,
        radiusDebounce: null,
        isAdmin: false,
        editingId: null,
        searchTimer: null,
    };

    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    function toast(msg, isError) {
        const el = $('#toast');
        if (!el) return;
        el.textContent = msg;
        el.style.background = isError ? '#ba1a1a' : '#0b1c30';
        el.classList.add('show');
        clearTimeout(toast._t);
        toast._t = setTimeout(() => el.classList.remove('show'), 3500);
    }

    function persianNum(n) {
        return String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
    }

    // --- View switching ---
    function switchView(view) {
        state.view = view;
        $('#view-user')?.classList.toggle('hidden', view !== 'user');
        $('#view-meds')?.classList.toggle('hidden', view !== 'meds');
        $('#view-admin')?.classList.toggle('hidden', view !== 'admin');
        $$('.view-tabs .tab').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.view === view);
        });
        if (view === 'user' && state.map) {
            setTimeout(() => safeMap(() => {
                state.map.invalidateSize();
                renderMapMarkers(true);
            }), 120);
        }
        if (view === 'meds') renderMeds();
        if (view === 'admin' && state.isAdmin) {
            loadAdminData();
        }
    }

    $$('.view-tabs .tab').forEach((btn) => {
        btn.addEventListener('click', () => switchView(btn.dataset.view));
    });

    async function loadAppConfig() {
        const res = await API('/config');
        CFG.map = res.data?.map || {};
        if (res.data?.app_name) CFG.appName = res.data.app_name;
    }

    function setupLeafletAssets() {
        if (typeof L === 'undefined' || !L.Icon?.Default) return;
        const base = 'assets/vendor/neshan/images';
        L.Icon.Default.mergeOptions({
            iconUrl: base + '/marker-icon.webp',
            iconRetinaUrl: base + '/marker-icon-2x.webp',
            shadowUrl: base + '/marker-shadow.webp',
        });
    }

    // --- نقشه نشان ---
    function tileToLat(y, z) {
        const n = Math.PI - (2 * Math.PI * y) / Math.pow(2, z);
        return (180 / Math.PI) * Math.atan(Math.sinh(n));
    }

    function tileToLng(x, z) {
        return (x / Math.pow(2, z)) * 360 - 180;
    }

    const NeshanTileLayer = L.TileLayer.extend({
        initialize(key, maptype, options) {
            this._neshanKey = key;
            this._maptype = maptype || 'neshan';
            L.TileLayer.prototype.initialize.call(this, '', L.extend({ maxZoom: 19, minZoom: 5 }, options));
        },
        getTileUrl(coords) {
            const lat = tileToLat(coords.y, coords.z).toFixed(6);
            const lng = tileToLng(coords.x, coords.z).toFixed(6);
            return `https://api.neshan.org/v2/static?key=${encodeURIComponent(this._neshanKey)}&type=${this._maptype}&zoom=${coords.z}&center=${lat},${lng}&width=256&height=256`;
        },
    });

    function mapReady() {
        if (!state.map || !state.map._mapPane) return false;
        const s = state.map.getSize();
        return s && s.x > 0 && s.y > 0;
    }

    function safeMap(fn) {
        try {
            if (!mapReady()) return;
            fn();
        } catch (_) { /* نقشه هنوز آماده نیست */ }
    }

    function initNeshanTileMap(center) {
        const el = document.getElementById('map');
        if (!el || typeof L === 'undefined') return;
        if (state.map) {
            state.map.remove();
            state.map = null;
        }
        state.map = L.map(el, { zoomControl: true, attributionControl: true }).setView(center, 13);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap',
        }).addTo(state.map);
        requestAnimationFrame(() => safeMap(() => state.map.invalidateSize()));
    }

    function fitMapToRadius() {
        if (!mapReady() || !state.userLocation) return;
        const lat = state.userLocation[0];
        const lng = state.userLocation[1];
        const km = Math.max(1, state.radius);
        const latD = km / 111;
        const lngD = km / (111 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
        state.map.fitBounds(
            [[lat - latD, lng - lngD], [lat + latD, lng + lngD]],
            { padding: [28, 28], maxZoom: 14, animate: false }
        );
    }

    function initMap() {
        if (!$('#map') || typeof L === 'undefined') return;
        setupLeafletAssets();
        const center = state.userLocation || [35.6892, 51.3890];
        initNeshanTileMap(center);
    }

    function updateRadiusUi(meta) {
        const val = $('#radius-val');
        const count = $('#radius-count');
        if (val) val.textContent = persianNum(state.radius) + ' کیلومتر';
        if (count) {
            const n = meta?.count ?? state.pharmacies.length;
            count.textContent = persianNum(n) + ' داروخانه در این محدوده';
        }
    }

    function renderRadiusCircle() {
        if (!mapReady()) return;
        if (state.radiusCircle) {
            state.map.removeLayer(state.radiusCircle);
            state.radiusCircle = null;
        }
        if (!state.userLocation || state.radius <= 0) return;
        state.radiusCircle = L.circle(state.userLocation, {
            radius: state.radius * 1000,
            color: '#006b53',
            fillColor: '#00a884',
            fillOpacity: 0.1,
            weight: 2,
            dashArray: '8 6',
        }).addTo(state.map);
    }

    function fitMapToRadius() {
        if (!state.map || !state.userLocation) return;
        const circle = L.circle(state.userLocation, { radius: state.radius * 1000 });
        state.map.fitBounds(circle.getBounds(), { padding: [48, 48], maxZoom: 15, animate: true });
    }

    function clearMarkers() {
        state.markers.forEach((m) => state.map?.removeLayer(m));
        state.markers = [];
        state.markerById = {};
    }

    function createPharmacyIcon(pharmacy, active) {
        let color = '#006b53';
        if (!pharmacy.is_open) color = '#ba1a1a';
        else if (pharmacy.is_24_7) color = '#00a884';

        return L.divIcon({
            className: 'pharmacy-marker-icon',
            html: `
                <div class="pharmacy-pin ${active ? 'is-active' : ''}" style="--pin-color:${color}">
                    <svg viewBox="0 0 24 36" class="pin-svg" aria-hidden="true">
                        <path d="M12 0C5.4 0 0 5.4 0 12c0 9 12 24 12 24s12-15 12-24C24 5.4 18.6 0 12 0z" fill="currentColor"/>
                        <circle cx="12" cy="12" r="5" fill="#fff"/>
                    </svg>
                    ${pharmacy.is_verified ? '<span class="pin-verified">✓</span>' : ''}
                </div>
            `,
            iconSize: [32, 42],
            iconAnchor: [16, 42],
            popupAnchor: [0, -38],
        });
    }

    function buildPopupHtml(p) {
        const statusCls = !p.is_open ? 'closed' : p.is_24_7 ? 'h24' : 'open';
        return `
            <div class="map-popup" dir="rtl">
                <div class="map-popup-head">
                    <h4>${escapeHtml(p.name)}</h4>
                    <span class="map-popup-status ${statusCls}">${escapeHtml(p.status_text)}</span>
                </div>
                <p class="map-popup-address">${escapeHtml(p.address)}</p>
                <div class="map-popup-meta">
                    ${p.distance_text ? `<span>📍 ${escapeHtml(p.distance_text)}</span>` : ''}
                    ${p.phone ? `<span>📞 ${escapeHtml(p.phone)}</span>` : ''}
                </div>
                <div class="map-popup-tags">
                    ${p.is_24_7 ? '<span class="tag">۲۴ ساعته</span>' : ''}
                    ${p.has_insurance ? '<span class="tag">بیمه</span>' : ''}
                    ${p.has_equipment ? '<span class="tag">تجهیزات</span>' : ''}
                </div>
                <div class="map-popup-actions">
                    <button type="button" class="popup-btn route" data-popup-route="${p.id}">مسیریابی</button>
                    ${p.phone ? `<button type="button" class="popup-btn call" data-popup-call="${escapeHtml(p.phone)}">تماس</button>` : ''}
                </div>
            </div>
        `;
    }

    function bindPopupActions(marker) {
        marker.on('popupopen', () => {
            const el = marker.getPopup()?.getElement();
            if (!el) return;
            el.querySelector('[data-popup-route]')?.addEventListener('click', (e) => {
                e.stopPropagation();
                openNavigation(parseInt(e.currentTarget.dataset.popupRoute, 10));
            });
            el.querySelector('[data-popup-call]')?.addEventListener('click', (e) => {
                e.stopPropagation();
                const phone = e.currentTarget.dataset.popupCall;
                if (phone) window.location.href = 'tel:' + phone.replace(/[^\d+]/g, '');
            });
        });
    }

    function updateMarkerIcons() {
        state.pharmacies.forEach((p) => {
            const marker = state.markerById[p.id];
            if (marker) {
                const active = p.id === state.selectedId;
                marker.setIcon(createPharmacyIcon(p, active));
                marker.setZIndexOffset(active ? 1000 : 0);
            }
        });
    }

    function renderMapMarkers(fitAll) {
        if (!state.map) return;
        try {
            if (!mapReady()) {
                setTimeout(() => renderMapMarkers(fitAll), 200);
                return;
            }
            clearMarkers();

            state.pharmacies.forEach((p) => {
                if (!Number.isFinite(p.latitude) || !Number.isFinite(p.longitude)) return;
                const active = p.id === state.selectedId;
                const marker = L.marker([p.latitude, p.longitude], {
                    icon: createPharmacyIcon(p, active),
                    title: p.name,
                    zIndexOffset: active ? 1000 : 0,
                });

                marker.bindPopup(buildPopupHtml(p), {
                    maxWidth: 300,
                    className: 'pharmacy-leaflet-popup',
                    closeButton: true,
                    autoPan: false,
                });

                bindPopupActions(marker);
                marker.on('click', () => selectPharmacy(p.id, { fromMap: true }));
                marker.addTo(state.map);
                state.markers.push(marker);
                state.markerById[p.id] = marker;
            });

            if (state.userLocation) {
                if (state.userMarker) state.map.removeLayer(state.userMarker);
                state.userMarker = L.marker(state.userLocation, {
                    icon: L.divIcon({
                        className: 'user-marker-icon',
                        html: '<div class="user-pin"><span></span></div>',
                        iconSize: [20, 20],
                        iconAnchor: [10, 10],
                    }),
                    zIndexOffset: 2000,
                }).addTo(state.map);
            }

            renderRadiusCircle();
            if (fitAll !== false) fitMapToRadius();
        } catch (_) { /* نمایش فهرست مستقل از نقشه */ }
    }

    function getUserLocation() {
        if (!navigator.geolocation) {
            toast('مرورگر از موقعیت‌یابی پشتیبانی نمی‌کند', true);
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                state.userLocation = [pos.coords.latitude, pos.coords.longitude];
                if (state.map) {
                    state.map.setView(state.userLocation, 14);
                    renderMapMarkers();
                }
                loadPharmacies();
                toast('موقعیت شما دریافت شد');
            },
            () => toast('دسترسی به موقعیت رد شد', true),
            { enableHighAccuracy: true, timeout: 10000 }
        );
    }

    $('#btn-my-location')?.addEventListener('click', getUserLocation);
    $('#search-locate')?.addEventListener('click', getUserLocation);
    $('#btn-search-area')?.addEventListener('click', () => {
        if (!state.map) return;
        const c = state.map.getCenter();
        state.userLocation = [c.lat, c.lng];
        loadPharmacies();
        toast('جستجو در مرکز نقشه');
    });

    // --- Search & list ---
    function buildQueryParams() {
        const params = new URLSearchParams();
        if (state.query) params.set('q', state.query);
        if (state.filter && state.filter !== 'all') params.set('filter', state.filter);
        params.set('radius', state.radius);
        if (state.userLocation) {
            params.set('lat', state.userLocation[0]);
            params.set('lng', state.userLocation[1]);
        }
        return params.toString();
    }

    async function loadPharmacies() {
        const list = $('#pharmacy-list');
        if (list) list.innerHTML = '<div class="loading-state">در حال بارگذاری...</div>';

        try {
            const res = await API('/pharmacies?' + buildQueryParams());
            state.pharmacies = res.data || [];
            updateRadiusUi(res.meta);
            renderPharmacyList();
        } catch (e) {
            if (list) list.innerHTML = `<div class="empty-state">${e.message}</div>`;
            return;
        }
        renderMapMarkers(true);
    }

    function statusClass(p) {
        if (!p.is_open) return 'status-closed';
        if (p.is_24_7) return 'status-247';
        return 'status-open';
    }

    const PHOTOS = [
        'assets/images/dr-counter.webp',
        'assets/images/dr-shelf.webp',
        'assets/images/dr-night.webp',
        'assets/images/dr-equip.webp'
    ];
    function photoOf(id) {
        return PHOTOS[Math.abs(Number(id) || 0) % PHOTOS.length];
    }

    function renderPharmacyList() {
        const list = $('#pharmacy-list');
        if (!list) return;

        if (!state.pharmacies.length) {
            list.innerHTML = '<div class="empty-state">داروخانه‌ای در این محدوده یافت نشد. شعاع را زیاد کنید.</div>';
            return;
        }

        list.innerHTML = state.pharmacies.map((p) => `
            <article class="pharmacy-card ${p.id === state.selectedId ? 'active' : ''}" data-id="${p.id}">
                <img class="pharm-photo" src="${photoOf(p.id)}" alt="" loading="lazy" width="400" height="220"/>
                <div class="pharm-body">
                <div style="display:flex;justify-content:space-between;gap:.5rem;margin-bottom:.35rem">
                    <h3>${p.is_verified ? '✓ ' : ''}${escapeHtml(p.name)}</h3>
                    <span class="status-badge ${statusClass(p)}">${p.status_text}</span>
                </div>
                <p class="address">${escapeHtml(p.address)}</p>
                <div class="card-meta">
                    ${p.distance_text ? `<span>${p.distance_text}</span>` : ''}
                    ${p.district ? `<span>${escapeHtml(p.district)}</span>` : ''}
                    ${p.is_24_7 ? '<span>۲۴ ساعته</span>' : `<span>تا ${p.open_until || '۲۲:۰۰'}</span>`}
                </div>
                <div class="card-actions">
                    <button class="btn-route" data-action="detail" data-id="${p.id}">جزئیات</button>
                    <button class="btn-route" data-action="route" data-id="${p.id}">مسیر</button>
                    <button class="btn-call" data-action="call" data-phone="${escapeHtml(p.phone || '')}">تماس</button>
                </div>
                </div>
            </article>
        `).join('');

        list.querySelectorAll('.pharmacy-card').forEach((card) => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('[data-action]')) return;
                selectPharmacy(parseInt(card.dataset.id, 10));
            });
        });

        list.querySelectorAll('[data-action="route"]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openNavigation(parseInt(btn.dataset.id, 10));
            });
        });
        list.querySelectorAll('[data-action="detail"]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                openSheet(parseInt(btn.dataset.id, 10));
            });
        });
        list.querySelectorAll('[data-action="call"]').forEach((btn) => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const phone = btn.dataset.phone;
                if (phone) window.location.href = 'tel:' + phone.replace(/[^\d+]/g, '');
                else toast('شماره تماس ثبت نشده', true);
            });
        });
    }

    function openSheet(id) {
        const p = state.pharmacies.find((x) => x.id === id);
        const sheet = $('#sheet');
        const body = $('#sheet-body');
        if (!p || !sheet || !body) return;
        selectPharmacy(id);
        body.innerHTML = `
            <img src="${photoOf(p.id)}" alt="${escapeHtml(p.name)}" style="width:100%;height:180px;object-fit:cover;border-radius:12px"/>
            <h3 style="margin:.8rem 0 .3rem">${escapeHtml(p.name)}</h3>
            <p class="address">${escapeHtml(p.address)}</p>
            <p class="card-meta">${escapeHtml(p.status_text)} · ${p.phone || 'بدون تلفن'}</p>
            <p class="address">${p.has_insurance ? 'طرف قرارداد بیمه · ' : ''}${p.has_equipment ? 'تجهیزات پزشکی · ' : ''}${p.is_24_7 ? 'شبانه‌روزی' : 'تا ' + (p.open_until || '')}</p>
            <div class="card-actions" style="margin-top:12px">
                <button class="btn-route" type="button" id="sheet-route">مسیریابی</button>
                ${p.phone ? `<a class="btn-call" href="tel:${p.phone.replace(/[^\d+]/g,'')}">تماس</a>` : ''}
            </div>`;
        sheet.hidden = false;
        $('#sheet-route')?.addEventListener('click', () => openNavigation(id));
    }
    $('#sheet-close')?.addEventListener('click', () => { $('#sheet').hidden = true; });
    $('#sheet')?.addEventListener('click', (e) => { if (e.target.id === 'sheet') e.currentTarget.hidden = true; });

    const MEDS = [
        {n:'استامینوفن ۵۰۰',k:'مسکن',d:'بدون نسخه'},
        {n:'ایبوپروفن ۴۰۰',k:'ضدالتهاب',d:'بدون نسخه'},
        {n:'لوراتادین ۱۰',k:'آلرژی',d:'بدون نسخه'},
        {n:'شربت دکسترومتورفان',k:'سرفه',d:'بدون نسخه'},
        {n:'قرص سرماخوردگی بزرگسال',k:'سرماخوردگی',d:'بدون نسخه'},
        {n:'پماد زینک اکساید',k:'پوست',d:'بدون نسخه'},
        {n:'محلول نرمال سالین',k:'شستشو',d:'بدون نسخه'},
        {n:'چسب زخم استریل',k:'تجهیزات',d:'آزاد'}
    ];
    function renderMeds() {
        const q = ($('#med-q')?.value || '').trim();
        const list = MEDS.filter((m) => !q || (m.n + m.k).includes(q));
        const el = $('#med-list');
        if (!el) return;
        el.innerHTML = list.map((m) => `<article class="med-card"><img src="${PHOTOS[m.n.length % PHOTOS.length]}" alt=""/><div><h3>${m.n}</h3><p>${m.k} · ${m.d}</p></div></article>`).join('') || '<p class="empty-state">موردی نیست</p>';
    }
    $('#med-q')?.addEventListener('input', renderMeds);

    function selectPharmacy(id, opts = {}) {
        state.selectedId = id;
        renderPharmacyList();
        updateMarkerIcons();

        const p = state.pharmacies.find((x) => x.id === id);
        const marker = state.markerById[id];

        if (p && state.map && mapReady()) {
            safeMap(() => state.map.setView([p.latitude, p.longitude], 15));
            if (marker) marker.setZIndexOffset(1000);
        }

        if (!opts.fromMap) {
            const card = document.querySelector(`.pharmacy-card[data-id="${id}"]`);
            card?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    async function openNavigation(id) {
        const p = state.pharmacies.find((x) => x.id === id);
        if (!p) return;

        const params = new URLSearchParams({
            dest_lat: p.latitude,
            dest_lng: p.longitude,
        });
        if (state.userLocation) {
            params.set('origin_lat', state.userLocation[0]);
            params.set('origin_lng', state.userLocation[1]);
        }

        try {
            const res = await API('/neshan/routing?' + params.toString());
            if (res.data?.url) window.open(res.data.url, '_blank');
        } catch (_) {
            toast('خطا در دریافت مسیر', true);
        }
    }

    function escapeHtml(str) {
        return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    // Filters
    async function loadCategories() {
        try {
            const res = await API('/categories');
            state.categories = (res.data || []).filter((c) => c.slug !== 'all');
            renderFilterChips();
            populateCategorySelect();
        } catch (_) {}
    }

    function renderFilterChips() {
        const wrap = $('#filter-chips');
        if (!wrap) return;
        const chips = [{ slug: 'all', name: 'همه' }, ...state.categories];
        wrap.innerHTML = chips.map((c) => `
            <button class="${state.filter === c.slug ? 'active' : ''}" data-filter="${c.slug}">${c.name}</button>
        `).join('');
        wrap.querySelectorAll('button').forEach((btn) => {
            btn.addEventListener('click', () => {
                state.filter = btn.dataset.filter;
                renderFilterChips();
                loadPharmacies();
            });
        });
    }

    $('#search-input')?.addEventListener('input', (e) => {
        clearTimeout(state.searchTimer);
        state.query = e.target.value.trim();
        state.searchTimer = setTimeout(loadPharmacies, 350);
    });

    $('#radius-slider')?.addEventListener('input', (e) => {
        state.radius = parseInt(e.target.value, 10) || 1;
        updateRadiusUi();
        renderRadiusCircle();
        clearTimeout(state.radiusDebounce);
        state.radiusDebounce = setTimeout(() => {
            loadPharmacies();
            fitMapToRadius();
        }, 250);
    });

    // --- Admin ---
    async function checkAuth() {
        try {
            const res = await API('/auth/me');
            state.isAdmin = true;
            showAdminPanel(res.data);
        } catch (_) {
            state.isAdmin = false;
            showLogin();
        }
    }

    function showLogin() {
        $('#admin-login')?.classList.remove('hidden');
        $('#admin-panel')?.classList.add('hidden');
        $('#admin-badge')?.classList.add('hidden');
    }

    function showAdminPanel(user) {
        $('#admin-login')?.classList.add('hidden');
        $('#admin-panel')?.classList.remove('hidden');
        $('#admin-badge')?.classList.remove('hidden');
        if (user?.display_name) $('#admin-badge').textContent = user.display_name;
    }

    $('#login-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const err = $('#login-error');
        err?.classList.add('hidden');
        try {
            const res = await API('/auth/login', {
                method: 'POST',
                body: JSON.stringify({
                    username: $('#login-username').value,
                    password: $('#login-password').value,
                }),
            });
            state.isAdmin = true;
            showAdminPanel(res.data);
            toast('ورود موفق');
            loadAdminData();
        } catch (ex) {
            if (err) { err.textContent = ex.message; err.classList.remove('hidden'); }
        }
    });

    $('#btn-logout')?.addEventListener('click', async () => {
        await API('/auth/logout', { method: 'POST' }).catch(() => {});
        state.isAdmin = false;
        resetForm();
        showLogin();
        toast('خروج انجام شد');
    });

    async function loadAdminData() {
        await Promise.all([loadPharmacies(), loadStats(), renderAdminList()]);
    }

    async function loadStats() {
        try {
            const res = await API('/stats');
            const s = res.data;
            $('#admin-stats').innerHTML = `
                <div class="stat-card"><span>کل داروخانه‌ها</span><strong>${persianNum(s.total)}</strong></div>
                <div class="stat-card"><span>باز</span><strong>${persianNum(s.open)}</strong></div>
                <div class="stat-card"><span>بسته</span><strong>${persianNum(s.closed)}</strong></div>
                <div class="stat-card"><span>تأییدشده</span><strong>${persianNum(s.verified)}</strong></div>
            `;
        } catch (_) {}
    }

    async function renderAdminList() {
        const wrap = $('#admin-pharmacy-list');
        if (!wrap) return;
        try {
            const res = await API('/pharmacies');
            const items = res.data || [];
            wrap.innerHTML = items.length ? items.map((p) => `
                <div class="admin-item">
                    <div class="admin-item-info">
                        <h4>${escapeHtml(p.name)}</h4>
                        <p>${escapeHtml(p.address)}</p>
                    </div>
                    <div class="admin-item-actions">
                        <button data-edit="${p.id}" title="ویرایش"><span class="material-symbols-outlined">edit</span></button>
                        <button data-del="${p.id}" title="حذف"><span class="material-symbols-outlined" style="color:#ba1a1a">delete</span></button>
                    </div>
                </div>
            `).join('') : '<div class="empty-state">هنوز داروخانه‌ای ثبت نشده</div>';

            wrap.querySelectorAll('[data-edit]').forEach((btn) => {
                btn.addEventListener('click', () => editPharmacy(parseInt(btn.dataset.edit, 10), items));
            });
            wrap.querySelectorAll('[data-del]').forEach((btn) => {
                btn.addEventListener('click', () => deletePharmacy(parseInt(btn.dataset.del, 10)));
            });
        } catch (e) {
            wrap.innerHTML = `<div class="empty-state">${e.message}</div>`;
        }
    }

    function populateCategorySelect() {
        const sel = $('#input-category');
        if (!sel) return;
        sel.innerHTML = '<option value="">—</option>' + state.categories.map((c) =>
            `<option value="${c.id}">${c.name}</option>`
        ).join('');
    }

    function resetForm() {
        state.editingId = null;
        $('#form-title').textContent = 'افزودن داروخانه جدید';
        $('#pharmacy-form')?.reset();
        $('#check-open').checked = true;
    }

    function editPharmacy(id, items) {
        const p = items.find((x) => x.id === id);
        if (!p) return;
        state.editingId = id;
        $('#form-title').textContent = 'ویرایش داروخانه';
        $('#input-name').value = p.name;
        $('#input-phone').value = p.phone || '';
        $('#input-address').value = p.address;
        $('#input-district').value = p.district || '';
        $('#input-lat').value = p.latitude;
        $('#input-lng').value = p.longitude;
        $('#input-open-until').value = p.open_until || '22:00';
        $('#input-category').value = p.category_id || '';
        $('#check-open').checked = p.is_open;
        $('#check-247').checked = p.is_24_7;
        $('#check-insurance').checked = p.has_insurance;
        $('#check-equipment').checked = p.has_equipment;
        $('#check-verified').checked = p.is_verified;
    }

    $('#btn-cancel-edit')?.addEventListener('click', resetForm);

    $('#pharmacy-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const payload = {
            name: $('#input-name').value,
            phone: $('#input-phone').value,
            address: $('#input-address').value,
            district: $('#input-district').value,
            latitude: parseFloat($('#input-lat').value),
            longitude: parseFloat($('#input-lng').value),
            open_until: $('#input-open-until').value,
            category_id: $('#input-category').value || null,
            is_open: $('#check-open').checked,
            is_24_7: $('#check-247').checked,
            has_insurance: $('#check-insurance').checked,
            has_equipment: $('#check-equipment').checked,
            is_verified: $('#check-verified').checked,
        };

        try {
            if (state.editingId) {
                await API('/pharmacies/' + state.editingId, { method: 'PUT', body: JSON.stringify(payload) });
                toast('تغییرات ذخیره شد');
            } else {
                await API('/pharmacies', { method: 'POST', body: JSON.stringify(payload) });
                toast('داروخانه ثبت شد');
            }
            resetForm();
            loadAdminData();
        } catch (ex) {
            toast(ex.message, true);
        }
    });

    async function deletePharmacy(id) {
        if (!confirm('آیا از حذف این داروخانه مطمئن هستید؟')) return;
        try {
            await API('/pharmacies/' + id, { method: 'DELETE' });
            toast('حذف شد');
            loadAdminData();
        } catch (ex) {
            toast(ex.message, true);
        }
    }

    // Init
    async function init() {
        const slider = $('#radius-slider');
        if (slider) state.radius = parseInt(slider.value, 10) || 15;

        state.userLocation = [35.7575, 51.410];
        try {
            await loadAppConfig();
        } catch (e) {
            toast('خطا در بارگذاری تنظیمات: ' + e.message, true);
        }
        await loadCategories();
        initMap();
        renderRadiusCircle();
        await loadPharmacies();
        await checkAuth();
        renderMeds();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
