# ابزارهای پروژه

این پوشه فقط ابزار نگهداری/استقرار است و لازم نیست روی هاست آپلود شود (اسکریپت `deploy.sh` خودش `tools/` را استثنا می‌کند).

---

# ۱) استقرار روی هاست با SSH

سه فایل این کار را انجام می‌دهند:

| فایل | کار |
|---|---|
| `deploy.sh` | آپلود تغییرات با `rsync` روی SSH (اگر هاست `rsync` نداشته باشد، خودکار به `tar` سوییچ می‌کند) |
| `watch-deploy.sh` | هر بار که فایلی ذخیره شد، خودکار `deploy.sh` را اجرا می‌کند |
| `mmcoders-deploy.service` | سرویس systemd کاربری برای اینکه watcher همیشه در پس‌زمینه بماند |

## گام ۱ — پیش‌نیازهای سیستم خودت

```bash
sudo apt install rsync inotify-tools
```

## گام ۲ — ساخت کلید SSH و کپی روی هاست

```bash
ssh-keygen -t ed25519 -C "mmcoders deploy" -f ~/.ssh/id_ed25519_mmcoders -N ""
ssh-copy-id -i ~/.ssh/id_ed25519_mmcoders.pub -p 22 USER@HOST
```

(پورت و یوزر را با مقدار واقعی هاست عوض کن.)

تست اتصال و بررسی وجود `rsync` روی هاست:

```bash
ssh -i ~/.ssh/id_ed25519_mmcoders -p 22 USER@HOST 'echo ok; command -v rsync; pwd'
```

اگر `rsync` چاپ نشد، مهم نیست — اسکریپت خودش از `tar` استفاده می‌کند.

## گام ۳ — فایل تنظیمات

فایل تنظیمات باید **یک پوشه بالاتر از `public_html`** باشد تا اشتباهی آپلود نشود:

```bash
cp tools/deploy.env.example ../.deploy.env
nano ../.deploy.env
```

محتوای نمونه:

```ini
DEPLOY_HOST=example.com       # یا IP، یا alias از ~/.ssh/config
DEPLOY_USER=myuser
DEPLOY_PORT=22
DEPLOY_PATH=/home/myuser/public_html
DEPLOY_KEY=$HOME/.ssh/id_ed25519_mmcoders
```

> `DEPLOY_PATH` را مطلق بنویس (بدون `~`). در سی‌پنل معمولاً `/home/USER/public_html` است.

## گام ۴ — اولین آپلود

```bash
bash tools/deploy.sh --dry-run   # فقط نشان می‌دهد چه چیزی آپلود می‌شود
bash tools/deploy.sh             # آپلود واقعی
```

بار اول کل سایت آپلود می‌شود (با ویدیوها ممکن است چند دقیقه طول بکشد)؛ بارهای بعد فقط فایل‌های تغییرکرده.

## گام ۵ — آپدیت خودکار بعد از هر ذخیره

حالت ساده (یک ترمینال باز می‌ماند):

```bash
bash tools/watch-deploy.sh
```

حالت دائمی (بعد از بستن ترمینال هم کار می‌کند):

```bash
mkdir -p ~/.config/systemd/user
cp tools/mmcoders-deploy.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now mmcoders-deploy
```

بررسی و لاگ:

```bash
systemctl --user status mmcoders-deploy
journalctl --user -u mmcoders-deploy -f
tail -f ~/.mmcoders-deploy.log
```

## جایگزین: cron هر ۵ دقیقه

اگر watcher نمی‌خواهی:

```bash
crontab -e
# این خط را اضافه کن:
*/5 * * * * bash $HOME/Desktop/MMcoders/public_html/tools/deploy.sh >> $HOME/.mmcoders-deploy.log 2>&1
```

## نکته‌های مهم

