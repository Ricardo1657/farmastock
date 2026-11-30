# Ejecutar en PowerShell DESDE la carpeta mobile (donde está package.json).
$ErrorActionPreference = 'Stop'
Write-Host 'Paso 1: revisar dependencias' -ForegroundColor Cyan
npm ls --depth=0
Write-Host 'Paso 2: validar tipos de TypeScript' -ForegroundColor Cyan
npx tsc --noEmit
if ($LASTEXITCODE -ne 0) { throw 'TypeScript no aprobó' }
Write-Host 'Paso 3: ejecutar pruebas de dominio (Vitest)' -ForegroundColor Cyan
npx vitest run
if ($LASTEXITCODE -ne 0) { throw 'Pruebas no aprobaron' }
Write-Host 'Paso 4: comprobar salud de Expo' -ForegroundColor Cyan
npx expo-doctor
Write-Host 'Recuerda probar el emulador y el backend manualmente (CONTROL_QA.md).' -ForegroundColor Yellow
