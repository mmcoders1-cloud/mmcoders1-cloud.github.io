(function () {
    'use strict';

    const LS_PHARM = 'daro.pharmacies';
    const LS_AUTH = 'daro.admin';
    const DEMO_ADMIN = { username: 'admin', password: 'admin123', display_name: 'مدیر سیستم' };

    function haversineKm(lat1, lng1, lat2, lng2) {
        const R = 6371;
        const dLat = ((lat2 - lat1) * Math.PI) / 180;
        const dLng = ((lng2 - lng1) * Math.PI) / 180;
        const a = Math.sin(dLat / 2) ** 2
            + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function formatDistance(km) {
        if (km < 1) return Math.round(km * 1000) + ' متر';
        return km.toFixed(1) + ' کیلومتر';
    }

    function statusText(row) {
        if (!truthy(row.is_open)) return 'بسته است';
        if (truthy(row.is_24_7)) return '۲۴/۷ باز';
        return 'باز است';
    }

    function truthy(v) {
        return v === true || v === 1 || v === '1';
    }

    function categories() {
        return (window.DARO_SEED_CATEGORIES || []).slice();
    }

    function categoriesById() {
        const map = {};
        categories().forEach((c) => { map[c.id] = c; });
        return map;
    }

    function loadPharmacies() {
        try {
            const raw = localStorage.getItem(LS_PHARM);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed) && parsed.length) return parsed;
            }
        } catch (_) { /* ignore */ }
        return JSON.parse(JSON.stringify(window.DARO_SEED_PHARMACIES || []));
    }

    function savePharmacies(rows) {
        localStorage.setItem(LS_PHARM, JSON.stringify(rows));
    }

    function formatPharmacy(row) {
        const cats = categoriesById();
        const cat = row.category_id ? cats[row.category_id] : null;
        return {
            id: Number(row.id),
            name: row.name,
            phone: row.phone || '',
            address: row.address,
            district: row.district || '',
            latitude: Number(row.latitude),
            longitude: Number(row.longitude),
            is_24_7: truthy(row.is_24_7),
            has_insurance: truthy(row.has_insurance),
            has_equipment: truthy(row.has_equipment),
            is_open: truthy(row.is_open),
            is_verified: truthy(row.is_verified),
            open_until: row.open_until || '22:00',
            category_id: row.category_id ? Number(row.category_id) : null,
            category_name: cat ? cat.name : null,
            category_slug: cat ? cat.slug : null,
            status_text: statusText(row),
            is_active: truthy(row.is_active ?? 1),
        };
    }

    function listPharmacies(filters) {
        const cats = categoriesById();
        let rows = loadPharmacies().filter((r) => truthy(r.is_active ?? 1));

        if (filters.q) {
            const q = String(filters.q).toLowerCase();
            rows = rows.filter((r) => {
                const hay = ((r.name || '') + ' ' + (r.address || '') + ' ' + (r.district || '')).toLowerCase();
                return hay.includes(q);
            });
        }

        const filter = filters.filter || 'all';
        if (filter === '24h') rows = rows.filter((r) => truthy(r.is_24_7));
        if (filter === 'insurance') rows = rows.filter((r) => truthy(r.has_insurance));
        if (filter === 'equipment') rows = rows.filter((r) => truthy(r.has_equipment));
        if (filter && filter !== 'all' && !['24h', 'insurance', 'equipment'].includes(filter)) {
            rows = rows.filter((r) => {
                const cat = r.category_id ? cats[r.category_id] : null;
                return cat && cat.slug === filter;
            });
        }

        const lat = filters.lat != null && filters.lat !== '' ? Number(filters.lat) : null;
        const lng = filters.lng != null && filters.lng !== '' ? Number(filters.lng) : null;
        const radius = filters.radius != null && filters.radius !== '' ? Math.max(0, Number(filters.radius)) : null;
        const hasLoc = Number.isFinite(lat) && Number.isFinite(lng);

        let result = rows.map((row) => {
            const item = formatPharmacy(row);
            if (hasLoc) {
                const d = haversineKm(lat, lng, Number(row.latitude), Number(row.longitude));
                item.distance_km = Math.round(d * 100) / 100;
                item.distance_text = formatDistance(d);
            }
            return item;
        });

        if (hasLoc && radius > 0) {
            result = result.filter((p) => (p.distance_km ?? Infinity) <= radius);
        }

        result.sort((a, b) => {
            if (hasLoc) return (a.distance_km ?? 1e9) - (b.distance_km ?? 1e9);
            return (Number(b.is_verified) - Number(a.is_verified)) || a.name.localeCompare(b.name, 'fa');
        });

        return result;
    }

    function nextId(rows) {
        return rows.reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
    }

    function requireAdmin() {
        if (!localStorage.getItem(LS_AUTH)) {
            const err = new Error('وارد نشده‌اید');
            err.status = 401;
            throw err;
        }
    }

    function parsePath(path) {
        const qIndex = path.indexOf('?');
        const pathname = (qIndex >= 0 ? path.slice(0, qIndex) : path).replace(/^\/+/, '');
        const query = {};
        if (qIndex >= 0) {
            new URLSearchParams(path.slice(qIndex + 1)).forEach((v, k) => { query[k] = v; });
        }
        const parts = pathname.split('/').filter(Boolean);
        return { parts, query };
    }

    async function mockApi(path, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const { parts, query } = parsePath(path);
        const resource = parts[0] || '';
        const id = parts[1] && /^\d+$/.test(parts[1]) ? Number(parts[1]) : null;
        const action = parts[1] || '';

        try {
            if (resource === 'config') {
                return {
                    success: true,
                    data: {
                        app_name: 'سامانه جامع داروخانه‌ها',
                        base_path: '',
                        map: {
                            key: '',
                            maptype: 'neshan',
                            poi: true,
                            traffic: false,
                            tile_url: '',
                        },
                    },
                };
            }

            if (resource === 'categories') {
                return { success: true, data: categories() };
            }

            if (resource === 'auth') {
                if (action === 'login' && method === 'POST') {
                    const body = JSON.parse(options.body || '{}');
                    if (body.username === DEMO_ADMIN.username && body.password === DEMO_ADMIN.password) {
                        const user = { username: DEMO_ADMIN.username, display_name: DEMO_ADMIN.display_name };
                        localStorage.setItem(LS_AUTH, JSON.stringify(user));
                        return { success: true, data: user, message: 'ورود موفق' };
                    }
                    throw Object.assign(new Error('نام کاربری یا رمز عبور اشتباه است'), { status: 401 });
                }
                if (action === 'logout' && method === 'POST') {
                    localStorage.removeItem(LS_AUTH);
                    return { success: true, message: 'خروج انجام شد' };
                }
                if (action === 'me') {
                    const raw = localStorage.getItem(LS_AUTH);
                    if (!raw) throw Object.assign(new Error('وارد نشده‌اید'), { status: 401 });
                    return { success: true, data: JSON.parse(raw) };
                }
            }

            if (resource === 'stats') {
                requireAdmin();
                const rows = loadPharmacies().filter((r) => truthy(r.is_active ?? 1));
                const open = rows.filter((r) => truthy(r.is_open)).length;
                const verified = rows.filter((r) => truthy(r.is_verified)).length;
                return {
                    success: true,
                    data: { total: rows.length, open, closed: rows.length - open, verified },
                };
            }

            if (resource === 'neshan' && action === 'routing') {
                const dLat = Number(query.dest_lat);
                const dLng = Number(query.dest_lng);
                const oLat = Number(query.origin_lat);
                const oLng = Number(query.origin_lng);
                let url = `https://www.google.com/maps/dir/?api=1&destination=${dLat},${dLng}`;
                if (oLat && oLng) url += `&origin=${oLat},${oLng}`;
                return { success: true, data: { url } };
            }

            if (resource === 'pharmacies') {
                if (method === 'GET') {
                    if (id) {
                        const row = loadPharmacies().find((r) => Number(r.id) === id && truthy(r.is_active ?? 1));
                        if (!row) throw Object.assign(new Error('داروخانه یافت نشد'), { status: 404 });
                        return { success: true, data: formatPharmacy(row) };
                    }
                    const data = listPharmacies(query);
                    return {
                        success: true,
                        data,
                        meta: {
                            count: data.length,
                            radius_km: query.radius != null ? Number(query.radius) : null,
                            center: query.lat && query.lng ? { lat: Number(query.lat), lng: Number(query.lng) } : null,
                        },
                    };
                }

                requireAdmin();
                const body = JSON.parse(options.body || '{}');

                if (method === 'POST') {
                    if (!body.name || !body.address) throw new Error('نام و آدرس داروخانه الزامی است.');
                    const rows = loadPharmacies();
                    const now = new Date().toISOString();
                    const row = {
                        id: nextId(rows),
                        name: String(body.name).slice(0, 200),
                        phone: String(body.phone || '').slice(0, 30),
                        address: String(body.address).slice(0, 500),
                        district: String(body.district || '').slice(0, 100),
                        latitude: Number(body.latitude),
                        longitude: Number(body.longitude),
                        is_24_7: body.is_24_7 ? 1 : 0,
                        has_insurance: body.has_insurance ? 1 : 0,
                        has_equipment: body.has_equipment ? 1 : 0,
                        is_open: body.is_open === false || body.is_open === 0 ? 0 : 1,
                        is_verified: body.is_verified ? 1 : 0,
                        open_until: body.open_until || '22:00',
                        category_id: body.category_id ? Number(body.category_id) : null,
                        is_active: 1,
                        created_at: now,
                        updated_at: now,
                    };
                    rows.push(row);
                    savePharmacies(rows);
                    return { success: true, data: formatPharmacy(row), message: 'داروخانه با موفقیت ثبت شد' };
                }

                if (method === 'PUT') {
                    if (!id) throw new Error('شناسه داروخانه الزامی است');
                    const rows = loadPharmacies();
                    const idx = rows.findIndex((r) => Number(r.id) === id);
                    if (idx < 0) throw Object.assign(new Error('داروخانه یافت نشد'), { status: 404 });
                    const row = rows[idx];
                    Object.assign(row, {
                        name: String(body.name).slice(0, 200),
                        phone: String(body.phone || '').slice(0, 30),
                        address: String(body.address).slice(0, 500),
                        district: String(body.district || '').slice(0, 100),
                        latitude: Number(body.latitude),
                        longitude: Number(body.longitude),
                        is_24_7: body.is_24_7 ? 1 : 0,
                        has_insurance: body.has_insurance ? 1 : 0,
                        has_equipment: body.has_equipment ? 1 : 0,
                        is_open: body.is_open ? 1 : 0,
                        is_verified: body.is_verified ? 1 : 0,
                        open_until: body.open_until || '22:00',
                        category_id: body.category_id ? Number(body.category_id) : null,
                        updated_at: new Date().toISOString(),
                    });
                    savePharmacies(rows);
                    return { success: true, data: formatPharmacy(row), message: 'تغییرات ذخیره شد' };
                }

                if (method === 'DELETE') {
                    if (!id) throw new Error('شناسه داروخانه الزامی است');
                    const rows = loadPharmacies();
                    const row = rows.find((r) => Number(r.id) === id);
                    if (!row) throw Object.assign(new Error('داروخانه یافت نشد'), { status: 404 });
                    row.is_active = 0;
                    row.updated_at = new Date().toISOString();
                    savePharmacies(rows);
                    return { success: true, message: 'داروخانه حذف شد' };
                }
            }

            throw Object.assign(new Error('مسیر یافت نشد'), { status: 404 });
        } catch (err) {
            throw err;
        }
    }

    window.DaroAPI = mockApi;
})();
