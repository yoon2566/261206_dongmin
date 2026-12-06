param([switch]$Review)
$ErrorActionPreference = 'Stop'
$gameRoot = $PSScriptRoot
$baseAddress = 'http://127.0.0.1:8765'
function Test-GameServer {
    try {
        $response = Invoke-WebRequest -Uri "$baseAddress/cold-war-tank-game.html" -UseBasicParsing -TimeoutSec 2
        return $response.StatusCode -eq 200 -and $response.Content.Contains('gameCanvas')
    } catch { return $false }
}
if (-not (Test-GameServer)) {
    $nodePath = (Get-Command node -ErrorAction Stop).Source
    Start-Process -FilePath $nodePath -ArgumentList 'cold-war-tank-server.js' -WorkingDirectory $gameRoot -WindowStyle Hidden
    for ($attempt = 0; $attempt -lt 15; $attempt++) {
        Start-Sleep -Milliseconds 300
        if (Test-GameServer) { break }
    }
}
if (-not (Test-GameServer)) { throw 'COLD WAR server could not start on port 8765.' }
$targetPage = if ($Review) { 'infantry-overhead-review.html' } else { 'cold-war-tank-game.html' }
Start-Process "$baseAddress/$targetPage`?v=20261129-flags15"

