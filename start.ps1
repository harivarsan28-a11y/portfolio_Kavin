# Starts the Kavin Portfolio (PHP backend + Next.js frontend) and prints the links.
# Usage (from the project folder):  .\start.ps1
# Make sure MySQL is started in the XAMPP Control Panel first.

$root = $PSScriptRoot
$php  = 'd:\xaamp8.2\php\php.exe'

if (-not (Test-Path $php)) { Write-Host "PHP not found at $php - edit `$php in start.ps1" -ForegroundColor Red; exit 1 }

# Backend and frontend each open in their own terminal window (close a window or press Ctrl+C there to stop it)
Start-Process powershell -WorkingDirectory $root -ArgumentList '-NoExit', '-Command', "`$host.UI.RawUI.WindowTitle='Portfolio Backend :8000'; & '$php' -S localhost:8000 -t backend/public"
Start-Process powershell -WorkingDirectory "$root\frontend" -ArgumentList '-NoExit', '-Command', "`$host.UI.RawUI.WindowTitle='Portfolio Frontend :3000'; npm run dev"

Write-Host ""
Write-Host "  Kavin Portfolio is starting..." -ForegroundColor Cyan
Write-Host ""
Write-Host "  Portfolio   : http://localhost:3000" -ForegroundColor Green
Write-Host "  Admin CMS   : http://localhost:3000/admin" -ForegroundColor Green
Write-Host "  API health  : http://localhost:8000/api/health" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Ctrl+Click a link to open it in the browser." -ForegroundColor DarkGray
Write-Host ""
