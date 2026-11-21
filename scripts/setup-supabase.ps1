# Asks for the Supabase Project URL and publishable key and saves them to .env.local,
# keeping every other line (such as GEMINI_API_KEY) untouched. Run from the lingora folder.
$path = Join-Path (Get-Location) ".env.local"

Write-Host "Supabase dashboard -> Project Settings -> Data API (URL) and API Keys (publishable key)." -ForegroundColor Cyan
$url = (Read-Host "Project URL (https://xxxx.supabase.co)").Trim().TrimEnd("/")
$key = (Read-Host "Publishable key (starts with sb_publishable_)").Trim().Trim('"', "'")

if ($url -notmatch '^https://[a-z0-9-]+\.supabase\.co$') {
    Write-Host "That does not look like a Supabase Project URL. Nothing was changed." -ForegroundColor Yellow
    exit 1
}
if (-not $key) {
    Write-Host "No key entered. Nothing was changed." -ForegroundColor Yellow
    exit 1
}

$lines = @()
if (Test-Path $path) {
    $lines = Get-Content $path | Where-Object { $_ -notmatch '^NEXT_PUBLIC_SUPABASE_(URL|PUBLISHABLE_KEY)=' }
}
$lines += "NEXT_PUBLIC_SUPABASE_URL=$url"
$lines += "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=$key"
[IO.File]::WriteAllText($path, (($lines -join "`n") + "`n"), (New-Object Text.UTF8Encoding $false))

Write-Host "Saved to .env.local. You can close this tab and tell Claude it's done." -ForegroundColor Green
