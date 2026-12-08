# Preflight antes de "eas build -p android --profile preview".
# Ejecutar en PowerShell DESDE la carpeta mobile (donde está package.json).
# Si PowerShell bloquea scripts: powershell -ExecutionPolicy Bypass -File .\scripts\verificar_entrega.ps1
$ErrorActionPreference = 'Stop'
$paquete = 'com.ricardo.farmastock'

function Paso($texto) { Write-Host $texto -ForegroundColor Cyan }

Paso 'Paso 1: revisar dependencias'
npm.cmd ls --depth=0
if ($LASTEXITCODE -ne 0) { throw 'npm ls encontró dependencias faltantes o inválidas' }

Paso 'Paso 2: validar tipos de TypeScript'
npx.cmd tsc --noEmit
if ($LASTEXITCODE -ne 0) { throw 'TypeScript no aprobó' }

Paso 'Paso 3: ejecutar pruebas de dominio (Vitest)'
npx.cmd vitest run
if ($LASTEXITCODE -ne 0) { throw 'Pruebas no aprobaron' }

Paso 'Paso 4: versiones compatibles con el SDK de Expo'
npx.cmd expo install --check
if ($LASTEXITCODE -ne 0) { throw 'expo install --check encontró versiones incompatibles' }

Paso 'Paso 5: comprobar salud de Expo'
npx.cmd expo-doctor
if ($LASTEXITCODE -ne 0) { throw 'expo-doctor encontró problemas' }

Paso 'Paso 6: configuración del APK (app.json y eas.json)'
$app = Get-Content app.json -Raw | ConvertFrom-Json
$eas = Get-Content eas.json -Raw | ConvertFrom-Json
if ($app.expo.android.package -ne $paquete) { throw "android.package debe ser $paquete" }
$preview = $eas.build.preview
if ($preview.android.buildType -ne 'apk') { throw 'El perfil preview debe generar un APK (buildType apk)' }
$url = $preview.env.EXPO_PUBLIC_API_URL
if (-not $url -or $url -notmatch '^https://[^/]+\.onrender\.com/api$') { throw "EXPO_PUBLIC_API_URL del perfil preview debe ser https://<servicio>.onrender.com/api (actual: $url)" }
if ((Get-Content app.json, eas.json -Raw) -match 'localhost|10\.0\.2\.2|192\.168\.') { throw 'app.json o eas.json contienen una URL local' }
if ((Get-Content app.json, eas.json -Raw) -match '(?i)password|secret|token') { throw 'app.json o eas.json parecen contener un secreto' }
Write-Host "  paquete $paquete, APK apuntando a $url" -ForegroundColor Green

Paso 'Paso 7: el backend de Render responde (hasta 90 s si está despertando)'
try {
  $salud = Invoke-RestMethod -Uri "$url/health" -TimeoutSec 90
  Write-Host "  /health -> $($salud.status)" -ForegroundColor Green
} catch {
  Write-Host "  Aviso: /health no respondió ($($_.Exception.Message)). El build puede seguir, pero revisa Render." -ForegroundColor Yellow
}

Write-Host 'Preflight aprobado. Siguiente: npx.cmd eas-cli build -p android --profile preview' -ForegroundColor Green
