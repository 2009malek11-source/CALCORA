# CALCORA — دليل الظهور في محركات البحث | SEO & search-engine readiness

## ما جاهز في الموقع (ملفات ووسوم)
- `index.html`: عنوان، وصف، canonical، robots، Open Graph، Twitter Card، JSON-LD (WebApplication)، كلمات مفتاحية، `noscript` بمحتوى نصي، ودعم لغات (`lang` يتغير مع اللغة).
- `sitemap.xml` (6 روابط) و`robots.txt`، `404.html`، `favicon.ico`، `og-image.png` (1200×630)، `humans.txt`، `browserconfig.xml`.
- صفحات ثابتة قابلة للأرشفة: `privacy.html`, `terms.html`, `disclaimer.html`, `ip.html`, `contact.html` (عربي + إنجليزي).
- `manifest.webmanifest` غني: لقطات شاشة، اختصارات، فئات، معرّف فريد.
- ملف IndexNow: `35bea01f5bfa6962d7406e1e9e487481.txt`.

## خطوات يجب أن تنفذها أنت (تحتاج حسابك ولا يمكنني تنفيذها)
1. **Google Search Console**: أضف خاصية «بادئة عنوان URL» = `https://2009malek11-source.github.io/CALCORA/` ← تحقق بإحدى الطرق: وسم HTML (ضع الوسم داخل `<head>` في `index.html`) أو ملف `google….html` يعطيك إياه Google (ارفعه بجانب index.html) ← أرسل `sitemap.xml` ← «فحص عنوان URL» ثم «طلب الفهرسة».
2. **Bing Webmaster Tools**: استورد الموقع من Search Console أو تحقق بوسم/ملف ← أرسل `sitemap.xml`. يمكنك أيضاً إرسال الروابط عبر **IndexNow** (يغطي Bing وYandex وNaver وSeznam): أرسل طلباً بمفتاحك `35bea01f5bfa6962d7406e1e9e487481` وموقع ملف المفتاح `https://2009malek11-source.github.io/CALCORA/35bea01f5bfa6962d7406e1e9e487481.txt`.
3. **Yandex / Baidu / Naver**: لكلٍّ لوحة مشرفين خاصة وتحقق خاص (Baidu يتطلب عادةً نطاقاً يمكن الوصول إليه من الصين).
4. **robots.txt**: محركات البحث تقرؤه من **جذر النطاق** فقط. على `github.io/CALCORA/` لن يُقرأ ملف `/CALCORA/robots.txt`؛ إن أردت تفعيله انسخه إلى مستودع `2009malek11-source.github.io` أو استخدم نطاقاً مخصصاً. غيابه ليس مشكلة (الافتراض: مسموح بالزحف).
5. **اختبر**: Rich Results Test (للـ JSON-LD)، PageSpeed Insights، Mobile-Friendly، ووسّم رابط المشاركة في facebook/LinkedIn debuggers لرؤية بطاقة og-image.
6. **عند استخدام نطاق مخصص لاحقاً**: غيّر الرابط `https://2009malek11-source.github.io/CALCORA/` في `index.html` (canonical/og/JSON-LD) و`sitemap.xml` و`robots.txt` والصفحات الثابتة، وغيّر `BASE` في سكربت التوليد إن استخدمته.

## حدود صادقة
- لا أحد يضمن ترتيباً معيناً في نتائج البحث؛ الفهرسة قد تستغرق أياماً أو أسابيع.
- التطبيق يعرض أقسامه بروابط `#/…`، ومحركات البحث لا تفهرس ما بعد `#`؛ لذلك الصفحة الرئيسية + الصفحات الثابتة هي المفهرسة. لو أردت ظهور كل أداة كصفحة مستقلة (مثل `percentage-calculator.html`) فهذا عمل إضافي يحتاج صفحات ثابتة لكل أداة ومحتوى نصي لكل واحدة.
- تعدد اللغات داخل رابط واحد: لا يوجد `hreflang` لأن اللغات ليست روابط منفصلة.
- لم أستطع إجراء فحص حقيقي من Google/Bing؛ المُنجز هنا فحص محلي للملفات والوسوم فقط.
