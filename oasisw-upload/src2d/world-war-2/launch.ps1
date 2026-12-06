$ww2AppRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$ww2Entry = Join-Path $ww2AppRoot 'index.html'
Start-Process -FilePath $ww2Entry
