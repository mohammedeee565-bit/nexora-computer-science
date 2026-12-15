/*
 * الخلفية العصبية المتحركة باستخدام Canvas دون مكتبات خارجية.
 * النقاط تمثل الخلايا العصبية والخطوط تمثل الروابط بينها.
 * يمكن تعديل الكثافة والألوان وسرعة الحركة من الدوال والثوابت التالية.
 */
(() => {
  const canvas = document.getElementById('neuralCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  let width = 0, height = 0, nodes = [], raf = 0, lastDraw = 0;
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const pointer = { x: -1000, y: -1000 };
  // لوحة الألوان: أزرق وتركواز وبنفسجي ووردي وأخضر وذهبي.
  const palette = [
    [30, 145, 255], [0, 190, 190], [139, 92, 246],
    [236, 72, 153], [14, 165, 160], [245, 158, 11]
  ];

  // حساب عدد العقد حسب مساحة الشاشة مع حد أدنى وأقصى لحماية الأداء.
  function countFor() {
    return Math.max(105, Math.min(190, Math.round((width * height) / 9500)));
  }

  // ضبط لوحة الرسم عند تغيير حجم الشاشة وإعادة توزيع العقد.
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = Array.from({ length: countFor() }, (_, i) => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - .5) * .42, vy: (Math.random() - .5) * .42,
      r: 1.35 + Math.random() * 1.45,
      phase: Math.random() * Math.PI * 2, color: palette[i % palette.length]
    }));
  }

  // رسم التوهج والروابط والنقاط المتحركة والتفاعل مع مؤشر الماوس.
  function draw(now = 0) {
    if (now - lastDraw < 28) { raf = requestAnimationFrame(draw); return; }
    lastDraw = now;
    ctx.clearRect(0, 0, width, height);
    const dark = document.body.classList.contains('dark');
    const maxDist = Math.min(190, Math.max(145, width * .13));
    const lineBase = dark ? .31 : .36;

    // Subtle colored light pools improve contrast on the daytime background.
    for (let i = 0; i < 6; i++) {
      const x = width * ((i * .197 + .08) % 1);
      const y = height * ((i * .271 + .13) % 1);
      const rgb = palette[i];
      const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.max(170, width * .17));
      glow.addColorStop(0, `rgba(${rgb.join(',')},${dark ? .075 : .065})`);
      glow.addColorStop(1, `rgba(${rgb.join(',')},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);
    }

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx; a.y += a.vy; a.phase += .022;
      if (a.x < -18 || a.x > width + 18) a.vx *= -1;
      if (a.y < -18 || a.y > height + 18) a.vy *= -1;

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], dx = a.x - b.x, dy = a.y - b.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxDist * maxDist) {
          const strength = 1 - Math.sqrt(distSq) / maxDist;
          const mixed = a.color.map((v, k) => Math.round((v + b.color[k]) / 2));
          ctx.strokeStyle = `rgba(${mixed.join(',')},${lineBase * strength * strength})`;
          ctx.lineWidth = .65 + strength * .7;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }

      const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
      if (pd < 175) {
        ctx.strokeStyle = `rgba(10,170,190,${(1 - pd / 175) * (dark ? .62 : .72)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(pointer.x, pointer.y); ctx.stroke();
      }

      const pulse = .78 + (Math.sin(a.phase) + 1) * .19;
      const radius = a.r * pulse, rgb = a.color.join(',');
      ctx.beginPath(); ctx.arc(a.x, a.y, radius * 3.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},${dark ? .12 : .14})`; ctx.fill();
      ctx.beginPath(); ctx.arc(a.x, a.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${rgb},${dark ? .92 : .98})`;
      ctx.shadowBlur = dark ? 13 : 11;
      ctx.shadowColor = `rgba(${rgb},${dark ? .72 : .56})`;
      ctx.fill(); ctx.shadowBlur = 0;
    }
    raf = requestAnimationFrame(draw);
  }

  // إعادة ضبط مساحة الرسم عند تغيير حجم نافذة المتصفح.
  window.addEventListener('resize', resize, { passive: true });
  // تتبع مؤشر الماوس لإضاءة الروابط القريبة منه.
  window.addEventListener('pointermove', e => { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
  window.addEventListener('pointerleave', () => { pointer.x = pointer.y = -1000; });
  // إيقاف الحركة في التبويبات المخفية واستئنافها عند العودة.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else { lastDraw = 0; raf = requestAnimationFrame(draw); }
  });
  // تجهيز لوحة الرسم أول مرة ثم بدء دورة الحركة.
  resize();  resize();
  raf = requestAnimationFrame(draw);
})();