- **`--delete` به‌صورت پیش‌فرض خاموش است.** اگر بزنی (`bash tools/deploy.sh --delete`)، هر فایلی روی هاست که محلی وجود ندارد پاک می‌شود — از جمله چیزهایی که خود هاست ساخته است. با احتیاط.
- `tools/`، `.deploy.env`، `.well-known`، `.git` و فایل‌های `*.tmp` هرگز آپلود نمی‌شوند.
- اگر روی هاست `rsync` نباشد، اسکریپت خودش `tar` را روی SSH اجرا می‌کند؛ در این حالت `--delete` پشتیبانی نمی‌شود.
- اگر SSH هاست پورت غیرمعمول دارد (مثلاً ۲۲۲۲)، همان را در `DEPLOY_PORT` بگذار.
- برای اینکه هر بار رمز کلید را نزنی، یا کلید را بدون passphrase بساز، یا `eval $(ssh-agent) && ssh-add ~/.ssh/id_ed25519_mmcoders` را در `~/.bashrc` بگذار.

---

# ۲) ادغام دموهای بیرونی (یک‌بار مصرف)

`merge-outside-demos.sh` هفت دموی بیرون از `sites/` را داخل `sites/` منتقل می‌کند و مسیرهای `portfolio/js/data.js` را هم‌تراز می‌کند. (قبلاً اجرا شده؛ اسکریپت تکرارپذیر است.)

```bash
bash tools/merge-outside-demos.sh
bash tools/merge-outside-demos.sh --archive-duplicates   # انتقال کپی‌های تکراری ریشه به ../_archive_outside_demos
```

---

# ۳) کپی‌های تکراری در ریشه

نسخهٔ قدیمی دموهایی که همین حالا در `sites/` و در پرتفولیو هستند:

| پوشهٔ ریشه | معادل |
|---|---|
| `permision/` | `sites/dastresi/` |
| `attar/` | `sites/attari/` |
| `yadaki/` | `sites/yadak/` |
| `b2b/` | `sites/b2b/` |
| `sarati/` | `sites/sarati/` |
| `bazargani/` | `sites/bazargani/` |
| `azmon/` | `sites/azmon/` |

---

# ۲) همگام‌سازی خودکار با گیت‌هاب (GitHub Pages)

سرویس `mmcoders-git-sync` هر ~۲۰ ثانیه پوشه را چک می‌کند؛ اگر تغییری باشد خودش commit و push می‌کند و GitHub Pages خودکار rebuild می‌شود (~۱ دقیقه بعد لایو).

```bash
systemctl --user status mmcoders-git-sync    # وضعیت سرویس
systemctl --user stop mmcoders-git-sync      # توقف موقت
systemctl --user start mmcoders-git-sync     # اجرا مجدد
journalctl --user -u mmcoders-git-sync -f    # لاگ سرویس
cat ~/.local/state/mmcoders-git-sync.log     # لاگ push ها
```

- مخزن: `mmcoders1-cloud/mmcoders1-cloud.github.io` → سایت: `https://mmcoders1-cloud.github.io/`
- برنچ `main` محافظت‌شده است (force-push و حذف بسته است).
- محدودیت‌ها: فایل تکی حداکثر ۱۰۰MB، حجم مخزن تا ~۱GB (سقف Pages)، پهنای‌باند ~۱۰۰GB در ماه (نرم).

---

# ۲) بهینه‌سازی دارایی‌ها

| فایل | کار |
|---|---|
| `make-image-variants.py` | ساخت نسخه‌های ۴۰۰/۸۰۰ پیکسلی تامبنیل‌ها و ۴۸۰ پیکسلی گالری‌ها (WebP) برای `srcset` + ساخت `portfolio/js/gallery-dims.js` (ابعاد اصلی عکس‌های گالری برای جلوگیری از پرش چیدمان) |
| `build-dar-tailwind.sh` | ساخت مجدد `sites/dar/assets/tailwind.css` بدون CDN زمان‌اجرا |

بعد از افزودن یا تغییر عکس‌های `portfolio/images/thumbs` یا `portfolio/images/gallery`:

```bash
python3 tools/make-image-variants.py
```

بعد از تغییر کلاس‌های Tailwind در `sites/dar/index.html`:

```bash
bash tools/build-dar-tailwind.sh
```
