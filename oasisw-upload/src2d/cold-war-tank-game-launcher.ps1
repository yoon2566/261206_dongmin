$launcherRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$serverScript = Join-Path $launcherRoot 'cold-war-tank-server.js'
$cacheBuster = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
$gameUrl = "http://127.0.0.1:8765/cold-war-tank-game.html?v=$cacheBuster"
$serverProcess = Start-Process -FilePath 'node.exe' -ArgumentList @($serverScript) -PassThru -WindowStyle Hidden

try {
    $serverReady = $false
    for ($attempt = 0; $attempt -lt 20; $attempt++) {
        try {
            Invoke-WebRequest -Uri 'http://127.0.0.1:8765/cold-war-tank-game.html' -UseBasicParsing -TimeoutSec 1 | Out-Null
            $serverReady = $true
            break
        }
        catch {
            Start-Sleep -Milliseconds 200
        }
    }
    if (!$serverReady) { throw '게임 서버를 시작하지 못했습니다.' }
    Start-Process $gameUrl
    Write-Host '게임을 브라우저에서 열었습니다.'
    Write-Host '게임을 마치면 이 창에서 Enter 키를 눌러 음악 서버를 종료하세요.'
    Read-Host | Out-Null
}
finally {
    if ($serverProcess -and !$serverProcess.HasExited) {
        Stop-Process -Id $serverProcess.Id
    }
}
