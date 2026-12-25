@echo off
setlocal

where node >nul 2>&1
if errorlevel 1 (
    echo Khong tim thay Node.js de mo trang.
    pause
    exit /b 1
)

node "%~dp0serve.js" --open
if errorlevel 1 pause
