# Nocturne FM v2 (Rust · Tauri v2) — Guia Rápido Windows 11

## Pré-requisitos (apenas na 1ª vez no Windows 11)
1. **Rust (rustup):** https://rustup.rs (`winget install Rustlang.Rustup`)
2. **Visual Studio Build Tools (C++):** `winget install Microsoft.VisualStudio.2022.BuildTools` (marque *Desenvolvimento para desktop com C++*)
3. **CMake** (necessário p/ `opus2` do Discord): `winget install Kitware.CMake`
4. **Tauri CLI:** `cargo install tauri-cli --version "^2"`
5. *(Opcional p/ YouTube direto sem travar)* **yt-dlp** no PATH: `winget install yt-dlp.yt-dlp`

## Compilar e Gerar `.exe` (~10–15 MB)
No PowerShell, dentro da pasta `nocturne-fm-rs`:
```powershell
cargo tauri build
```
O executável final leve ficará em:
`src-tauri\target\release\nocturne-fm-rs.exe` (e instalador em `src-tauri\target\release\bundle\nsis\`).

> **Seus dados estão preservados:** o app lê o mesmo `%APPDATA%\nocturne-fm\nocturne-config.json` da versão anterior (token do Discord, atalhos e estados salvos).
