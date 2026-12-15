/*
===============================================================================
             دليل إدارة محتوى منصة الحاسب الآلي - أهم ملف للمستخدم
===============================================================================
مكان إضافة المحتوى في هذا الملف (js/content.js):
- العناصر المنفردة والملفات والاختبارات: window.PLATFORM_CONTENT = [
- الكورسات وقوائم التشغيل: window.PLATFORM_COURSES = [ (انظر القسم الأخير).

الأنواع المدعومة:
  powerpoint = عرض PowerPoint | word = مستند Word | pdf = ملف PDF
  video = فيديو | exam = اختبار | survey = استبيان | report = تقرير
  website = موقع | project = مشروع | link = رابط مفيد

حقول كل عنصر:
  id          معرف فريد لا يتكرر، مثل video-002 أو ppt-051.
  title       اسم المحتوى الظاهر للطلاب.
  type        نوع المحتوى من القائمة أعلاه.
  url         رابط الملف أو الفيديو أو الاختبار.
  previewUrl  رابط PDF للمعاينة (اختياري، ويفضل للعروض وملفات Word).
  thumbnail   صورة غلاف اختيارية.
  description وصف المحتوى.
  category    اسم التصنيف.
  date        التاريخ بصيغة YYYY-MM-DD.
  tags        كلمات مفتاحية للبحث.

طريقة الإضافة: انسخ كائناً { ... } كاملاً من الأمثلة، والصقه قبل ]; الأخير،
وضع فاصلة بعد العنصر السابق. لا تكرر id. احفظ الملف ثم حدّث الصفحة.

التوسّع: لا يوجد حد أقصى مبرمج في المنصة لعدد العناصر؛ يمكن إضافة 50 أو 500
فيديو، وأكثر من 50 أو 500 عرض، وكذلك مستندات واختبارات وروابط. كل عنصر له
كائن مستقل داخل المصفوفة. البطاقات والعدادات والبحث تتحدث تلقائياً.
لا نضيف روابط وهمية لملء القائمة؛ استخدم روابطك الحقيقية أو ملفاتك المستضافة.

قالب فيديو:
{
  id: "video-002",
  title: "عنوان المحاضرة الثانية",
  type: "video",
  url: "content/video/lecture-2.mp4",
  description: "شرح المحاضرة الثانية.",
  category: "محاضرات الفيديو",
  date: "2026-12-15",
  tags: ["محاضرة 2", "شرح"]
}

قالب عرض PowerPoint:
{
  id: "ppt-002",
  title: "عنوان العرض الثاني",
  type: "powerpoint",
  url: "content/powerpoint/lecture-2.pptx",
  previewUrl: "content/office-previews/lecture-2-preview.pdf",
  description: "عرض المحاضرة الثانية.",
  category: "العروض التقديمية",
  date: "2026-12-15",
  tags: ["عرض", "محاضرة 2"]
}

قالب اختبار:
{
  id: "exam-002",
  title: "اختبار الفصل الثاني",
  type: "exam",
  url: "https://forms.gle/ضع-رابط-النموذج",
  description: "اختبار تدريبي على الفصل الثاني.",
  category: "الاختبارات",
  date: "2026-12-15",
  tags: ["اختبار", "الفصل الثاني"]
}

قالب Word أو PDF:
{
  id: "word-002",
  title: "مذكرة الفصل الثاني",
  type: "word",
  url: "content/word/chapter-2.docx",
  previewUrl: "content/office-previews/chapter-2.pdf",
  description: "مذكرة شرح الفصل الثاني.",
  category: "المذكرات",
  date: "2026-12-15",
  tags: ["مذكرة", "الفصل الثاني"]
}

قالب رابط أو موقع أو مشروع: استخدم type بالقيمة المناسبة وغيّر url والعنوان.
ملاحظة: هذه نسخة Front-End؛ لا تحفظ درجات الطلاب مركزياً ولا تستقبل إجابات
الاختبارات في قاعدة بيانات إلا عند إضافة Backend أو خدمة نماذج خارجية.
===============================================================================
*/
window.PLATFORM_CONTENT = [
  // ترتيب كتب البرمجة داخل المكتبة: HTML ثم CSS ثم JavaScript ثم React، وبعدها أدوات الويب والبرمجة وقواعد البيانات والشبكات.
  {
        "id": "book-html5-reference",
        "title": "مرجع HTML5",
        "type": "pdf",
        "url": "content/pdf/programming/Html (1).pdf",
        "thumbnail": "assets/images/books/html5-reference.svg",
        "description": "مرجع وورقة مساعدة للغة HTML5 تعرض الوسوم والعناصر الأساسية المستخدمة في بناء صفحات الويب.",
        "category": "تطوير الويب",
        "date": "2026-12-15",
        "tags": [
          "HTML",
          "HTML5",
          "تطوير الويب"
        ]
      },
  {
        "id": "book-css-summary",
        "title": "ملخص CSS",
        "type": "pdf",
        "url": "content/pdf/programming/css_summary.pdf",
        "thumbnail": "assets/images/books/css-summary.svg",
        "description": "ملخص تعليمي منظم للغة CSS يساعد على مراجعة قواعد تنسيق صفحات الويب وخصائص التصميم.",
        "category": "تطوير الويب",
        "date": "2026-12-15",
        "tags": [
          "CSS",
          "تطوير الويب",
          "Front-End"
        ]
      },
  {
        "id": "book-javascript-summary",
        "title": "ملخص JavaScript",
        "type": "pdf",
        "url": "content/pdf/programming/javascript_summary.pdf",
        "thumbnail": "assets/images/books/javascript-summary.svg",
        "description": "ملخص منظم للغة JavaScript لمراجعة أساسيات اللغة ومفاهيم كتابة الأكواد التفاعلية.",
        "category": "تطوير الويب",
        "date": "2026-12-15",
        "tags": [
          "JavaScript",
          "JS",
          "برمجة الويب"
        ]
      },
  {
        "id": "book-react-summary",
        "title": "ملخص React JS",
        "type": "pdf",
        "url": "content/pdf/programming/reactjs_summary.pdf",
        "thumbnail": "assets/images/books/react-summary.svg",
        "description": "ملخص تعليمي لمكتبة React JS ومفاهيم بناء واجهات المستخدم التفاعلية.",
        "category": "تطوير الويب",
        "date": "2026-12-15",
        "tags": [
          "React",
          "React JS",
          "Frontend"
        ]
      },
  {
        "id": "book-nodejs-summary",
        "title": "ملخص Node.js",
        "type": "pdf",
        "url": "content/pdf/programming/nodejs_summary.pdf",
        "thumbnail": "assets/images/books/nodejs-summary.svg",
        "description": "ملخص تعليمي لمراجعة Node.js واستخدام JavaScript في تشغيل تطبيقات وخدمات جانب الخادم.",
        "category": "تطوير الويب",
        "date": "2026-12-15",
        "tags": [
          "Node.js",
          "JavaScript",
          "Backend"
        ]
      },
  {
        "id": "book-php-summary",
        "title": "ملخص PHP",
        "type": "pdf",
        "url": "content/pdf/programming/php_summary.pdf",
        "thumbnail": "assets/images/books/php-summary.svg",
        "description": "ملخص منظم للغة PHP ومفاهيمها الأساسية في برمجة تطبيقات الويب من جانب الخادم.",
        "category": "تطوير الويب",
        "date": "2026-12-15",
        "tags": [
          "PHP",
          "Backend",
          "Web"
        ]
      },
  {
        "id": "book-sql-commands",
        "title": "أهم 20 أمر SQL مع الشرح والأمثلة",
        "type": "pdf",
        "url": "content/pdf/programming/🧱 أهم أوامر SQL مع شرح مفصل ومبسط.pdf",
        "thumbnail": "assets/images/books/sql-commands.svg",
        "description": "شرح مبسط لأهم أوامر SQL مدعوم بالأمثلة، للمساعدة في كتابة الاستعلامات والتعامل مع قواعد البيانات.",
        "category": "قواعد البيانات",
        "date": "2026-12-15",
        "tags": [
          "SQL",
          "قواعد البيانات",
          "Queries"
        ]
      },
  {
        "id": "book-entity-framework-unit3",
        "title": "Entity Framework - الوحدة الثالثة",
        "type": "pdf",
        "url": "content/pdf/programming/Unit3(Entity Framework) - Tagged.pdf",
        "thumbnail": "assets/images/books/entity-framework-unit3.svg",
        "description": "مادة تعليمية عن Entity Framework وتطوير تطبيق ويب يعتمد على البيانات باستخدام نمط Model-View-Controller والعمل مع قواعد البيانات.",
        "category": "قواعد البيانات وتطوير التطبيقات",
        "date": "2026-12-15",
        "tags": [
          "Entity Framework",
          "MVC",
          "Database",
          "C#"
        ]
      },
  {
        "id": "book-python-summary",
        "title": "ملخص لغة Python",
        "type": "pdf",
        "url": "content/pdf/programming/python.pdf",
        "thumbnail": "assets/images/books/python-summary.svg",
        "description": "ملخص لمراجعة لغة Python وأساسيات كتابة البرامج باستخدامها.",
        "category": "لغات البرمجة",
        "date": "2026-12-15",
        "tags": [
          "Python",
          "بايثون",
          "Programming"
        ]
      },
  {
        "id": "book-c-summary",
        "title": "ملخص لغة C",
        "type": "pdf",
        "url": "content/pdf/programming/c_summary.pdf",
        "thumbnail": "assets/images/books/c-summary.svg",
        "description": "دليل مختصر ومنظم لمراجعة لغة C ومفاهيمها الأساسية وأمثلة البرمجة بها.",
        "category": "لغات البرمجة",
        "date": "2026-12-15",
        "tags": [
          "C",
          "لغة C",
          "Programming"
        ]
      },
  {
        "id": "book-java-summary",
        "title": "ملخص لغة Java",
        "type": "pdf",
        "url": "content/pdf/programming/java_summary.pdf",
        "thumbnail": "assets/images/books/java-summary.svg",
        "description": "ملخص تعليمي للغة Java يغطي أساسياتها ومفاهيمها الرئيسية للمراجعة والتعلم.",
        "category": "لغات البرمجة",
        "date": "2026-12-15",
        "tags": [
          "Java",
          "OOP",
          "Programming"
        ]
      },
  {
        "id": "book-linux-commands",
        "title": "أساسيات أوامر Linux",
        "type": "pdf",
        "url": "content/pdf/programming/أساسيات أوامر linux.pdf",
        "thumbnail": "assets/images/books/linux-commands.svg",
        "description": "مرجع لأهم أوامر Linux التي يحتاجها المتعلم للتعامل مع الطرفية وتنفيذ المهام الأساسية.",
        "category": "أنظمة التشغيل والأوامر",
        "date": "2026-12-15",
        "tags": [
          "Linux",
          "Terminal",
          "أوامر"
        ]
      },
  {
        "id": "book-network-fundamentals",
        "title": "Network Fundamentals - أساسيات الشبكات",
        "type": "pdf",
        "url": "content/pdf/programming/Network Fundamental 2nd Edition .pdf",
        "thumbnail": "assets/images/books/network-fundamentals.svg",
        "description": "مرجع في أساسيات شبكات الحاسب، مناسب للتعرف على مفاهيم الشبكات ومكوناتها ومبادئ الاتصال.",
        "category": "الشبكات وCCNA",
        "date": "2026-12-15",
        "tags": [
          "Network Fundamentals",
          "شبكات",
          "Networking"
        ]
      },
  {
        "id": "book-ccna-part-1",
        "title": "CCNA Part 1 - الجزء الأول",
        "type": "pdf",
        "url": "content/pdf/programming/CCNA Part 1 free.pdf",
        "thumbnail": "assets/images/books/ccna-part-1.svg",
        "description": "مرجع تدريبي في الجزء الأول من موضوعات CCNA، مناسب للمراجعة والتعرّف على أساسيات الشبكات ومفاهيمها.",
        "category": "الشبكات وCCNA",
        "date": "2026-12-15",
        "tags": [
          "CCNA",
          "شبكات",
          "Networking",
          "Cisco"
        ]
      },
  {
        "id": "book-ccna-practical-lab",
        "title": "CCNA Practical Lab - الإصدار الثالث",
        "type": "pdf",
        "url": "content/pdf/programming/CCNA Practical Lab 3rd Edition .pdf",
        "thumbnail": "assets/images/books/ccna-practical-lab.svg",
        "description": "دليل عملي لمعامل وتطبيقات CCNA، يركز على التدريب العملي على إعدادات الشبكات وتجاربها.",
        "category": "الشبكات وCCNA",
        "date": "2026-12-15",
        "tags": [
          "CCNA",
          "Practical Lab",
          "معامل الشبكات"
        ]
      },

  {
    id: "website-python-learning",
    title: "منصة تعلم Python",
    type: "website",
    url: "https://mohammedeee565-bit.github.io/py/",
    thumbnail: "assets/images/site-python.svg",
    openInNewTab: true,
    description: "موقع تعليمي لتعلم لغة Python ومفاهيم البرمجة من خلال محتوى تدريبي رقمي. يفتح في تبويب مستقل بالمتصفح.",
    category: "تعليم البرمجة",
    date: "2026-12-15",
    tags: ["Python", "بايثون", "برمجة", "موقع خارجي"]
  },
  {
    id: "website-access-database",
    title: "منصة Microsoft Access وقواعد البيانات",
    type: "website",
    url: "https://mohammedeee565-bit.github.io/Microsoft-Access-Database/",
    thumbnail: "assets/images/site-access.svg",
    openInNewTab: true,
    description: "مصدر تعليمي متخصص في Microsoft Access ومفاهيم إنشاء قواعد البيانات وإدارتها. يفتح خارج المنصة في تبويب جديد.",
    category: "قواعد البيانات",
    date: "2026-12-15",
    tags: ["Microsoft Access", "قواعد البيانات", "جداول", "نماذج"]
  },
  {
    id: "website-learning-466745",
    title: "منصة تعليمية رقمية 466745",
    type: "website",
    url: "https://mohammedeee565-bit.github.io/466745/",
    thumbnail: "assets/images/site-learning.svg",
    openInNewTab: true,
    description: "رابط إلى منصة تعليمية إضافية ضمن مصادر المنصة. الوصف الموضوعي التفصيلي قيد التحقق من محتوى الصفحة المنشورة.",
    category: "منصات تعليمية",
    date: "2026-12-15",
    tags: ["منصة تعليمية", "مصدر خارجي", "تعلم رقمي"]
  },
  {
    id: "website-digital-culture-2025-2026",
    title: "منصة الثقافة الرقمية والتحول الرقمي 2025–2026",
    type: "website",
    url: "https://mohammedeee565-bit.github.io/2025-2026-MO/",
    thumbnail: "assets/images/site-digital-culture.svg",
    openInNewTab: true,
    description: "منصة مرتبطة بموضوعات الثقافة الرقمية والتحول الرقمي للعام الدراسي 2025–2026، وفق تصنيف المصدر المرسل.",
    category: "الثقافة الرقمية والتحول الرقمي",
    date: "2026-12-15",
    tags: ["ثقافة رقمية", "تحول رقمي", "2025-2026"]
  },
  {
    id: "website-information-systems-databases",
    title: "منصة نظم المعلومات وقواعد البيانات",
    type: "website",
    url: "https://mohammedeee565-bit.github.io/-Information-Systems-and-Databases-/",
    thumbnail: "assets/images/site-information-systems.svg",
    openInNewTab: true,
    description: "مصدر تعليمي في مجال نظم المعلومات وقواعد البيانات، مضاف إلى مكتبة الروابط ليفتح مباشرة في المتصفح.",
    category: "نظم المعلومات وقواعد البيانات",
    date: "2026-12-15",
    tags: ["نظم المعلومات", "قواعد البيانات", "Information Systems"]
  },
  {
    id: "website-learning-11",
    title: "منصة تعليمية إضافية 11",
    type: "website",
    url: "https://mohammedeee565-bit.github.io/-11/",
    thumbnail: "assets/images/site-resource-11.svg",
    openInNewTab: true,
    description: "رابط تعليمي إضافي من المواقع المرسلة. سيُضبط الاسم والوصف حسب محتوى الصفحة عند إتاحتها للفحص.",
    category: "مصادر تعليمية خارجية",
    date: "2026-12-15",
    tags: ["موقع تعليمي", "مصدر خارجي", "منصة"]
  },
  {
    id: "ppt-digital-transformation-education",
    title: "تقنيات التحول الرقمي في التعليم",
    type: "powerpoint",
    url: "content/powerpoint/digital-transformation-in-education.pptx",
    description: "عرض تقديمي من 18 شريحة يتناول مفهوم التحول الرقمي في التعليم، وأبرز التقنيات الرقمية وتطبيقاتها ومزاياها وتحدياتها.",
    category: "العروض التقديمية",
    date: "2026-12-16",
    tags: ["PowerPoint", "التحول الرقمي", "التعليم", "التقنيات الرقمية"]
  },
  {
    id: "ppt-programming-educational",
    title: "البرمجة التعليمية",
    type: "powerpoint",
    url: "content/powerpoint/programming-educational.pptx",
    description: "عرض تقديمي من 27 شريحة بعنوان البرمجة التعليمية، يتضمن مدخلاً إلى مجالات البرمجة وتطبيقاتها التعليمية.",
    category: "العروض التقديمية",
    date: "2026-12-16",
    tags: ["PowerPoint", "البرمجة التعليمية", "البرمجة", "تطوير الويب"]
  },
  {
    id: "ppt-algorithms",
    title: "الخوارزميات",
    type: "powerpoint",
    url: "content/powerpoint/algorithms.pptx",
    description: "عرض تقديمي من 29 شريحة يتناول مفهوم الخوارزميات وأهميتها وأنواعها وطرق تمثيلها وكيفية تعلمها.",
    category: "العروض التقديمية",
    date: "2026-12-16",
    tags: ["PowerPoint", "الخوارزميات", "البرمجة", "حل المشكلات"]
  },
  {
    id: "ppt-computer-introduction",
    title: "مقدمة في الحاسب الآلي",
    type: "powerpoint",
    url: "content/powerpoint/computer-introduction.pptx",
    description: "عرض تقديمي من 74 شريحة يقدم الحاسب الآلي ومكوناته المادية والبرمجية ووظائفها الأساسية.",
    category: "العروض التقديمية",
    date: "2026-12-16",
    tags: ["PowerPoint", "مقدمة الحاسب", "مكونات الحاسب", "Hardware", "Software"]
  }

];


