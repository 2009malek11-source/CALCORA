/* CALCORA — legal.js : نصوص الصفحات القانونية (العربية والإنجليزية). تحتاج مراجعة قانونية قبل النشر العام. */
(function (root) {
  'use strict';
  const D = 'آخر تحديث: 30 نوفمبر 2026';
  const E = 'Last updated: 30 November 2026';
  root.CALC.LEGAL = {
    privacy: {
      ar: [D, '# ما هو CALCORA؟', 'CALCORA تطبيق ويب تُنفَّذ حساباته بالكامل داخل متصفحك. لا يوجد خادم تابع للتطبيق، ولا حسابات، ولا تسجيل دخول.',
        '# ما البيانات التي نجمعها؟', 'لا نجمع أي بيانات شخصية. لا نتتبعك، ولا نستخدم ملفات تعريف الارتباط (Cookies) ولا أدوات تحليلات أو إعلانات، ولا نطلب موقعك الجغرافي ولا الكاميرا ولا الميكروفون ولا جهات الاتصال، ولا نرسل عملياتك الحسابية إلى أي جهة.',
        '# ما الذي يُحفظ على جهازك؟', '- الإعدادات (السمة، اللغة، حجم الخط…).', '- الحاسبات المفضلة.', '- سجل العمليات والحاسبات المستخدمة مؤخراً وعدّاد استخدامها، إن لم تعطّل الحفظ.', '- إشارة إتمام الجولة التعريفية.', '- ملفات التطبيق في ذاكرة المتصفح المؤقتة لتعمل دون إنترنت.', 'يُحفظ ذلك في LocalStorage وCache Storage على جهازك فقط، ولا يغادره.',
        '# كيف تتحكم في بياناتك؟', '- من الإعدادات: عطّل حفظ السجل، أو امسحه، أو امسح المفضلة، أو احذف كل البيانات المحلية.', '- يمكنك تصدير نسخة احتياطية إلى ملف على جهازك واستيرادها لاحقاً؛ لا يُرسل الملف لأي جهة.', '- مسح بيانات الموقع من إعدادات المتصفح يحذف كل شيء.',
        '# المشاركة ورمز QR', 'عند المشاركة أو نسخ الرابط أو حفظ رمز QR يُستخدم رابط الموقع فقط، دون أي بيانات من استخدامك. يُولَّد رمز QR داخل جهازك.',
        '# الاستضافة', 'يُستضاف الموقع على GitHub Pages. قد تعالج GitHub عناوين IP وسجلات الوصول وفق سياستها الخاصة، ونحن لا نتحكم في ذلك ولا نصل إلى تلك السجلات.',
        '# التغييرات', 'قد نحدّث هذه السياسة، وسيظهر تاريخ آخر تحديث أعلاه.'],
      en: [E, '# What is CALCORA?', 'CALCORA is a web app whose calculations run entirely inside your browser. There is no app server, no accounts and no sign-in.',
        '# What data do we collect?', 'We collect no personal data. We do not track you, use cookies, analytics or ads, request your location, camera, microphone or contacts, or send your calculations anywhere.',
        '# What is stored on your device?', '- Settings (theme, language, text size…).', '- Favorite tools.', '- History, recently used tools and a usage counter, unless you turn saving off.', '- A flag that the welcome tour was completed.', '- App files in the browser cache so it works offline.', 'This lives in LocalStorage and Cache Storage on your device only and never leaves it.',
        '# How to control your data', '- In Settings: turn history saving off, clear history, clear favorites, or delete all local data.', '- You can export a backup to a file on your device and import it later; the file is not sent anywhere.', '- Clearing the site data in your browser settings deletes everything.',
        '# Sharing and the QR code', 'Sharing, copying the link or saving the QR code uses the site address only, with no usage data. The QR code is generated on your device.',
        '# Hosting', 'The site is hosted on GitHub Pages. GitHub may process IP addresses and access logs under its own policy; we do not control or access those logs.',
        '# Changes', 'We may update this policy; the last-updated date is shown above.']
    },
    terms: {
      ar: [D, '# قبول الشروط', 'باستخدامك CALCORA فإنك توافق على هذه الشروط. إن لم توافق فلا تستخدم الموقع.',
        '# الغرض', 'CALCORA مجموعة أدوات حسابية للاستخدام العام والتعليمي والمساعدة اليومية.',
        '# الاستخدام المقبول', '- لا تستخدم الموقع لأي غرض غير قانوني.', '- لا تحاول تعطيل الموقع أو اختراقه أو إساءة استخدامه.', '- أنت مسؤول عن مراجعة نتائجك قبل اعتمادها في قرارات مهمة.',
        '# الدقة والاعتماد', 'نبذل جهدنا لتكون النتائج صحيحة، لكنها قد تحتوي على أخطاء أو تقريبات. راجع صفحة إخلاء المسؤولية لحدود كل نوع من الأدوات.',
        '# الملكية الفكرية', 'اسم CALCORA وتصميمه وشعاره وشيفرته محميّة بحقوق مالك المشروع، ما لم يُنصّ على ترخيص آخر. راجع صفحة حقوق الملكية الفكرية.',
        '# التوفر والتغيير', 'يُقدَّم الموقع «كما هو» ودون التزام بتوفره المستمر، وقد نغيّر الميزات أو نوقفها. لا تؤثر هذه الشروط على أي حقوق تمنحك إياها القوانين الإلزامية في بلدك (مثل حماية المستهلك)، ولا تُسقط أي حق لا يجوز إسقاطه قانوناً.',
        '# القانون الواجب التطبيق', 'تخضع هذه الشروط لقوانين الجهة التي يتبعها مالك الموقع، دون الإخلال بالحقوق الإلزامية للمستخدم في بلده.',
        '# التعديل', 'قد نعدّل الشروط، وسيظهر تاريخ آخر تحديث أعلاه.'],
      en: [E, '# Acceptance', 'By using CALCORA you agree to these terms. If you do not agree, do not use the site.',
        '# Purpose', 'CALCORA is a set of arithmetic tools for general, educational and everyday use.',
        '# Acceptable use', '- Do not use the site for any unlawful purpose.', '- Do not attempt to disrupt, attack or abuse the site.', '- You are responsible for reviewing results before relying on them for important decisions.',
        '# Accuracy and reliance', 'We aim for correct results, but they may contain errors or approximations. See the Disclaimer page for the limits of each kind of tool.',
        '# Intellectual property', 'The CALCORA name, design, logo and code are protected by the project owner’s rights unless another license is stated. See the Intellectual Property page.',
        '# Availability and changes', 'The site is provided “as is” with no commitment to continuous availability, and features may change or stop. These terms do not affect any rights granted to you by mandatory laws in your country (such as consumer protection) and do not waive any right that cannot lawfully be waived.',
        '# Governing law', 'These terms are governed by the laws of the jurisdiction of the site owner, without prejudice to the user’s mandatory rights in their own country.',
        '# Changes', 'We may change these terms; the last-updated date is shown above.']
    },
    disclaimer: {
      ar: [D, '# نتائج عامة وليست استشارة مهنية', 'CALCORA لا يقدّم استشارات مالية أو ضريبية أو قانونية أو شرعية أو هندسية أو طبية. تحقق من النتائج المهمة بنفسك أو لدى مختص.',
        '# الحاسبة الأساسية والعلمية', 'تُحسب الأعداد بدقة الفاصلة العائمة المزدوجة (IEEE-754) وتُقرَّب إلى 12 رقماً معنوياً للعرض. قد تفقد الأعداد الصحيحة الأكبر من 2^53 دقتها. تُعرض رسائل واضحة عند القسمة على صفر أو العمليات غير المعرّفة.',
        '# التقديرات التقريبية', 'كميات البلاط والدهان والخرسانة والحفر وأبعاد الدرج هي تقديرات مبنية على افتراضات مبسّطة وتختلف عن الواقع. كل نتيجة تُعرض مع وسم «تقدير تقريبي» وحدودها.',
        '# الهندسة والمعمارية', 'ليست تصميماً إنشائياً ولا حسابات أحمال أو أبعاد عناصر إنشائية، ولا تُغني عن مهندس مرخّص. لا تعتمد عليها في قرارات تتعلق بسلامة المباني والمنشآت.',
        '# الأدوات المالية', 'أدوات حسابية عامة فقط، وليست خدمة مالية ولا عرض تمويل ولا توصية. معادلة الفائدة البسيطة معادلة رياضية للتعلّم، وتحتاج مراجعتك لمدى اتفاقها مع أحكامك الشرعية أو أنظمة بلدك.',
        '# التواريخ والوحدات', 'التواريخ ميلادية بتوقيت جهازك. وحدات مثل الفدان تختلف بين الدول؛ نوضّح المعيار المستخدم في المحوّل.',
        '# حدود المسؤولية', 'في الحدود التي يسمح بها القانون، لا يتحمل مالك الموقع مسؤولية الأضرار الناتجة عن الاعتماد على النتائج، وذلك دون المساس بأي حقوق إلزامية لا يجوز إسقاطها.'],
      en: [E, '# General results, not professional advice', 'CALCORA does not provide financial, tax, legal, religious, engineering or medical advice. Verify important results yourself or with a professional.',
        '# Basic and scientific calculator', 'Numbers use IEEE-754 double precision and are rounded to 12 significant digits for display. Integers above 2^53 may lose exactness. Clear messages are shown for division by zero and undefined operations.',
        '# Approximate estimates', 'Tile, paint, concrete, excavation quantities and stair dimensions are estimates built on simplified assumptions and will differ from reality. Each result carries an “Approximate estimate” badge and its limits.',
        '# Geometry and architecture', 'These are not structural designs, load calculations or member sizing, and do not replace a licensed engineer. Do not rely on them for building or structure safety decisions.',
        '# Finance tools', 'General arithmetic only; not a financial service, loan offer or recommendation. The simple-interest formula is a learning formula; check whether it is consistent with your own religious rules or your country’s regulations.',
        '# Dates and units', 'Dates are Gregorian in your device’s time. Units such as the feddan differ between countries; the converter states the standard used.',
        '# Limits of liability', 'To the extent permitted by law, the site owner is not liable for damages resulting from reliance on results, without prejudice to any mandatory rights that cannot be waived.']
    },
    ip: {
      ar: [D, '# حقوق CALCORA', 'اسم CALCORA وشعار الرمز ∞ والتصميم والنصوص والشيفرة من إنتاج مالك المشروع، وجميع الحقوق محفوظة له ما لم يحدد ترخيصاً آخر صراحةً.',
        '# أصول الطرف الثالث', '- لا تستخدم المنصة مكتبات برمجية خارجية ولا خطوطاً مضمّنة (تُستخدم خطوط نظام التشغيل).', '- الأيقونات مرسومة بأسلوب خطّي بسيط؛ ونورد إشعارات تراخيص Feather وLucide احتياطاً في ملف NOTICES.', '- رمز QR علامة مسجلة لشركة DENSO WAVE INCORPORATED، ومولّد الرمز هنا مكتوب محلياً وفق المواصفة المنشورة.', '- أسماء الأنظمة والمتصفحات (iPhone وAndroid وSafari وChrome وغيرها) تعود لأصحابها وتُذكر للتوضيح فقط.',
        '# الإبلاغ عن انتهاك', 'إن رأيت محتوى ينتهك حقاً لك أو لغيرك فراسلنا عبر صفحة التواصل والإبلاغ مع بيانات واضحة لنراجعه ونصحّحه.'],
      en: [E, '# CALCORA rights', 'The CALCORA name, the ∞ symbol logo, the design, texts and code are made by the project owner, who holds all rights unless another license is explicitly stated.',
        '# Third-party assets', '- The platform uses no external software libraries and no bundled fonts (operating-system fonts are used).', '- Icons are simple line drawings; as a precaution we list the Feather and Lucide license notices in the NOTICES file.', '- QR Code is a registered trademark of DENSO WAVE INCORPORATED; the generator here is written locally from the published specification.', '- Names of systems and browsers (iPhone, Android, Safari, Chrome, etc.) belong to their owners and are mentioned for clarity only.',
        '# Reporting an infringement', 'If you see content infringing your rights or anyone else’s, contact us through the Contact & Reporting page with clear details so we can review and correct it.']
    },
    contact: {
      ar: [D, '# التواصل والإبلاغ', 'يمكنك الإبلاغ عن مشكلة أو خطأ حسابي أو ثغرة أمنية أو انتهاك حقوق أو اقتراح.', '- أخطاء وملاحظات: افتح بلاغاً على مستودع المشروع في GitHub (الزر أدناه إن كان متاحاً).', '- الثغرات الأمنية: لا تنشر تفاصيل الاستغلال علناً؛ أبلغ مالك المستودع بشكل خاص أولاً.', '- لا ترسل بيانات شخصية أو حساسة في البلاغ.', 'قالب البلاغ يساعدك على كتابة وصف واضح.'],
      en: [E, '# Contact & reporting', 'You can report a problem, a calculation error, a security vulnerability, a rights infringement or a suggestion.', '- Bugs and feedback: open an issue on the project’s GitHub repository (the button below when available).', '- Security vulnerabilities: do not publish exploit details; report privately to the repository owner first.', '- Do not include personal or sensitive data in a report.', 'The report template helps you write a clear description.']
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
