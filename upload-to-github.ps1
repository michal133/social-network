# העלאת הפרויקט ל-GitHub - הריצי: powershell -ExecutionPolicy Bypass -File upload-to-github.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host "=== בודק Git ===" -ForegroundColor Cyan
git --version

if (-not (Test-Path .git)) {
    git init
    Write-Host "Git repository נוצר" -ForegroundColor Green
}

if (-not (Test-Path .gitignore)) {
    @("node_modules/", "dist/", ".env", "*.log", ".DS_Store") | Set-Content .gitignore
}

Write-Host "=== מוסיף קבצים ===" -ForegroundColor Cyan
git add .
if (git diff --cached --name-only | Select-String '\.env$') {
    git reset HEAD -- server/.env .env 2>$null
    Write-Host "הוסר .env מה-commit (בטיחות)" -ForegroundColor Yellow
}

$status = git status --short
if (-not $status) {
    Write-Host "אין שינויים ל-commit" -ForegroundColor Yellow
} else {
    git commit -m "Initial commit: social network project"
    Write-Host "Commit נוצר" -ForegroundColor Green
}

Write-Host "=== בודק GitHub CLI ===" -ForegroundColor Cyan
gh auth status

git branch -M main

$repoUrl = "https://github.com/michal133/social-network.git"
$exists = $false
try {
    gh repo view michal133/social-network --json url -q .url 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { $exists = $true }
} catch {}

if ($exists) {
    Write-Host "Repository כבר קיים - דוחף..." -ForegroundColor Cyan
    if (-not (git remote get-url origin 2>$null)) {
        git remote add origin $repoUrl
    }
    git push -u origin main
} else {
    Write-Host "יוצר repository חדש..." -ForegroundColor Cyan
    gh repo create social-network --public --source=. --remote=origin --push
}

Write-Host ""
Write-Host "סיום! הפרויקט אמור להיות ב:" -ForegroundColor Green
Write-Host "https://github.com/michal133/social-network" -ForegroundColor Green
