$ErrorActionPreference = 'Stop'
$demoUrl = 'http://127.0.0.1:8765/effects-demo.html?v=1'
$demoRoot = $PSScriptRoot
$available = $false
try {
    $response = Invoke-WebRequest -Uri $demoUrl -UseBasicParsing -TimeoutSec 2
    $available = $response.StatusCode -eq 200
} catch {}
if (-not $available) {
    $nodePath = (Get-Command node -ErrorAction Stop).Source
    $serverPath = Join-Path $demoRoot 'cold-war-tank-server.js'
    Start-Process -FilePath $nodePath -ArgumentList ('"' + $serverPath + '"') -WorkingDirectory $demoRoot -WindowStyle Hidden
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        Start-Sleep -Milliseconds 200
        try {
            $response = Invoke-WebRequest -Uri $demoUrl -UseBasicParsing -TimeoutSec 1
            if ($response.StatusCode -eq 200) { $available = $true; break }
        } catch {}
    }
}
if ($available) { Start-Process $demoUrl }
else {
    Add-Type -AssemblyName PresentationFramework
    [System.Windows.MessageBox]::Show('체험판 서버를 시작하지 못했습니다. 8765 포트의 서버 상태를 확인해 주세요.', 'Cold War 연출 체험판') | Out-Null
}
