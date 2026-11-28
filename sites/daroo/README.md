# سامانه داروخانه‌های اطراف من

سامانه تحت وب PHP با معماری API-محور برای جستجو و مدیریت داروخانه‌ها (مشابه فروشگاه‌های کالابرگ در بله).

## امکانات

- **فرانت SPA**: جستجو، فیلتر دسته‌بندی، محدوده شعاعی، لیست و نقشه
- **نقشه نشان**: نمایش مارکرها، مسیریابی و موقعیت کاربر
- **REST API**: `GET/POST/PUT/DELETE /api/pharmacies`
- **پنل ادمین**: ورود امن، ثبت/ویرایش/حذف داروخانه (فقط ادمین)
- **MySQL**: ذخیره‌سازی داده‌ها
- **Redis/File Cache**: کش نتایج جستجو (Redis اختیاری)

## ذخیره‌سازی (JSON)

داده‌ها در فایل‌های JSON ذخیره می‌شوند:

```
storage/data/
├── pharmacies.json
├── categories.json
└── admins.json
```

### راه‌اندازی داده

```bash
php scripts/migrate_to_json.php   # انتقال از SQLite یا seed اولیه
php scripts/seed_pharmacies_bulk.php  # افزودن داروخانه نمونه
```

ورود ادمین: `admin` / `admin123`

## API Endpoints

| متد | مسیر | توضیح | احراز هویت |
|-----|------|-------|------------|
| GET | `/api/pharmacies` | جستجو (`q`, `lat`, `lng`, `radius`, `filter`) | خیر |
| GET | `/api/pharmacies/{id}` | جزئیات | خیر |
| POST | `/api/pharmacies` | ایجاد | ادمین |
| PUT | `/api/pharmacies/{id}` | ویرایش | ادمین |
| DELETE | `/api/pharmacies/{id}` | حذف نرم | ادمین |
| GET | `/api/categories` | دسته‌بندی‌ها | خیر |
| POST | `/api/auth/login` | ورود ادمین | خیر |
| POST | `/api/auth/logout` | خروج | - |
| GET | `/api/auth/me` | وضعیت ورود | - |
| GET | `/api/stats` | آمار داشبورد | ادمین |

## Redis

در `config/config.php`:

```php
'redis' => [
    'enabled' => true,
    'host' => '127.0.0.1',
    'port' => 6379,
    'ttl' => 300,
],
```

اگر Redis فعال نباشد، کش فایلی در `storage/cache` استفاده می‌شود.

## امنیت

- ورود ادمین با `password_hash` (bcrypt)
- Session-based authentication
- اعتبارسنجی ورودی در سمت سرور
- هیچ ثبت‌نام عمومی برای کاربران وجود ندارد

## توسعه بعدی (پروژه نهایی)

- اتصال Headless WordPress به‌جای API سفارشی
- Pre-rendering برای SEO
- آپگرید پلن نشان برای ترافیک بالا

## دموی استاتیک قبلی

فایل `daro.html` نسخه استاتیک اولیه است. نسخه عملیاتی: `index.php`
