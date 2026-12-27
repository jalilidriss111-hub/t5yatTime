تخياط تايم - نسخة الآيفون (iOS 15 فما فوق)

ملف IPA ما يتبناش غير على نظام Apple، بصح تقدر تبنيه باطل من الهاتف بـ GitHub:

1. دير حساب في github.com وأنشئ Repository جديد (خليه Private إذا حبيت).
2. اضغط Add file ثم Upload files، وارفع الملف T5yatTime-iOS.zip كيما هو (بلا ما تفكو) ثم Commit changes.
3. اضغط Add file ثم Create new file، واكتب في الاسم بالضبط:
   .github/workflows/ipa.yml
   وانسخ فيه محتوى الملف ipa.yml (تلقاه داخل هذا الـ zip) ثم Commit changes.
4. روح لتبويب Actions واستنى حتى تخرج العلامة الخضراء (دقائق قليلة).
5. ادخل للعملية، وفي الأسفل (Artifacts) حمّل T5yatTime-IPA وفكو: تلقا T5yatTime-unsigned.ipa
6. افتحو بـ Ksign، وقّعو بالشهادة تاعك وثبّتو.

ملاحظات:
- إذا خرجت العلامة حمراء، صوّر الخطأ وابعتهولي.
- ملي تكون عندك نسخة جديدة من اللعبة: ارفع الـ zip الجديد بنفس الاسم وتتبنى وحدها.
- إذا عندك Mac: شغّل الأمر bash build.sh مباشرة.
- بعض موديلات السيارات (E50 و Tiguan) رخصتها غير تجارية (CC BY-NC-SA)، شوف CREDITS.txt.
