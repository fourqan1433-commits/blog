# مدونة طالب علم

لطف الله به وغفر له.

مدونة عربية ثابتة: المحتوى ملفات Markdown في هذا المستودع، وتُبنى بـ **Eleventy**، ويعمل البحث بـ **Pagefind**، ولوحة المشرف على `/admin` هي **Decap CMS** (الدخول بحساب GitHub)، والاستضافة على **Cloudflare Pages**.

---

## دليل التشغيل (مرة واحدة فقط)

الاستضافة: **Cloudflare Pages** المجانية. النشر ٥٠٠ مرة في الشهر، والزيارات بلا حد.
حدود يجب تذكّرها: أقصى حجم لأي ملف ٢٥ ميجابايت، ويُستحسن ألا يزيد المستودع كله على ١ جيجابايت (ملفات PDF الكبيرة ضعها على Google Drive وضع رابطها).

### ١) أنشئ الموقع على Cloudflare
1. سجّل في <https://dash.cloudflare.com/sign-up>.
2. من القائمة: **Compute (Workers & Pages)** ← **Create** ← تبويب **Pages** ← **Connect to Git**.
3. اربط GitHub واختر المستودع `blog`.
4. **Project name**: اكتب اسمًا بالإنجليزية (مثل `talebilm`)، فيصير الرابط `talebilm.pages.dev`.
5. **Framework preset**: None. **Build command**: `npm run build`. **Build output directory**: `_site`.
6. اضغط **Save and Deploy**.

### ٢) أنشئ مفتاح دخول لوحة المشرف على GitHub
1. افتح <https://github.com/settings/applications/new>.
2. **Application name**: `مدونة طالب علم`
3. **Homepage URL**: `https://talebilm.pages.dev` (رابط موقعك)
4. **Authorization callback URL**: `https://talebilm.pages.dev/api/callback`
5. اضغط **Register application**، ثم انسخ **Client ID**، واضغط **Generate a new client secret** وانسخه فورًا.

### ٣) ضع المفتاح في Cloudflare
1. في مشروعك على Cloudflare: **Settings** ← **Variables and Secrets** ← **Add**.
2. أضف `GITHUB_CLIENT_ID` وقيمته الـ Client ID.
3. أضف `GITHUB_CLIENT_SECRET` (نوع Secret) وقيمته الـ client secret.
4. من **Deployments** أعد النشر (**Retry deployment**).

### ٤) ادخل
افتح `https://talebilm.pages.dev/admin/` واضغط **Login with GitHub**.

### ٥) أعطِ صلاحية التعديل لغيرك
1. ينشئ الشخص حسابًا مجانيًا في GitHub.
2. في المستودع: **Settings** ← **Collaborators** ← **Add people** واكتب اسم مستخدمه.
3. يقبل الدعوة من بريده، ثم يدخل `/admin/` بحسابه. ولسحب الصلاحية احذفه من القائمة نفسها.
الزوار يقرؤون فقط.

### ٦) عدّاد الزيارات (مجاني)
في مشروعك على Cloudflare: **Metrics** ← **Web Analytics** ← **Enable**.

---

## الاستعمال اليومي (من لوحة المشرف)
- **مقالات / بحوث / رسائل**: زر **New** لإضافة، واضغط العنصر لتعديله، و**Delete** لحذفه.
- **صورة الغلاف** و**ملف PDF**: ارفعها من الحقل نفسه، وتُحفظ في `src/uploads`.
- **رقم الترتيب**: ضع `1` لما تريده أولًا، و`2` لما بعده… واترك الحقل فارغًا ليُرتَّب بالتاريخ (الأحدث أولًا).
- **مسودة**: ضع علامة عليها فلا يراها الزوار.
- **التصنيفات**: اكتبها مفصولة بفاصلة، مثل: `فقه, عقيدة`.
- **صفحات ← عني** لتعديل صفحة التعريف، و**إعدادات المدونة** لتغيير الاسم والعبارة وأسماء الأقسام.
- كل حفظ يُحدّث الموقع تلقائيًا خلال دقيقة أو اثنتين.

---

## لـ Claude: التعديل المباشر عبر GitHub
- المحتوى: `src/articles/*.md` و`src/research/*.md` و`src/letters/*.md` و`src/about.md`.
- بيانات كل ملف في رأسه (front matter): `title`, `date`, `summary`, `categories` (قائمة), `cover`, `attachment`, `attachmentTitle`, `order`, `draft`.
- **الترتيب**: الحقل `order` (الأصغر أولًا)، وما ليس له `order` يُرتَّب بالتاريخ تنازليًا. المنطق في `eleventy.config.js` (الدالة `sortItems`).
- **استبدال عبارة في كل المدونة**: ابحث واستبدل في `src/**/*.md` (وفي `src/_data/site.json` إن لزم)، ثم commit و push إلى `main`؛ Cloudflare يعيد البناء تلقائيًا.
- اسم المدونة والعبارة وأسماء الأقسام: `src/_data/site.json`.
- الألوان والخطوط: أعلى `src/css/style.css` (المتغيرات في `:root`).
- لوحة المشرف: `src/admin/config.yml`، وتسجيل الدخول: `functions/api/`.
- تشغيل محلي: `npm install` ثم `npm start`، والبناء الكامل مع فهرس البحث: `npm run build`.
