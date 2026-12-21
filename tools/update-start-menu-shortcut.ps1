param(
  [Parameter(Mandatory = $true)]
  [string]$Version
)

$ErrorActionPreference = 'Stop'
$project = Split-Path -Parent $PSScriptRoot
$installed = Join-Path $env:ProgramFiles 'IMB\IMB.exe'
$desktop = [Environment]::GetFolderPath('Desktop')
$programs = [Environment]::GetFolderPath('Programs')
$delivery = Join-Path $project 'deliverables'
if ((Get-Item -LiteralPath $installed).VersionInfo.ProductVersion -notin @($Version, "$Version.0")) {
  throw "Install IMB $Version in Program Files before updating shortcuts."
}
$expected = Join-Path $project 'release\win-unpacked\resources\app.asar'
$actual = Join-Path (Split-Path -Parent $installed) 'resources\app.asar'
if ((Get-FileHash -LiteralPath $expected).Hash -ne (Get-FileHash -LiteralPath $actual).Hash) {
  throw 'Installed IMB differs from the current build.'
}
$setup = Join-Path $delivery 'IMB Setup.exe'
if ((Get-Item -LiteralPath $setup).VersionInfo.ProductVersion -notin @($Version, "$Version.0")) {
  throw 'Run package:deliverables for the current version first.'
}
$shell = New-Object -ComObject WScript.Shell
foreach ($dir in @($desktop, $programs)) {
  $link = Join-Path $dir 'IMB.lnk'
  $shortcut = $shell.CreateShortcut($link)
  if ($shortcut.TargetPath -ne $installed -or $shortcut.IconLocation -ne "$installed,0") {
    $shortcut.TargetPath = $installed
    $shortcut.WorkingDirectory = Split-Path -Parent $installed
    $shortcut.IconLocation = "$installed,0"
    $shortcut.Description = 'IMB - Infinite Media Board'
    $shortcut.Save()
  }
  if ($shell.CreateShortcut($link).TargetPath -ne $installed) { throw "Invalid shortcut: $link" }
}
foreach ($file in 'IMB Portable.zip','IMB Web.html') {
  $source = Join-Path $delivery $file
  $target = Join-Path $desktop $file
  if ((Test-Path -LiteralPath $target) -and (Get-Item -LiteralPath $target).LinkType) { throw "Unexpected link: $target" }
  Copy-Item -LiteralPath $source -Destination $target -Force
  if ((Get-FileHash -LiteralPath $source).Hash -ne (Get-FileHash -LiteralPath $target).Hash) { throw "Copy failed: $target" }
}
[pscustomobject]@{ InstalledVersion = $Version; TargetPath = $installed; Desktop = $desktop }
