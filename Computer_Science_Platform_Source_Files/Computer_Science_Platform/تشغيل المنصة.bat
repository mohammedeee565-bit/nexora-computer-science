@echo off
REM ============================================================
REM ملف تشغيل محلي لمنصة الحاسب الآلي على Windows.
REM يشغل خادم Python محلياً على المنفذ 8000 ويفتح المتصفح.
REM يتطلب تثبيت Python واستخدام الأمر py أو python.
REM ============================================================
chcp 65001 >nul
cd /d "%~dp0"
set PORT=8000
echo ==============================================
echo      منصة الحاسب الآلي - تشغيل محلي
echo ==============================================
echo.
start "" cmd /c "timeout /t 2 /nobreak ^>nul ^& start http://127.0.0.1:%PORT%"
where py >nul 2>nul
if %errorlevel%==0 (
    py -m http.server %PORT%
) else (
    python -m http.server %PORT%
)
echo.
echo تم إيقاف خادم المنصة.
pause