/*
===============================================================================
  مكتبة الكورسات - هذا هو المكان الوحيد لإضافة كورس جديد إلى تبويب الفيديوهات
===============================================================================
  ترتيب العرض يتحكم به الرقم order؛ الرقم الأصغر يظهر أولاً.
  track: foundation = تأسيس | web = تطوير ويب | python = مسار Python | review = يحتاج مراجعة.
  playlistId هو الجزء الذي يأتي بعد list= في رابط قائمة YouTube.
  لا تكتب أسماء الدروس يدوياً؛ المنصة تجلب العناوين والترتيب والصور تلقائياً.
  يمكن إضافة عدد غير محدود عملياً من الكورسات عن طريق نسخ كائن وإضافة فاصلة.
  احرص على عدم تكرار playlistId.
*/
window.PLATFORM_COURSES = [
  {
    id: 'course-cs50-ar', order: 1, track: 'foundation', level: 'تأسيسي',
    title: 'CS50 بالعربي – مدخل علوم الحاسب والبرمجة',
    playlistId: 'PLknwEmKsW8OvMsFbU9zo8oJCprAsgc4LO', coverVideoId: 'pSc6RGEBLAQ',
    instructor: 'عبدالرحمن جمال',
    description: 'منهج تأسيسي شامل يبدأ بمفاهيم علوم الحاسب والخوارزميات، ثم ينتقل إلى البرمجة وموضوعات مثل C وPython وSQL وتطوير الويب.',
    tags: ['CS50', 'علوم الحاسب', 'خوارزميات', 'تأسيس']
  },
  {
    id: 'course-html-ar', order: 2, track: 'web', level: 'تطوير الويب',
    title: 'HTML – بناء هيكل صفحات الويب',
    playlistId: 'PLknwEmKsW8OtLRQPTLms79499meY2D6ij',
    instructor: 'عبدالرحمن جمال',
    description: 'تعلم لغة HTML والعناصر الأساسية لبناء صفحات الويب وتنظيم المحتوى والروابط والصور والنماذج.',
    tags: ['HTML', 'تطوير الويب', 'أساسيات']
  },
  {
    id: 'course-css-ar', order: 3, track: 'web', level: 'تطوير الويب',
    title: 'CSS – تنسيق وتصميم صفحات الويب',
    playlistId: 'PLknwEmKsW8Os7rKViMCL8x6irVJT7McSS',
    instructor: 'عبدالرحمن جمال',
    description: 'تعلم تنسيق عناصر HTML والتحكم في الألوان والخطوط والتخطيطات وبناء واجهات ويب متناسقة.',
    tags: ['CSS', 'تصميم الويب', 'واجهات']
  },
  {
    id: 'course-javascript-ar', order: 4, track: 'web', level: 'تطوير الويب',
    title: 'JavaScript – أساسيات البرمجة والتفاعل',
    playlistId: 'PLknwEmKsW8OuTqUDaFRBiAViDZ5uI3VcE', coverVideoId: 'PWuTLTFMtYw',
    instructor: 'عبدالرحمن جمال',
    description: 'كورس JavaScript شامل يبدأ من كتابة أول كود ويمتد إلى مفاهيم اللغة والتطبيقات العملية.',
    tags: ['JavaScript', 'برمجة الويب', 'تفاعل']
  },
  {
    id: 'course-bootstrap-ar', order: 6, track: 'web', level: 'تطوير الويب',
    title: 'Bootstrap – تصميم واجهات متجاوبة',
    playlistId: 'PLknwEmKsW8OscL9GvjxwL7RYbcwwdIitk', coverVideoId: 'R50HZWpwsos',
    instructor: 'عبدالرحمن جمال',
    description: 'التعرف على إطار Bootstrap واستخدام مكوناته ونظام الشبكات لبناء صفحات متجاوبة بسرعة.',
    tags: ['Bootstrap', 'CSS', 'Responsive']
  },
  {
    id: 'course-js-crud-ar', order: 7, track: 'web', level: 'تطبيق عملي',
    title: 'مشروع JavaScript – عمليات CRUD وإدارة المنتجات',
    playlistId: 'PLknwEmKsW8Os2kzf3qjR34Z5FS8-pDoLN', coverVideoId: 'qz5elnjrnDk',
    instructor: 'عبدالرحمن جمال',
    description: 'تطبيق عملي على إنشاء البيانات وعرضها وتعديلها وحذفها من خلال مشروع إدارة منتجات باستخدام JavaScript.',
    tags: ['JavaScript', 'CRUD', 'مشروع عملي']
  },
  {
    id: 'course-python-basics-ar', order: 8, track: 'python', level: 'Python',
    title: 'Python – كورس بايثون للمبتدئين',
    playlistId: 'PLknwEmKsW8OsG8dnisr_-2WGyx7lpgGEE', coverVideoId: 'Lm6irXWjWIo',
    instructor: 'عبدالرحمن جمال',
    description: 'مدخل إلى لغة Python للمبتدئين، مع بناء أساس برمجي يمكن الانتقال منه إلى التطبيقات والمكتبات.',
    tags: ['Python', 'بايثون', 'مبتدئين']
  },
  {
    id: 'course-python-sqlite-ar', order: 9, track: 'python', level: 'قواعد البيانات',
    title: 'Python SQLite – قواعد البيانات باستخدام بايثون',
    playlistId: 'PLknwEmKsW8OveN7SrZN5QjwyXLBzUDkJB', coverVideoId: 'Gtl35O5qU9U',
    instructor: 'عبدالرحمن جمال',
    description: 'التعامل مع قواعد البيانات SQLite من خلال Python، وربط التطبيقات بتخزين منظم للبيانات.',
    tags: ['Python', 'SQLite', 'قواعد البيانات']
  },
  {
    id: 'course-python-libraries-ar', order: 10, track: 'python', level: 'تطبيقات Python',
    title: 'مكتبات Python ومشروعات تطبيقية',
    playlistId: 'PLknwEmKsW8OtdjT8H_OZE1ENRN1meHa8k', coverVideoId: 'BrcoV0sZYMc',
    instructor: 'عبدالرحمن جمال',
    description: 'مجموعة شروحات عن مكتبات Python وتطبيقاتها من خلال مشروعات عملية.',
    tags: ['Python', 'مكتبات', 'مشروعات']
  },
  {
    id: 'course-django-ar', order: 11, track: 'python', level: 'تطوير الويب الخلفي',
    title: 'Django – تطوير تطبيقات الويب باستخدام Python',
    playlistId: 'PLknwEmKsW8OtK_n48UOuYGxJPbSFrICxm', coverVideoId: 'UPFKAG9rYOE',
    instructor: 'عبدالرحمن جمال',
    description: 'تعلم إطار Django لبناء تطبيقات ويب باستخدام Python، من التعرف على الإطار إلى التعامل مع المشروع ولوحة الإدارة.',
    tags: ['Django', 'Python', 'Backend']
  },
  {
    id: 'course-react-ar', order: 5, track: 'web', level: 'مكتبات وأطر JavaScript',
    title: 'React JS – كورس رياكت كامل بالعربي',
    playlistId: 'PLaC7IVwu2bhw', coverVideoId: 'RFUt2BIwqcM',
    instructor: 'عبدالرحمن جمال',
    description: 'الانتقال من JavaScript إلى بناء واجهات تفاعلية باستخدام React، مع شرح Components وJSX وProps وState وHooks والتعامل مع APIs ومشروعات تطبيقية.',
    tags: ['React', 'React JS', 'JavaScript', 'Frontend', 'Hooks']
  }
];
