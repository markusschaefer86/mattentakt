# Erzeugt das MattenTakt-App-Logo (Ring + M) als PNG.
# Aufruf:  powershell -ExecutionPolicy Bypass -File .\scripts\make-app-logo.ps1 -Path ..\assets\app-logo.png
param(
  [Parameter(Mandatory = $true)][string]$Path,
  [int]$Size = 512,
  [double]$ContentScale = 1.0
)

Add-Type -AssemblyName System.Drawing

$Path = [System.IO.Path]::GetFullPath($Path)
New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Path) | Out-Null

$bmp = New-Object System.Drawing.Bitmap($Size, $Size)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# Hintergrund: Mattenblau als Verlauf (angelehnt an die UWW-Matte)
$rect = New-Object System.Drawing.Rectangle(0, 0, $Size, $Size)
$from = [System.Drawing.Color]::FromArgb(255, 22, 78, 168)
$to = [System.Drawing.Color]::FromArgb(255, 7, 30, 74)
$bg = New-Object System.Drawing.Drawing2D.LinearGradientBrush($rect, $from, $to, 45)
$g.FillRectangle($bg, $rect)
$bg.Dispose()

$cx = $Size / 2.0
$cy = $Size / 2.0
$r = $Size * 0.30 * $ContentScale
$penW = [Math]::Max(2.0, $Size * 0.062 * $ContentScale)

# Ring-Spur in dunklem Rot, Fortschritt in hellem Rot
$track = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 133, 27, 42), [float]$penW)
$g.DrawEllipse($track, [float]($cx - $r), [float]($cy - $r), [float](2 * $r), [float](2 * $r))
$track.Dispose()

# Fortschrittsbogen in Rot (270 Grad, oben startend)
$arc = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(255, 224, 38, 56), [float]$penW)
$arc.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
$arc.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
$g.DrawArc($arc, [float]($cx - $r), [float]($cy - $r), [float](2 * $r), [float](2 * $r), -90, 270)
$arc.Dispose()

# "M" in der Mitte
$families = (New-Object System.Drawing.Text.InstalledFontCollection).Families | ForEach-Object { $_.Name }
if ($families -contains 'Segoe UI Black') { $family = 'Segoe UI Black' }
elseif ($families -contains 'Arial Black') { $family = 'Arial Black' }
else { $family = 'Arial' }

$fontSize = [float]($Size * 0.255 * $ContentScale)
$font = New-Object System.Drawing.Font($family, $fontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
$fmt = New-Object System.Drawing.StringFormat
$fmt.Alignment = [System.Drawing.StringAlignment]::Center
$fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
$textRect = New-Object System.Drawing.RectangleF(0, 0, $Size, $Size)
$g.DrawString('M', $font, $white, $textRect, $fmt)

$white.Dispose()
$font.Dispose()
$g.Dispose()
$bmp.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()

Write-Host "Logo geschrieben: $Path"
