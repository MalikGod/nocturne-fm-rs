@echo off
title Nocturne FM (Rust / Tauri v2) - Build Windows 11
cd /d "%~dp0"
echo [1/2] Verificando Rust e Tauri CLI...
where cargo >nul 2>&1 || (echo ERRO: Instale o Rust em https://rustup.rs & pause & exit /b 1)
where cmake >nul 2>&1 || (echo AVISO: CMake nao encontrado no PATH. Instale com: winget install Kitware.CMake)
echo [2/2] Compilando Nocturne FM (Rust Release)...
cargo tauri build
if errorlevel 1 (
  echo.
  echo Falha na compilacao. Verifique LEIA-ME-RUST-WINDOWS11.md
  pause
  exit /b 1
)
echo.
echo PRONTO! Binario em: src-tauri\target\release\nocturne-fm-rs.exe
pause
