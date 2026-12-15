مجلد مستندات Word الأصلية
===============================
ضع ملفات .docx أو .doc الحقيقية هنا.
مثال: content/word/notes-01.docx

أضفها إلى js/content.js داخل PLATFORM_CONTENT بهذا الشكل:
{
  id: "word-notes-01",
  title: "عنوان المستند",
  type: "word",
  url: "content/word/notes-01.docx",
  previewUrl: "content/office-previews/notes-01.pdf",
  thumbnail: "assets/images/اسم-غلاف-المستند.svg",
  description: "وصف صحيح للمستند.",
  category: "مستندات Word",
  date: "2026-12-15",
  tags: ["Word", "مذكرة"]
}

إذا لم تتوفر نسخة PDF للمعاينة، احذف سطر previewUrl. احتفظ دائماً بملف Word الأصلي.
