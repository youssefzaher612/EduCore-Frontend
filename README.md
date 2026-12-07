# EduCore Website Frontend

This is a browser-based website built with React, TypeScript, and Vite. It includes a public landing page, a role-based sign-in preview, and dashboard pages for the EduCore roles. API, database, authentication, and AI connections are intentionally left as integration points.

Typed service modules matching the available EduCore Backend `/api/v1` contracts are in `src/services`. See `src/services/README.md` for backend setup, cookie/CSRF requirements, current branch compatibility, and UI workflows that need new backend endpoints before full live integration.

مشروع Frontend مستقل مبني بـ React وTypeScript وVite. ملفات المعاينة الأصلية محفوظة داخل مجلد prototype.

## التشغيل

متطلبات التشغيل: Node.js 20.19+، ومدير حزم npm. في بيئة المشروع الحالية، استخدم PowerShell وشغّل:

    .\run-dev.ps1

السكريبت يجهز الاعتماديات عند أول تشغيل، ثم يبدأ خادم Vite.

يفتح Vite المعاينة على http://localhost:5173.

## تنظيم المشروع

- src/pages: صفحة تسجيل الدخول، لوحات الأدوار، صفحات العمل، ومساعد الـAI.
- src/components: الهيكل العام ومكونات العناوين والإحصائيات.
- src/contexts: حالة المستخدم التجريبية.
- src/data: القوائم وبيانات العرض المحلية.
- src/services: نقطة تنظيم تكاملات الـAPI المستقبلية.
- src/styles: ألوان النظام والتخطيط وصفحات الـAI.

## بوابات المعاينة

من صفحة الدخول اختار مدير السنتر، المدرس، السكرتيرة، المعلم المستقل، أو الطالب. البيانات والحسابات داخل المشروع للتصميم والمعاينة فقط.

## صفحات الـAI

- الطالب: محادثة مذاكرة، اختيار ملفات للمعاينة، خطة أسبوعية، اختبار تدريبي، وتلميحات.
- المدرس والمعلم المستقل: مساعد للمحتوى، إعداد مسودة امتحان قابلة للمراجعة، ولوحة رؤى أداء.

النماذج والتفاعلات الحالية تعرض الواجهة ببيانات محلية. لا يوجد اتصال حالي بالـBackend أو قاعدة البيانات أو خدمة AI.

## التكامل لاحقًا

عناوين الخدمات موجودة كأمثلة في .env.example. فصل خدمات الربط موضح في src/services/README.md. خريطة التكامل تراعي أن هوية .NET وخدمة EduCore AI منفصلتان في المشروع.
