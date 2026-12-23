# GELATO — التجربة مع صديقك

## 1) Supabase (مشروع مجاني)
1. أنشئ مشروعا في supabase.com.
2. SQL Editor: الصق محتوى schema.sql واضغط Run.
3. Authentication: عطّل تسجيل المستخدمين الجدد (Allow new users to sign up)، ثم أنشئ مستخدما للمدير من Users > Add user.
4. انسخ UID المستخدم ونفّذ: insert into managers values ('ضع-UID-هنا');
5. من إعدادات API انسخ Project URL والمفتاح anon/publishable وضعهما في config.js.

## 2) GitHub Pages
1. أنشئ مستودعا عاما وارفع كل الملفات في جذره.
2. Settings > Pages > Deploy from a branch > main > /(root).

## 3) التجربة
- صديقك (الزبون): https://USERNAME.github.io/REPO/
- أنت (المدير): https://USERNAME.github.io/REPO/admin.html
اضغط "دخول" قبل وصول الطلب حتى يعمل صوت التنبيه.

## تجربة محلية بدون Supabase
اترك config.js فارغا وافتح index.html و admin.html في نفس المتصفح (PIN: 1234).
localStorage لا يزامن بين جهازين.
