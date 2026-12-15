/*
 * عارض المحتوى داخل المنصة.
 * يفتح الفيديوهات والملفات والنماذج والمواقع في نافذة موحدة.
 * إضافة المحتوى تتم من js/content.js؛ هذا الملف يحدد طريقة عرضه فقط.
 */
(function () {
  const overlay = document.getElementById('viewerOverlay');
  const body = document.getElementById('viewerBody');
  const title = document.getElementById('viewerTitle');
  const subtitle = document.getElementById('viewerSubtitle');
  const icon = document.getElementById('viewerIcon');
  const openExternal = document.getElementById('viewerOpenExternal');
  const download = document.getElementById('viewerDownload');
  const typeLabel = document.getElementById('viewerTypeLabel');
  const closeButton = document.getElementById('viewerClose');
  let currentItem = null;

  // اسم كل نوع وأيقونته في رأس نافذة المعاينة.
  const typeInfo = {
    powerpoint: { label: 'عرض PowerPoint', icon: 'presentation' },
    word: { label: 'مستند Word', icon: 'file-text' },
    pdf: { label: 'ملف PDF', icon: 'file-pdf' },
    video: { label: 'فيديو تعليمي', icon: 'play-circle' },
    exam: { label: 'اختبار', icon: 'clipboard-check' },
    survey: { label: 'استبيان', icon: 'list-checks' },
    report: { label: 'تقرير', icon: 'chart-column' },
    website: { label: 'موقع إلكتروني', icon: 'globe' },
    project: { label: 'مشروع', icon: 'workflow' },
    link: { label: 'رابط', icon: 'link' }
  };

  // فحص الرابط والسماح فقط بالروابط الآمنة والنسبية المعروفة.
  function safeUrl(value) {
    if (!value || typeof value !== 'string') return '';
    const trimmed = value.trim();
    if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
    if (/^(https?:|blob:)/i.test(trimmed) || /^(\.\.?\/|\/|[\w-]+\/)/.test(trimmed)) return trimmed;
    return '';
  }

  // التحقق مما إذا كان الرابط خارجياً.
  function isRemote(url) { return /^https?:\/\//i.test(url); }
  // التعرف على امتدادات مستندات Office.
  function isOffice(url) { return /\.(pptx?|docx?|xlsx?)(?:[?#]|$)/i.test(url); }
  // تجهيز رابط Google Forms حتى يظهر داخل إطار المنصة.
  function toGoogleFormsEmbed(url) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes('docs.google.com') && parsed.pathname.includes('/forms/')) {
        if (!parsed.pathname.endsWith('/viewform')) {
          parsed.pathname = parsed.pathname.replace(/\/(edit|viewform)\/?$/, '/viewform');
          if (!parsed.pathname.endsWith('/viewform')) parsed.pathname = parsed.pathname.replace(/\/$/, '') + '/viewform';
        }
        parsed.searchParams.set('embedded', 'true');
        return parsed.toString();
      }
    } catch (_) { /* رابط نسبي أو غير مكتمل */ }
    return url;
  }
  // تحويل رابط YouTube إلى رابط مشغل مضمن.
  function youtubeEmbed(url) {
    try {
      const parsed = new URL(url);
      let id = '';
      if (parsed.hostname.includes('youtu.be')) id = parsed.pathname.slice(1);
      else if (parsed.hostname.includes('youtube.com')) id = parsed.searchParams.get('v') || (parsed.pathname.match(/\/embed\/([^/]+)/) || [])[1] || '';
      if (id) return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
    } catch (_) { }
    return '';
  }
  // تحويل رابط Vimeo إلى رابط مشغل مضمن.
  function vimeoEmbed(url) {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes('vimeo.com')) {
        const id = parsed.pathname.split('/').filter(Boolean).pop();
        if (/^\d+$/.test(id || '')) return `https://player.vimeo.com/video/${id}`;
      }
    } catch (_) { }
    return '';
  }

  // تفعيل أو تعطيل زر فتح المصدر وزر التحميل حسب الرابط.
  function setViewerLink(element, url) {
    if (url) {
      element.href = url;
      element.classList.remove('disabled');
      element.setAttribute('aria-disabled', 'false');
    } else {
      element.href = '#';
      element.classList.add('disabled');
      element.setAttribute('aria-disabled', 'true');
    }
  }

  // رسالة بديلة مع رابط خارجي عندما لا تسمح الخدمة بالمعاينة الداخلية.
  function placeholder(message, note, url, buttonLabel = 'فتح الرابط في تبويب جديد') {
    const safe = safeUrl(url);
    const action = safe
      ? `<a class="primary-button" href="${escapeAttr(safe)}" target="_blank" rel="noopener"><i data-lucide="external-link"></i>${buttonLabel}</a>`
      : '';
    body.innerHTML = `<div class="viewer-placeholder"><div class="viewer-placeholder-card"><div class="viewer-placeholder-icon"><i data-lucide="monitor-play"></i></div><h3>${escapeHTML(message)}</h3><p>${escapeHTML(note)}</p>${action}<div class="viewer-note">يمكنك الرجوع إلى بطاقة المحتوى أو استبدال الرابط برابط يدعم المعاينة.</div></div></div>`;
    refreshIcons();
  }

  // دوال التنقية البسيطة للاستخدام في HTML الخاص بالعارض.
  // تنقية النصوص التي ستظهر في HTML داخل نافذة العارض.
  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }
  // تنقية النص قبل وضعه في خاصية HTML.
  function escapeAttr(value) { return escapeHTML(value); }
  // إعادة تفعيل الأيقونات بعد بناء محتوى النافذة.
  function refreshIcons() { if (window.lucide?.createIcons) window.lucide.createIcons(); }

  // إنشاء إطار داخلي لعرض صفحات الويب وملفات PDF والنماذج.
  function showIframe(url, titleText) {
    const frame = document.createElement('iframe');
    frame.src = url;
    frame.title = titleText;
    frame.allow = 'fullscreen; autoplay; clipboard-read; clipboard-write';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    body.replaceChildren(frame);
  }

  // الدالة الأساسية: اختيار طريقة العرض المناسبة حسب type.
  function open(item) {
    if (!item) return;
    currentItem = item;
    const info = typeInfo[item.type] || { label: 'محتوى تعليمي', icon: 'file' };
    const rawUrl = safeUrl(item.url || '');
    const previewUrl = safeUrl(item.previewUrl || '');
    title.textContent = item.title || 'عرض المحتوى';
    subtitle.textContent = item.description || info.label;
    typeLabel.textContent = info.label;
    icon.innerHTML = item.type === 'pdf'
      ? '<svg class="pdf-custom-icon" viewBox="0 0 48 48" aria-hidden="true"><path d="M11 3h18l10 10v29a3 3 0 0 1-3 3H11a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Z" fill="#fff" stroke="#d83b45" stroke-width="2.5"/><path d="M29 3v10h10" fill="#fbdadd" stroke="#d83b45" stroke-width="2.5"/><path d="M8 24h31v13H8z" fill="#d83b45"/><text x="23.5" y="33.5" text-anchor="middle" font-size="9" font-weight="900" font-family="Arial,sans-serif" fill="#fff">PDF</text></svg>'
      : `<i data-lucide="${info.icon}"></i>`;
    setViewerLink(openExternal, rawUrl);
    setViewerLink(download, rawUrl);
    if (rawUrl && !isRemote(rawUrl) && /\.(pdf|pptx?|docx?|xlsx?)(?:[?#]|$)/i.test(rawUrl)) download.setAttribute('download', '');
    else download.removeAttribute('download');
    body.innerHTML = '';

    if (!rawUrl) {
      placeholder('لا يوجد رابط لهذا المحتوى', 'أضف رابط الملف أو المصدر في ملف js/content.js ثم افتح المحتوى مرة أخرى.', '');
    } else if (item.type === 'video') {
      const yt = youtubeEmbed(rawUrl);
      const vm = vimeoEmbed(rawUrl);
      if (yt || vm) {
        showIframe(yt || vm, item.title || 'فيديو تعليمي');
      } else if ( /\.(mp4|webm|ogg|mov)(?:[?#]|$)/i.test(rawUrl) || !isRemote(rawUrl)) {
        const video = document.createElement('video');
        video.controls = true;
        video.autoplay = false;
        video.playsInline = true;
        video.src = rawUrl;
        body.appendChild(video);
      } else {
        placeholder('تعذر تحديد صيغة الفيديو', 'استخدم رابط YouTube أو Vimeo أو رابط ملف فيديو مباشر مثل MP4.', rawUrl);
      }
    } else if (item.type === 'pdf') {
      showIframe(rawUrl, item.title || 'ملف PDF');
    } else if (item.type === 'word' || item.type === 'powerpoint') {
      if (previewUrl) {
        // أفضل خيار للمعاينة: ملف PDF مرافق محفوظ بجانب المستند الأصلي.
        showIframe(previewUrl, `${item.title || 'معاينة'} - PDF`);
      } else if (isOffice(rawUrl)) {
        // Microsoft Office Online يحتاج رابطاً عاماً يمكن للخدمة الوصول إليه؛ لا يعمل مع file:// أو localhost.
        let publicOfficeUrl = isRemote(rawUrl) ? rawUrl : '';
        const host = String(window.location.hostname || '').toLowerCase();
        const isPrivateHost = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.|0\.0\.0\.0$|\[?::1\]?$)/i.test(host) || host.endsWith('.local');
        if (!publicOfficeUrl && /^https?:$/.test(window.location.protocol) && !isPrivateHost) {
          try { publicOfficeUrl = new URL(rawUrl, window.location.href).href; } catch (_) { publicOfficeUrl = ''; }
        }
        if (publicOfficeUrl) {
          const officeUrl = `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(publicOfficeUrl)}`;
          showIframe(officeUrl, item.title || 'مستند Office');
        } else {
          placeholder('الملف الأصلي جاهز للفتح أو التنزيل', 'المعاينة المباشرة لملفات Word وPowerPoint تحتاج رابطاً عاماً بعد نشر المشروع، أو ملف PDF مرافقاً داخل content/office-previews. يمكنك فتح الملف الأصلي أو تنزيله الآن.', rawUrl, 'فتح / تحميل الملف الأصلي');
        }
      } else {
        placeholder('الملف الأصلي جاهز للفتح أو التنزيل', 'لإظهار معاينة ثابتة داخل المنصة، ضع نسخة PDF بجانب الملف وأضف مسارها في previewUrl داخل js/content.js. يظل الملف الأصلي متاحاً للتنزيل.', rawUrl, 'فتح / تحميل الملف الأصلي');
      }
    } else if (item.type === 'exam' || item.type === 'survey') {
      const formUrl = isRemote(rawUrl) ? toGoogleFormsEmbed(rawUrl) : rawUrl;
      showIframe(formUrl, item.title || 'نموذج');
    } else if (item.type === 'website' && item.openInNewTab !== false) {
      placeholder('سيتم فتح الموقع في تبويب جديد', 'المواقع الخارجية تُفتح في المتصفح مباشرةً، ولا يتم تحميلها داخل إطار المنصة.', rawUrl, 'فتح الموقع الآن');
    } else if (item.type === 'report' || item.type === 'website' || item.type === 'project' || item.type === 'link') {
      showIframe(rawUrl, item.title || 'مصدر تعليمي');
    } else {
      showIframe(rawUrl, item.title || 'المحتوى');
    }

    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('viewer-active');
    closeButton.focus();
    refreshIcons();
  }

  // إغلاق العارض ومسح محتواه لإيقاف الفيديو أو الإطار.
  function close() {
    if (!overlay.classList.contains('open')) return;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    body.innerHTML = '';
    document.body.classList.remove('viewer-active');
    currentItem = null;
  }

  // دعم الإغلاق بالزر أو الضغط خارج النافذة أو مفتاح Escape.
  closeButton.addEventListener('click', close);
  overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  window.PlatformViewer = { open, close, getCurrent: () => currentItem };
})();
