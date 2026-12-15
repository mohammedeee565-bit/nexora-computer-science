/*
===============================================================================
  فهرس الكورسات وقوائم YouTube - تحميل الدروس تلقائياً من رابط قائمة التشغيل
===============================================================================
  هذا الملف لا يحتاج إلى تعديل عند إضافة درس جديد إلى قائمة YouTube.
  لإضافة كورس جديد: أضف بياناته فقط في window.PLATFORM_COURSES داخل content.js.
  يتم جلب أسماء الدروس وترتيبها ومددها وصورها من القائمة الأصلية عند فتح القسم.
  تُحفظ نسخة مؤقتة في المتصفح لمدة 7 أيام لتقليل الطلبات، ولا تُحفظ أكثر من
  الحد المسموح به في وثائق خدمة البيانات.
*/
(function () {
  'use strict';

  const API_ROOT = 'https://playlistduration.com/api/v1/playlist/';
  const CACHE_PREFIX = 'cs-platform-playlist-v1:';
  const CACHE_TTL = 7 * 24 * 60 * 60 * 1000;

  function readCache(playlistId) {
    try {
      const cached = JSON.parse(localStorage.getItem(CACHE_PREFIX + playlistId) || 'null');
      if (cached && cached.savedAt && Date.now() - cached.savedAt < CACHE_TTL && cached.data) return cached.data;
    } catch (_) { /* تجاهل التخزين التالف أو غير المتاح */ }
    return null;
  }

  function writeCache(playlistId, data) {
    try {
      localStorage.setItem(CACHE_PREFIX + playlistId, JSON.stringify({ savedAt: Date.now(), data }));
    } catch (_) { /* تظل القوائم قابلة للتحميل حتى لو كان التخزين ممتلئاً */ }
  }

  async function load(course) {
    if (!course || !course.playlistId) throw new Error('رابط قائمة التشغيل غير محدد.');
    const cached = readCache(course.playlistId);
    if (cached) return cached;

    const response = await fetch(API_ROOT + encodeURIComponent(course.playlistId), {
      method: 'GET',
      headers: { Accept: 'application/json' }
    });
    let data;
    try { data = await response.json(); } catch (_) { throw new Error('استجابة غير مفهومة من مصدر قائمة التشغيل.'); }
    if (!response.ok) throw new Error(data.message || data.error || `تعذر تحميل القائمة (${response.status}).`);
    if (!Array.isArray(data.videos)) throw new Error('مصدر القائمة لم يُرجع قائمة الدروس.');
    if (data.id && data.id !== course.playlistId) throw new Error('معرّف قائمة التشغيل لا يطابق الرابط المطلوب.');

    const normalized = {
      id: data.id || course.playlistId,
      title: data.title || course.title,
      url: `https://playlistduration.com/playlist/${course.playlistId}`, // رابط الإسناد الثابت للخدمة، لا نعتمد رابطاً قادماً من الاستجابة دون تحقق.
      channel: data.channel?.title || data.channelTitle || course.instructor || '',
      itemCount: Number(data.itemCount || data.videos.length),
      counted: Number(data.counted || data.videos.filter(video => !video.unavailable).length),
      totalSeconds: Number(data.totalSeconds || 0),
      unavailable: Number(data.unavailable || 0),
      videos: data.videos.map(video => ({
        n: Number(video.n || 0),
        id: String(video.id || ''),
        title: String(video.title || 'فيديو بدون عنوان'),
        seconds: Number(video.seconds || 0),
        unavailable: Boolean(video.unavailable)
      })).sort((a, b) => a.n - b.n)
    };
    writeCache(course.playlistId, normalized);
    return normalized;
  }

  function thumbnail(videoId, quality = 'mqdefault') {
    return videoId ? `https://i.ytimg.com/vi/${encodeURIComponent(videoId)}/${quality}.jpg` : '';
  }

  function formatDuration(seconds) {
    const total = Math.max(0, Number(seconds) || 0);
    if (!total) return 'المدة غير متاحة';
    const hours = Math.floor(total / 3600);
    const minutes = Math.floor((total % 3600) / 60);
    const secs = total % 60;
    return hours ? `${hours} س ${minutes} د` : (minutes ? `${minutes} د ${secs ? `${secs} ث` : ''}` : `${secs} ث`);
  }

  window.CourseCatalog = { load, thumbnail, formatDuration };
})();
