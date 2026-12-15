/*
 * منطق واجهة منصة الحاسب الآلي.
 * مسؤول عن البطاقات والتنقل والبحث والإحصائيات والثيمات.
 * لا تضف المحتوى هنا؛ أضفه في js/content.js فقط.
 */
(function () {
  // قراءة قائمة العناصر التي جهزناها في content.js؛ كل عنصر يتحول تلقائياً إلى بطاقة.
  const content = Array.isArray(window.PLATFORM_CONTENT) ? window.PLATFORM_CONTENT : [];
  // بيانات الكورسات منفصلة عن عناصر الفيديو الفردية؛ تتم إدارتها في content.js.
  const courses = Array.isArray(window.PLATFORM_COURSES) ? [...window.PLATFORM_COURSES].sort((a, b) => a.order - b.order) : [];
  const courseMetadata = new Map();
  const themes = Array.isArray(window.PLATFORM_THEMES) ? window.PLATFORM_THEMES : [];
  // حالة الواجهة: الصفحة والمرشحات والبحث والثيم والوضع النهاري/الليلي.
  const state = {
    page: 'home', fileFilter: 'all', assessmentFilter: 'exam', libraryFilter: 'all', search: '', themeId: 'indigo', mode: 'light',
    videoMode: 'courses', courseTrack: 'all', activeCourseId: null, courseLoadStarted: false
  };
  const pageTitles = { home: 'الرئيسية', files: 'الملفات التعليمية', videos: 'الفيديوهات', assessments: 'الاختبارات والتقييم', library: 'الروابط والمشروعات', settings: 'الإعدادات والمظهر' };
  const typeLabels = { powerpoint: 'PowerPoint', word: 'Word', pdf: 'PDF', video: 'فيديو', exam: 'اختبار', survey: 'استبيان', report: 'تقرير', website: 'موقع', project: 'مشروع', link: 'رابط' };
  const typeIcons = { powerpoint: 'presentation', word: 'file-text', pdf: 'file-pdf', video: 'play-circle', exam: 'clipboard-check', survey: 'list-checks', report: 'chart-column', website: 'globe', project: 'workflow', link: 'link' };
  const coverClasses = { powerpoint: 'cover-ppt', word: 'cover-word', pdf: 'cover-pdf', video: 'cover-video', exam: 'cover-exam', survey: 'cover-survey', report: 'cover-report', website: 'cover-website', project: 'cover-project', link: 'cover-link' };
  const coverWords = { powerpoint: 'PRESENTATION', word: 'DOCUMENT', pdf: 'PDF LIBRARY', video: 'LEARNING VIDEO', exam: 'ASSESSMENT', survey: 'SURVEY', report: 'REPORT', website: 'WEB RESOURCE', project: 'PROJECT SPACE', link: 'USEFUL LINK' };

  // اختصارات للوصول إلى عنصر واحد أو عدة عناصر من صفحة HTML.
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const appShell = $('.app-shell');
  // تنقية النصوص قبل إدخالها إلى HTML لمنع تفسيرها كأكواد.
  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  // تحويل كود اللون HEX إلى RGB لاستخدامه في تأثيرات CSS.
  const hexRgb = hex => {
    const clean = String(hex).replace('#', '');
    const normalized = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
    const number = parseInt(normalized, 16);
    return `${(number >> 16) & 255},${(number >> 8) & 255},${number & 255}`;
  };
  // رفض الروابط الخطرة قبل استخدامها في الصفحة.
  const safeHref = url => {
    if (typeof url !== 'string' || !url.trim() || /^(javascript|data|vbscript):/i.test(url.trim())) return '';
    return url.trim();
  };
  // تنسيق التاريخ باللغة العربية.
  const formatDate = value => {
    if (!value) return 'محتوى تعليمي';
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return 'محتوى تعليمي';
    return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  };
  // حساب عدد العناصر من نوع محدد مثل الفيديو أو الاختبار.
  const countType = type => content.filter(item => item.type === type).length;
  // إجمالي الفيديوهات = الدروس الفعلية في الكورسات + الفيديوهات المنفردة المضافة يدوياً.
  const countVideos = () => countType('video') + courses.reduce((sum, course) => { const data = courseMetadata.get(course.id); return sum + (data ? (data.uniqueVideos || data.videos || []).length : 0); }, 0);
  // جمع عروض PowerPoint ومستندات Word وملفات PDF.
  const files = () => content.filter(item => ['powerpoint', 'word', 'pdf'].includes(item.type));
  // جمع الاختبارات والاستبيانات والتقارير.
  const assessments = () => content.filter(item => ['exam', 'survey', 'report'].includes(item.type));
  // جمع المواقع والمشروعات والروابط المفيدة.
  const libraryItems = () => content.filter(item => ['website', 'project', 'link'].includes(item.type));
  // ترتيب المحتوى من الأحدث إلى الأقدم.
  const sortedContent = list => [...list].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));

  // إنشاء أيقونة Lucide بالاسم المطلوب.
  function icon(name) {
    if (name === 'file-pdf') return '<svg class="pdf-custom-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M11 3h18l10 10v29a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" fill="#fff" stroke="#d83b45" stroke-width="2.5"/><path d="M29 3v10h10" fill="#fbdadd" stroke="#d83b45" stroke-width="2.5"/><path d="M8 24h31v13H8z" fill="#d83b45"/><text x="23.5" y="33.5" text-anchor="middle" font-size="9" font-weight="900" font-family="Arial,sans-serif" fill="#fff">PDF</text></svg>';
    return `<i data-lucide="${name}"></i>`;
  }
  // إعادة تهيئة الأيقونات بعد تحديث عناصر HTML.
  function refreshIcons() { if (window.lucide?.createIcons) window.lucide.createIcons(); }

  // إظهار رسالة مؤقتة لتأكيد الإجراء أو عرض تنبيه.
  function showToast(message, iconName = 'check-circle-2') {
    const region = $('#toastRegion');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `${icon(iconName)}<span>${escapeHTML(message)}</span>`;
    region.appendChild(toast);
    refreshIcons();
    window.setTimeout(() => toast.remove(), 2900);
  }

  // تغيير الصفحة المفتوحة وتحديث القائمة والعنوان ومحتوى الصفحة.
  function setPage(page) {
    if (!pageTitles[page]) return;
    state.page = page;
    $$('.page-section').forEach(section => section.classList.toggle('active', section.id === `page-${page}`));
    $$('.nav-link[data-page]').forEach(button => button.classList.toggle('active', button.dataset.page === page));
    $('#currentPageTitle').textContent = pageTitles[page];
    closeMobileMenu();
    renderPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    $('#pageContent').focus({ preventScroll: true });
  }

  // جمع بيانات العنصر في نص واحد ليشملها البحث.
  function getSearchableText(item) {
    return [item.title, item.description, item.category, item.type, ...(item.tags || [])].join(' ').toLocaleLowerCase('ar');
  }
  // تصفية القائمة وفق عبارة البحث وترتيب النتائج.
  function applySearch(list) {
    const query = state.search.trim().toLocaleLowerCase('ar');
    return sortedContent(list).filter(item => !query || getSearchableText(item).includes(query));
  }

  // إنشاء بطاقة واحدة؛ يتغير شكلها تلقائياً حسب نوع المحتوى.
  function cardHTML(item) {
    const type = typeLabels[item.type] || 'محتوى';
    const className = coverClasses[item.type] || 'cover-link';
    const iconName = typeIcons[item.type] || 'file';
    const url = safeHref(item.url);
    const thumbnail = safeHref(item.thumbnail);
    const coverInside = thumbnail
      ? `<img class="card-thumbnail" src="${escapeHTML(thumbnail)}" alt="صورة توضيحية: ${escapeHTML(item.title || type)}" loading="lazy" onerror="this.remove()">`
      : `<div class="cover-icon">${icon(iconName)}</div><span class="cover-label">${coverWords[item.type] || 'LEARNING RESOURCE'}</span>`;
    return `<article class="content-card" data-card-id="${escapeHTML(item.id)}">
      <div class="card-cover ${className}">${coverInside}<span class="card-type-badge ${item.type === 'pdf' ? 'card-type-pdf' : ''}">${item.type === 'pdf' ? `${icon('file-pdf')}<span>PDF</span>` : escapeHTML(type)}</span></div>
      <div class="card-body">
        <div class="card-meta"><span>${escapeHTML(item.category || type)}</span><span class="meta-dot"></span><span>${escapeHTML(formatDate(item.date))}</span></div>
        <h3 class="card-title">${escapeHTML(item.title || 'محتوى بدون عنوان')}</h3>
        <p class="card-description">${escapeHTML(item.description || 'اضغط لفتح المحتوى ومعاينته داخل المنصة.')}</p>
        <div class="card-footer"><span class="card-category">${escapeHTML((item.tags || []).slice(0, 2).join(' • ') || 'من المكتبة التعليمية')}</span><button class="card-open" data-open-id="${escapeHTML(item.id)}">${item.type === 'video' ? 'شاهد الآن' : item.type === 'website' ? 'زيارة الموقع' : 'فتح المحتوى'} ${icon(item.type === 'website' ? 'external-link' : 'arrow-left')}</button></div>
      </div>
    </article>`;
  }

  // إنشاء رسالة مناسبة عندما لا توجد عناصر أو نتائج.
  function emptyHTML(title, text) {
    return `<div class="empty-state"><div class="empty-state-icon">${icon('search-x')}</div><h3>${escapeHTML(title)}</h3><p>${escapeHTML(text)}</p></div>`;
  }
  // رسم البطاقات داخل الحاوية المحددة أو عرض حالة فارغة.
  function renderCards(target, list, emptyTitle, emptyText) {
    const element = $(target);
    if (!element) return;
    element.innerHTML = list.length ? list.map(cardHTML).join('') : emptyHTML(emptyTitle, emptyText);
  }

  // تحديث إحصائيات الرئيسية والأعداد بجوار عناصر القائمة.
  function renderStats() {
    const stats = [
      { label: 'الملفات التعليمية', count: files().length, icon: 'folder-open', color: 'purple', trend: 'مستندات وعروض' },
      { label: 'الفيديوهات', count: countVideos(), icon: 'play-circle', color: 'blue', trend: 'شرح مرئي' },
      { label: 'الاختبارات والتقييم', count: assessments().length, icon: 'clipboard-check', color: 'red', trend: 'اختبارات واستبيانات' },
      { label: 'الروابط والمشروعات', count: libraryItems().length, icon: 'network', color: 'teal', trend: 'مصادر ومشروعات' }
    ];
    $('#statsGrid').innerHTML = stats.map(s => `<div class="stat-card"><div class="stat-top"><span class="stat-icon ${s.color}">${icon(s.icon)}</span><span class="stat-trend">${escapeHTML(s.trend)}</span></div><strong class="stat-value">${s.count.toLocaleString('ar-EG')}</strong><span class="stat-label">${escapeHTML(s.label)}</span></div>`).join('');
    $('#navFilesCount').textContent = files().length;
    $('#navVideosCount').textContent = countVideos();
    $('#navAssessmentsCount').textContent = assessments().length;
    $('#navLinksCount').textContent = libraryItems().length;
    $('#allFilesCount').textContent = files().length;
    $('#examCount').textContent = countType('exam');
    $('#surveyCount').textContent = countType('survey');
    $('#reportCount').textContent = countType('report');
  }

  // رسم لوحة البداية وأحدث العناصر والتصنيفات المختصرة.
  function renderHome() {
    renderStats();
    const searched = applySearch(content);
    const recent = state.search.trim() ? searched : searched.slice(0, 3);
    renderCards('#recentGrid', recent, state.search.trim() ? 'لا توجد نتائج مطابقة' : 'لا يوجد محتوى حديث', state.search.trim() ? 'جرّب تغيير عبارة البحث أو راجع ملف js/content.js.' : 'أضف محتوى في ملف js/content.js ليظهر هنا.');
    const categories = [
      { page: 'files', label: 'العروض التقديمية', detail: `${countType('powerpoint')} ملف PowerPoint`, icon: 'presentation', bg: 'rgba(229,111,65,.12)', color: '#d8794d' },
      { page: 'files', label: 'مستندات Word', detail: `${countType('word')} مستند`, icon: 'file-text', bg: 'rgba(60,130,220,.12)', color: '#4386d5' },
      { page: 'files', label: 'ملخصات PDF', detail: `${countType('pdf')} ملف PDF`, icon: 'file-pdf', bg: 'rgba(224,82,103,.12)', color: '#d9536a' },
      { page: 'videos', label: 'الفيديوهات', detail: `${countVideos()} فيديو`, icon: 'play-circle', bg: 'rgba(25,164,148,.12)', color: '#1ba391' }
    ];
    $('#homeCategories').innerHTML = categories.map(c => `<button class="category-tile" data-go="${c.page}"><span class="category-tile-icon" style="background:${c.bg};color:${c.color}">${icon(c.icon)}</span><span><strong>${escapeHTML(c.label)}</strong><small>${escapeHTML(c.detail)}</small></span>${icon('chevron-left')}</button>`).join('');
  }

  // عرض ملفات PowerPoint وWord وPDF مع المرشح والبحث.
  function renderFiles() {
    let list = files();
    if (state.fileFilter !== 'all') list = list.filter(item => item.type === state.fileFilter);
    list = applySearch(list);
    const labels = { all: 'كل الملفات التعليمية', powerpoint: 'عروض PowerPoint', word: 'مستندات Word', pdf: 'ملفات PDF والملخصات' };
    $('#filesResultsLabel').textContent = `${labels[state.fileFilter]} • ${list.length} عنصر`;
    renderCards('#filesGrid', list, 'لا توجد ملفات في هذا القسم', 'يمكنك إضافة ملف جديد في js/content.js وتحديد نوعه powerpoint أو word أو pdf.');
  }
  // الحصول على عدد الدروس، مع استخدام العدد المحسوب من القائمة بعد إزالة التكرار.
  function getCourseVideos(courseId) {
    const data = courseMetadata.get(courseId);
    return data ? (data.uniqueVideos || data.videos || []) : [];
  }

  // منع تكرار الفيديو نفسه إذا ظهر في أكثر من قائمة تشغيل؛ نعتمد أول ظهور حسب ترتيب المسار.
  function removeRepeatedLessons() {
    const firstSeen = new Map();
    courses.forEach(course => {
      const data = courseMetadata.get(course.id);
      if (!data || !Array.isArray(data.videos)) return;
      let duplicateCount = 0;
      data.uniqueVideos = data.videos.filter(video => {
        if (!video.id) return true;
        if (firstSeen.has(video.id)) { duplicateCount++; return false; }
        firstSeen.set(video.id, course.title);
        return true;
      });
      data.duplicateCount = duplicateCount;
    });
  }

  // تحميل بيانات القوائم دفعة واحدة؛ الخدمة تعيد عنوان الدرس ورقمه ومدته ومعرف الفيديو.
  async function loadCourseMetadata() {
    if (state.courseLoadStarted || !window.CourseCatalog) return;
    state.courseLoadStarted = true;
    const jobs = courses.map(async course => {
      try {
        const data = await window.CourseCatalog.load(course);
        courseMetadata.set(course.id, data);
        return { course, ok: true };
      } catch (error) {
        courseMetadata.set(course.id, { error: error.message || 'تعذر تحميل القائمة.' });
        return { course, ok: false };
      }
    });
    const results = await Promise.all(jobs);
    removeRepeatedLessons();
    renderVideos();
    renderStats();
    const failures = results.filter(result => !result.ok).length;
    if (failures) showToast(`تم تحميل القوائم المتاحة، وتعذر تحميل ${failures} قائمة. يمكن إعادة المحاولة.`, 'alert-circle');
  }

  // إنشاء بطاقة مربعة للكورس؛ الصورة مأخوذة من أول درس حقيقي في قائمة التشغيل.
  function courseCardHTML(course) {
    const data = courseMetadata.get(course.id);
    const title = course.track === 'review' && data?.title ? data.title : course.title;
    const videos = getCourseVideos(course.id);
    const firstVideo = videos.find(video => video.id);
    // نستخدم صورة أول درس من البيانات المجلوبة، أو صورة الفيديو المرفقة بالرابط كحل احتياطي.
    const coverVideoId = firstVideo?.id || course.coverVideoId || '';
    const thumbnail = coverVideoId && window.CourseCatalog ? window.CourseCatalog.thumbnail(coverVideoId, 'hqdefault') : '';
    const totalCount = data ? videos.length : null;
    const isError = Boolean(data?.error);
    const palette = course.track === 'foundation' ? 'foundation' : course.track === 'python' ? 'python' : course.track === 'review' ? 'review' : 'web';
    const cover = thumbnail
      ? `<img class="course-cover-image" src="${escapeHTML(thumbnail)}" alt="غلاف ${escapeHTML(title)}" loading="lazy" onerror="this.style.display='none'">`
      : `<div class="course-cover-placeholder ${palette}"><span>${escapeHTML(course.tags?.[0] || 'COURSE')}</span><strong>${escapeHTML(course.track === 'foundation' ? 'CS50' : course.track === 'python' ? 'PYTHON' : course.track === 'review' ? 'NEW' : 'WEB')}</strong><i data-lucide="graduation-cap"></i></div>`;
    const countLabel = data ? `${totalCount} درس${data.duplicateCount ? ` • استُبعد ${data.duplicateCount} مكرر` : ''}` : (isError ? 'تعذر تحميل الدروس' : 'جارٍ جلب الدروس...');
    return `<article class="course-card ${isError ? 'course-card-error' : ''}">
      <button class="course-card-button" type="button" data-open-course="${escapeHTML(course.id)}" aria-label="فتح ${escapeHTML(title)}">
        <div class="course-cover ${palette}">${cover}<span class="course-level">${escapeHTML(course.level || 'كورس')}</span><span class="course-play-icon"><i data-lucide="play"></i></span></div>
        <div class="course-card-body">
          <div class="course-card-meta"><span>${escapeHTML(course.track === 'foundation' ? 'المسار التأسيسي' : course.track === 'python' ? 'مسار Python' : course.track === 'review' ? 'قائمة للمراجعة' : 'مسار تطوير الويب')}</span><span class="course-order">${String(course.order).padStart(2, '0')}</span></div>
          <h3>${escapeHTML(title)}</h3>
          <p>${escapeHTML(course.description || '')}</p>
          <div class="course-card-bottom"><span>${escapeHTML(course.instructor || 'كورس تعليمي')}</span><strong>${escapeHTML(countLabel)} <i data-lucide="arrow-left"></i></strong></div>
        </div>
      </button>
      ${isError ? `<button class="course-retry" type="button" data-retry-course="${escapeHTML(course.id)}">إعادة تحميل القائمة</button>` : ''}
    </article>`;
  }

  // عرض شبكة الكورسات مع البحث والتصنيف.
  function renderCourseCards() {
    const query = state.search.trim().toLocaleLowerCase('ar');
    const list = courses.filter(course => {
      const data = courseMetadata.get(course.id);
      const trackMatch = state.courseTrack === 'all' || course.track === state.courseTrack;
      const title = course.track === 'review' && data?.title ? data.title : course.title;
      const haystack = [title, course.description, course.instructor, course.level, ...(course.tags || [])].join(' ').toLocaleLowerCase('ar');
      return trackMatch && (!query || haystack.includes(query));
    });
    $('#videosResultsLabel').textContent = `الكورسات التعليمية • ${list.length} كورس`;
    $('#coursesGrid').innerHTML = list.length ? list.map(courseCardHTML).join('') : emptyHTML('لا توجد كورسات في هذا التصنيف', 'جرّب اختيار مسار آخر أو غيّر عبارة البحث.');
    $$('#courseTrackTabs .filter-tab').forEach(button => button.classList.toggle('active', button.dataset.courseTrack === state.courseTrack));
  }

  // صفحة تفاصيل الكورس: عنوان ووصف ورابط المصدر ثم قائمة الدروس بالترتيب والصور.
  function renderCourseDetail() {
    const course = courses.find(item => item.id === state.activeCourseId);
    if (!course) { state.activeCourseId = null; return renderCourseCards(); }
    const data = courseMetadata.get(course.id);
    const detailTitle = course.track === 'review' && data?.title ? data.title : course.title;
    $('#courseDetailHeader').innerHTML = `<div class="course-detail-banner">
      <div class="course-detail-symbol"><i data-lucide="graduation-cap"></i></div>
      <div class="course-detail-copy"><span class="section-kicker">${escapeHTML(course.level || 'كورس تعليمي')} • الترتيب ${course.order}</span><h2>${escapeHTML(detailTitle)}</h2><p>${escapeHTML(course.description || '')}</p>
      <div class="course-detail-meta"><span><i data-lucide="user-round"></i>${escapeHTML(data?.channel || course.instructor || 'قناة تعليمية')}</span><span><i data-lucide="list-video"></i>${data ? `${getCourseVideos(course.id).length} درس` : 'قائمة تشغيل'}</span><span><i data-lucide="clock-3"></i>${data?.totalSeconds ? window.CourseCatalog.formatDuration(data.totalSeconds) : 'المدة حسب الفيديوهات'}</span></div>
      ${data?.url ? `<a class="course-source-link" href="${escapeHTML(data.url)}" target="_blank" rel="noopener">فتح قائمة التشغيل الأصلية ${icon('external-link')}</a>` : ''}
      <a class="course-source-credit" href="https://playlistduration.com/developers" target="_blank" rel="noopener">مصدر بيانات ترتيب الدروس والمدد</a>
      </div></div>`;

    const lessons = getCourseVideos(course.id);
    const query = state.search.trim().toLocaleLowerCase('ar');
    const visibleLessons = lessons.filter(video => !query || video.title.toLocaleLowerCase('ar').includes(query));
    $('#courseLessonsLabel').textContent = `دروس الكورس • ${lessons.length} درس${data?.duplicateCount ? ` • تم حذف ${data.duplicateCount} درس مكرر` : ''}`;
    if (data?.error || !data) {
      const playlistEmbed = `https://www.youtube-nocookie.com/embed/videoseries?list=${encodeURIComponent(course.playlistId)}`;
      $('#courseLessonsGrid').innerHTML = `<div class="course-load-fallback"><div class="course-load-message"><i data-lucide="wifi-off"></i><strong>تعذر جلب عناوين الدروس حالياً</strong><p>يمكن أن يكون السبب انقطاع الاتصال أو عدم استجابة مصدر بيانات قوائم التشغيل. جرّب إعادة التحميل، أو استخدم مشغل القائمة المضمن أدناه.</p><button class="primary-button" data-retry-course="${escapeHTML(course.id)}">إعادة المحاولة</button></div><div class="course-playlist-frame"><iframe src="${playlistEmbed}" title="قائمة تشغيل ${escapeHTML(detailTitle)}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div></div>`;
    } else {
      $('#courseLessonsGrid').innerHTML = visibleLessons.length ? visibleLessons.map((video, index) => {
        const playable = Boolean(video.id) && !video.unavailable;
        const thumb = playable ? window.CourseCatalog.thumbnail(video.id, 'mqdefault') : '';
        return `<article class="lesson-card ${playable ? '' : 'lesson-unavailable'}">
          <div class="lesson-thumbnail">${thumb ? `<img src="${escapeHTML(thumb)}" alt="صورة الدرس ${index + 1}" loading="lazy" onerror="this.style.display='none'">` : `<span class="lesson-thumb-placeholder"><i data-lucide="video-off"></i></span>`}<span class="lesson-number">${String(index + 1).padStart(2, '0')}</span>${playable ? `<span class="lesson-play"><i data-lucide="play"></i></span>` : ''}</div>
          <div class="lesson-info"><span class="lesson-overline">الدرس ${index + 1}</span><h3>${escapeHTML(video.title)}</h3><div class="lesson-meta"><span>${escapeHTML(window.CourseCatalog.formatDuration(video.seconds))}</span><span>${playable ? 'متاح للمشاهدة' : 'غير متاح على YouTube'}</span></div>
          <button class="lesson-watch-button" type="button" ${playable ? `data-play-course-lesson="${escapeHTML(course.id)}" data-video-id="${escapeHTML(video.id)}" data-video-title="${escapeHTML(video.title)}"` : 'disabled'}>${playable ? 'شاهد الدرس داخل المنصة' : 'الفيديو غير متاح'} ${icon('play-circle')}</button></div>
        </article>`;
      }).join('') : emptyHTML('لا توجد دروس مطابقة للبحث', 'امسح عبارة البحث لعرض كل دروس الكورس.');
    }
  }

  // التحكم في الانتقال بين شبكة الكورسات وصفحة تفاصيل الكورس والفيديوهات المنفردة.
  function renderVideos() {
    const coursesMode = state.videoMode === 'courses';
    $('#courseCatalogView').hidden = !coursesMode || Boolean(state.activeCourseId);
    $('#courseDetailView').hidden = !coursesMode || !state.activeCourseId;
    $('#individualVideosView').hidden = coursesMode;
    $$('#videoModeTabs .filter-tab').forEach(button => button.classList.toggle('active', button.dataset.videoMode === state.videoMode));
    if (!coursesMode) {
      const list = applySearch(content.filter(item => item.type === 'video'));
      $('#individualVideosResultsLabel').textContent = `الفيديوهات والمحاضرات المنفردة • ${list.length} فيديو`;
      renderCards('#videosGrid', list, 'لا توجد فيديوهات منفردة حالياً', 'أضف فيديوً باستخدام type: "video" داخل ملف js/content.js. الكورسات موجودة في التبويب المجاور.');
      refreshIcons();
      return;
    }
    if (state.activeCourseId) renderCourseDetail();
    else renderCourseCards();
    if (!state.courseLoadStarted) loadCourseMetadata();
    refreshIcons();
  }
  // عرض الاختبارات أو الاستبيانات أو التقارير حسب التبويب.
  function renderAssessments() {
    const labels = { exam: 'الاختبارات المتاحة', survey: 'الاستبيانات المتاحة', report: 'التقارير المتاحة' };
    const list = applySearch(content.filter(item => item.type === state.assessmentFilter));
    $('#assessmentResultsLabel').textContent = `${labels[state.assessmentFilter]} • ${list.length} عنصر`;
    renderCards('#assessmentsGrid', list, 'لا يوجد محتوى في هذا القسم', 'أضف اختباراً أو استبياناً أو تقريراً في ملف js/content.js.');
    $$('#assessmentTabs .assessment-tab').forEach(button => button.classList.toggle('active', button.dataset.filter === state.assessmentFilter));
  }
  // عرض المواقع والمشروعات والروابط حسب المرشح والبحث.
  function renderLibrary() {
    let list = libraryItems();
    if (state.libraryFilter !== 'all') list = list.filter(item => item.type === state.libraryFilter);
    list = applySearch(list);
    renderCards('#libraryGrid', list, 'لا توجد روابط أو مشروعات', 'أضف عنصراً بنوع website أو project أو link داخل ملف js/content.js.');
  }
  // الدالة المركزية التي تختار دالة العرض حسب الصفحة الحالية.
  function renderPage() {
    if (state.page === 'home') renderHome();
    if (state.page === 'files') renderFiles();
    if (state.page === 'videos') renderVideos();
    if (state.page === 'assessments') renderAssessments();
    if (state.page === 'library') renderLibrary();
    if (state.page === 'settings') renderThemes();
    refreshIcons();
  }

  // عرض الثيمات الـ72 وتصفية الألوان حسب البحث.
  function renderThemes() {
    const query = ($('#themeSearch')?.value || '').trim().toLocaleLowerCase('ar');
    const filtered = themes.filter(theme => !query || theme.name.toLocaleLowerCase('ar').includes(query) || theme.id.toLocaleLowerCase('en').includes(query));
    $('#themeCountBadge').textContent = `${themes.length} ثيم`;
    $('#themeResultsCount').textContent = `${filtered.length} لوناً`;
    $('#themeGrid').innerHTML = filtered.map(theme => `<button class="theme-swatch ${state.themeId === theme.id ? 'selected' : ''}" data-theme="${escapeHTML(theme.id)}" title="${escapeHTML(theme.name)}"><span class="swatch-color" style="background:${theme.color}"></span><strong>${escapeHTML(theme.name)}</strong><small>${theme.color.toUpperCase()}</small></button>`).join('') || emptyHTML('لم نعثر على هذا اللون', 'جرّب البحث باسم لون آخر.');
    $$('#modeSwitch .mode-option').forEach(button => button.classList.toggle('active', button.dataset.mode === state.mode));
  }

  // تطبيق اللون المختار على متغيرات CSS وحفظ الاختيار.
  function applyTheme(themeId, persist = true) {
    const theme = themes.find(item => item.id === themeId) || themes[6] || { id: 'indigo', color: '#4f46e5' };
    state.themeId = theme.id;
    document.documentElement.style.setProperty('--accent', theme.color);
    document.documentElement.style.setProperty('--accent-rgb', hexRgb(theme.color));
    document.documentElement.style.setProperty('--accent-2', theme.color);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.color);
    if (persist) saveSettings();
    if (state.page === 'settings') renderThemes();
  }
  // تشغيل الوضع النهاري أو الليلي وتحديث الأيقونة.
  function applyMode(mode, persist = true) {
    state.mode = mode === 'dark' ? 'dark' : 'light';
    document.body.classList.toggle('dark', state.mode === 'dark');
    const iconElement = $('#quickThemeToggle i');
    if (iconElement) iconElement.setAttribute('data-lucide', state.mode === 'dark' ? 'sun' : 'moon');
    if (persist) saveSettings();
    if (state.page === 'settings') renderThemes();
    refreshIcons();
  }
  // حفظ تفضيلات المظهر محلياً في المتصفح.
  function saveSettings() {
    try { localStorage.setItem('cs-platform-settings', JSON.stringify({ themeId: state.themeId, mode: state.mode })); } catch (_) { /* قد يكون التخزين المحلي معطلاً */ }
  }
  // استرجاع تفضيلات المظهر عند فتح المنصة.
  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem('cs-platform-settings') || '{}');
      if (saved.themeId && themes.some(theme => theme.id === saved.themeId)) state.themeId = saved.themeId;
      if (saved.mode === 'dark' || saved.mode === 'light') state.mode = saved.mode;
    } catch (_) { }
    applyTheme(state.themeId, false);
    applyMode(state.mode, false);
  }

  // إيجاد المحتوى بمعرفه الفريد ثم فتحه في العارض.
  function openItem(id) {
    const item = content.find(entry => entry.id === id);
    if (!item) { showToast('لم يتم العثور على المحتوى. راجع قيمة id في ملف المحتوى.', 'alert-circle'); return; }
    if (item.type === 'website' && item.openInNewTab !== false) {
      const destination = safeHref(item.url);
      if (!/^https?:\/\//i.test(destination)) { showToast('رابط الموقع غير صالح.', 'alert-circle'); return; }
      window.open(destination, '_blank', 'noopener,noreferrer');
      return;
    }
    if (window.PlatformViewer) window.PlatformViewer.open(item);
  }
  // فتح القائمة الجانبية على الهاتف مع منع تمرير الصفحة خلفها.
  function openMobileMenu() {
    $('#sidebar').classList.add('open');
    $('#sidebarBackdrop').classList.add('open');
    $('#mobileMenuButton').setAttribute('aria-expanded', 'true');
    document.body.classList.add('mobile-menu-open');
  }
  // إغلاق القائمة الجانبية على الهاتف وإعادة حالة الوصول.
  function closeMobileMenu() {
    $('#sidebar').classList.remove('open');
    $('#sidebarBackdrop').classList.remove('open');
    $('#mobileMenuButton').setAttribute('aria-expanded', 'false');
    document.body.classList.remove('mobile-menu-open');
  }
  // طي القائمة على الشاشات الكبيرة مع حفظ الاختيار في المتصفح.
  function setDesktopSidebarCollapsed(collapsed, persist = true) {
    if (!appShell) return;
    appShell.classList.toggle('sidebar-collapsed', Boolean(collapsed));
    const button = $('#sidebarCollapseButton');
    if (button) {
      button.setAttribute('aria-pressed', String(Boolean(collapsed)));
      button.setAttribute('aria-label', collapsed ? 'توسيع القائمة الجانبية' : 'طي القائمة الجانبية');
      button.title = collapsed ? 'توسيع القائمة الجانبية' : 'طي القائمة الجانبية';
      const glyph = button.querySelector('i');
      if (glyph) glyph.setAttribute('data-lucide', collapsed ? 'panel-right-open' : 'panel-right-close');
      refreshIcons();
    }
    if (persist) { try { localStorage.setItem('cs-platform-sidebar-collapsed', collapsed ? '1' : '0'); } catch (_) {} }
  }

  // ربط روابط القائمة الجانبية بالتنقل بين الصفحات.
  // التنقل بين الصفحات.
  $$('.nav-link[data-page]').forEach(button => button.addEventListener('click', () => setPage(button.dataset.page)));
  document.addEventListener('click', event => {
    const go = event.target.closest('[data-go]');
    if (go) setPage(go.dataset.go);
    const open = event.target.closest('[data-open-id]');
    if (open) openItem(open.dataset.openId);
    const openCourse = event.target.closest('[data-open-course]');
    if (openCourse) { state.activeCourseId = openCourse.dataset.openCourse; state.search = ''; $('#globalSearch').value = ''; renderVideos(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    const retryCourse = event.target.closest('[data-retry-course]');
    if (retryCourse) {
      const course = courses.find(item => item.id === retryCourse.dataset.retryCourse);
      if (course && window.CourseCatalog) {
        courseMetadata.delete(course.id);
        window.CourseCatalog.load(course).then(data => { courseMetadata.set(course.id, data); removeRepeatedLessons(); renderVideos(); renderStats(); showToast('تم تحميل قائمة التشغيل بنجاح.'); })
          .catch(error => { courseMetadata.set(course.id, { error: error.message || 'تعذر التحميل.' }); renderVideos(); showToast('تعذر تحميل القائمة؛ تحقق من الاتصال وحاول مرة أخرى.', 'alert-circle'); });
      }
    }
    const lesson = event.target.closest('[data-play-course-lesson]');
    if (lesson && window.PlatformViewer) {
      window.PlatformViewer.open({ id: `playlist-${lesson.dataset.videoId}`, type: 'video', title: lesson.dataset.videoTitle || 'درس تعليمي', url: `https://www.youtube.com/watch?v=${encodeURIComponent(lesson.dataset.videoId)}`, description: 'يتم تشغيل هذا الدرس داخل مشغل المنصة من قائمة الكورس التعليمية.' });
    }
  });
  $('#goToLibrary').addEventListener('click', () => setPage('library'));

  // التبديل داخل قسم الفيديوهات بين الكورسات والفيديوهات المنفردة.
  $('#videoModeTabs').addEventListener('click', event => {
    const button = event.target.closest('[data-video-mode]');
    if (!button) return;
    state.videoMode = button.dataset.videoMode;
    state.activeCourseId = null;
    renderVideos(); refreshIcons();
  });
  $('#courseTrackTabs').addEventListener('click', event => {
    const button = event.target.closest('[data-course-track]');
    if (!button) return;
    state.courseTrack = button.dataset.courseTrack;
    state.activeCourseId = null;
    renderCourseCards(); refreshIcons();
  });
  $('#courseBackButton').addEventListener('click', () => {
    state.activeCourseId = null;
    state.search = '';
    $('#globalSearch').value = '';
    renderVideos(); refreshIcons();
  });

  // ربط أزرار التصفية لتغيير العناصر المعروضة فوراً.
  // مرشحات الأقسام.
  $('#fileTabs').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    state.fileFilter = button.dataset.filter;
    $$('#fileTabs .filter-tab').forEach(tab => tab.classList.toggle('active', tab === button));
    renderFiles(); refreshIcons();
  });
  $('#assessmentTabs').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    state.assessmentFilter = button.dataset.filter;
    renderAssessments();
  });
  $('#libraryTabs').addEventListener('click', event => {
    const button = event.target.closest('[data-filter]');
    if (!button) return;
    state.libraryFilter = button.dataset.filter;
    $$('#libraryTabs .filter-tab').forEach(tab => tab.classList.toggle('active', tab === button));
    renderLibrary(); refreshIcons();
  });

  // البحث الفوري وفتح أول نتيجة عند الضغط على Enter.
  // البحث العام في الصفحة المفتوحة.
  $('#globalSearch').addEventListener('input', event => {
    state.search = event.target.value;
    renderPage();
  });
  $('#globalSearch').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      const first = document.querySelector('[data-open-id]');
      if (first) openItem(first.dataset.openId);
    }
  });
  $('#themeSearch').addEventListener('input', renderThemes);
  $('#themeGrid').addEventListener('click', event => {
    const button = event.target.closest('[data-theme]');
    if (!button) return;
    applyTheme(button.dataset.theme);
    renderThemes();
    showToast(`تم تطبيق ثيم ${themes.find(theme => theme.id === button.dataset.theme)?.name || ''}`);
  });
  $('#modeSwitch').addEventListener('click', event => {
    const button = event.target.closest('[data-mode]');
    if (!button) return;
    applyMode(button.dataset.mode);
    renderThemes();
  });
  $('#resetSettings').addEventListener('click', () => {
    applyTheme('indigo'); applyMode('light'); renderThemes();
    showToast('تمت استعادة المظهر الافتراضي.');
  });
  $('#quickThemeToggle').addEventListener('click', () => applyMode(state.mode === 'light' ? 'dark' : 'light'));

  // قائمة الهاتف: الزر نفسه يفتح القائمة ويغلقها بالتناوب.
  $('#mobileMenuButton').addEventListener('click', () => {
    if ($('#sidebar').classList.contains('open')) closeMobileMenu();
    else openMobileMenu();
  });
  $('#sidebarClose').addEventListener('click', closeMobileMenu);
  $('#sidebarBackdrop').addEventListener('click', closeMobileMenu);
  $('#sidebarCollapseButton')?.addEventListener('click', () => {
    setDesktopSidebarCollapsed(!appShell.classList.contains('sidebar-collapsed'));
  });

  // اختصارات Ctrl+K أو Cmd+K أو / للوصول السريع إلى البحث.
  // اختصارات لوحة المفاتيح.
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      $('#globalSearch').focus();
      if (window.innerWidth <= 640) $('#globalSearch').closest('.search-box').classList.add('search-open');
    }
    if (event.key === 'Escape' && $('#sidebar').classList.contains('open')) closeMobileMenu();
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault(); $('#globalSearch').focus();
    }
  });
  $('#globalSearch').closest('.search-box').addEventListener('click', event => {
    if (window.innerWidth <= 640 && !$('#globalSearch').closest('.search-box').classList.contains('search-open')) {
      event.preventDefault();
      $('#globalSearch').closest('.search-box').classList.add('search-open');
      $('#globalSearch').focus();
    }
  });
  $('#globalSearch').addEventListener('blur', () => { if (!$('#globalSearch').value) $('#globalSearch').closest('.search-box').classList.remove('search-open'); });

  // تحميل الإعدادات ثم رسم الصفحة الأولى وتشغيل الأيقونات.
  // تهيئة المنصة.
  loadSettings();
  try { setDesktopSidebarCollapsed(localStorage.getItem('cs-platform-sidebar-collapsed') === '1', false); } catch (_) {}
  renderPage();
  refreshIcons();
  console.info(`Computer Science Platform ready: ${content.length} content items, ${themes.length} themes.`);
})();
