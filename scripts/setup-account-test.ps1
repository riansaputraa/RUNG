# Optional test toolchain for Windows x64. All downloads stay under tmp/.
$ErrorActionPreference = 'Stop'
$work = Join-Path (Split-Path -Parent $PSScriptRoot) 'tmp\r11-server'
New-Item -ItemType Directory -Path $work -Force | Out-Null

function Expand-RungDependency([string]$url, [string]$archive, [string]$hash) {
    $path = Join-Path $work $archive
    if (-not (Test-Path -LiteralPath $path)) {
        curl.exe --fail --location --retry 2 --output $path $url
        if ($LASTEXITCODE -ne 0) { throw "Unduhan $archive gagal." }
    }
    if ((Get-FileHash -Algorithm SHA256 -LiteralPath $path).Hash -ne $hash) {
        throw "Isi $archive berbeda dari versi yang diuji."
    }
    tar.exe -xf $path -C $work
    if ($LASTEXITCODE -ne 0) { throw "Ekstraksi $archive gagal." }
}

Expand-RungDependency 'https://github.com/PostgREST/postgrest/releases/download/v13.0.8/postgrest-v13.0.8-windows-x86-64.zip' 'postgrest-13.zip' '11961be9d2a366eaaad22742e720f72e93c39b3a4782e3295ca53471cf56b537'
Expand-RungDependency 'https://go.dev/dl/go1.27.5.windows-amd64.zip' 'go.zip' 'd32fac0b088b92c35df5c230fd5e8a71f3b68c5196c5c53dd349cbcb989e1847'
Expand-RungDependency 'https://codeload.github.com/supabase/auth/tar.gz/refs/tags/v2.200.0' 'auth-src.tar.gz' '17c4c5795f37bb3ea434826f0cb356c81f686ab09aa18f2c28e68e6c9867458a'

# GoTrue uses SO_REUSEPORT on Unix. Use Go's regular listener on Windows.
$source = Join-Path $work 'auth-2.200.0'
$file = Join-Path $source 'cmd\serve_cmd.go'
$code = [IO.File]::ReadAllText($file).Replace('"syscall"', '').Replace('"golang.org/x/sys/unix"', '')
$start = $code.IndexOf('lc := net.ListenConfig{')
$end = $code.IndexOf('listener, err := lc.Listen')
if ($start -lt 0 -or $end -le $start) { throw 'Periksa versi Supabase Auth.' }
$code = $code.Substring(0,$start) + "lc := net.ListenConfig{}" + [Environment]::NewLine + $code.Substring($end)
[IO.File]::WriteAllText($file, $code, [Text.UTF8Encoding]::new($false))
Push-Location $source
try {
    $env:GOPATH = Join-Path $work 'deps'
    $env:GOCACHE = Join-Path $work 'build'
    $env:CGO_ENABLED = '0'
    & "$work\go\bin\go.exe" build -p 4 -o "$work\auth.exe" .
    if ($LASTEXITCODE -ne 0) { throw 'Build Supabase Auth gagal.' }
} finally { Pop-Location }
