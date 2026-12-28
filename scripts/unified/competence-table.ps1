param([string]$Destination,[string]$Mode)
$ErrorActionPreference='Stop'
[Console]::InputEncoding = [System.Text.UTF8Encoding]::new($false)
$items = [Console]::In.ReadToEnd() | ConvertFrom-Json
if($items.Count -ne 18){throw 'Size'}
Add-Type -AssemblyName System.Drawing
$bitmap=[System.Drawing.Bitmap]::new(1120,1240)
$surface=[System.Drawing.Graphics]::FromImage($bitmap)
$surface.TextRenderingHint=[System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$surface.Clear([System.Drawing.Color]::White)
function Write-TableText([string]$Value,[int]$X,[int]$Y,[int]$Width,[int]$Size,[string]$Ink,[bool]$Bold=$false){
  $style=if($Bold){[System.Drawing.FontStyle]::Bold}else{[System.Drawing.FontStyle]::Regular}
  $font=[System.Drawing.Font]::new('Segoe UI',$Size,$style,[System.Drawing.GraphicsUnit]::Pixel)
  $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($Ink))
  try {
    $box=$surface.MeasureString($Value,$font)
    if($box.Width -gt $Width -or $Y+$box.Height -gt $bitmap.Height){throw 'Size'}
    $surface.DrawString($Value,$font,$brush,[float]$X,[float]$Y)
  }finally{$brush.Dispose();$font.Dispose()}
}
function Write-TableBand([int]$Y,[int]$Height,[string]$Ink){
  $brush=[System.Drawing.SolidBrush]::new([System.Drawing.ColorTranslator]::FromHtml($Ink))
  $surface.FillRectangle($brush,20,$Y,1080,$Height)
  $brush.Dispose()
}
$dark='#163448'
$sub='#435f6d'
$accent='#056950'
Write-TableText 'HID × GSA     /     PRÉVISION SUR LE SOCLE U209n' 36 19 1040 20 $accent $true
Write-TableText 'Les 18 jeux déjà entamés sur les 78 ouverts' 34 51 1055 39 $dark $true
Write-TableText 'En vert, mes quatre premiers choix selon la part des niveaux déjà franchie.' 36 112 1050 25 $sub
Write-TableBand 166 49 $dark
Write-TableText 'Jeu' 40 175 155 22 '#ffffff' $true
Write-TableText 'Franchis' 195 175 153 22 '#ffffff' $true
Write-TableText 'Restent' 354 175 133 22 '#ffffff' $true
Write-TableText 'Professeur' 496 175 152 22 '#ffffff' $true
Write-TableText 'Famille majoritaire observée' 666 175 420 22 '#ffffff' $true
for($i=0;$i -lt $items.Count;$i++){
  $r=$items[$i]
  $y=216+49*$i
  $ink=$dark
  if($i -lt 4){Write-TableBand $y 48 '#d8f1e7';$ink=$accent}
  elseif($i%2 -eq 0){Write-TableBand $y 48 '#f0f5f7'}
  $source=if($r.teacher){'Oui'}else{'Non'}
  Write-TableText $r.code 40 ($y+6) 150 26 $ink $true
  Write-TableText ("{0} / {1}" -f $r.won,$r.levels) 195 ($y+7) 150 24 $ink $true
  Write-TableText $r.left 354 ($y+7) 130 24 $dark
  Write-TableText $source 496 ($y+7) 152 24 $sub
  Write-TableText $r.link 666 ($y+7) 417 23 $dark
}
Write-TableText 'Famille retenue si elle choisit plus de la moitié des gestes des niveaux gagnés.' 36 1116 1050 22 $sub
Write-TableText 'Aucun geste des niveaux bloqués utilisé. La difficulté restante est inconnue.' 36 1150 1050 22 $sub
Write-TableText 'Les 60 jeux sans niveau gagné restent sans classement.' 36 1184 1050 22 $sub
$memory=[System.IO.MemoryStream]::new()
try{
  $bitmap.Save($memory,[System.Drawing.Imaging.ImageFormat]::Png)
  if($Mode -eq 'create'){
    $file=[System.IO.File]::Open($Destination,[System.IO.FileMode]::CreateNew)
    try{$memory.WriteTo($file)}finally{$file.Dispose()}
  }
  if(-not [System.Linq.Enumerable]::SequenceEqual([System.IO.File]::ReadAllBytes($Destination),$memory.ToArray())){
    # Text is checked exactly in the accompanying Markdown file. Font smoothing
    # can change isolated edge pixels across fresh Windows processes.
    $prior=[System.Drawing.Bitmap]::new($Destination)
    try{
      if($prior.Size -ne $bitmap.Size){throw 'Size'}
      $bytes=foreach($img in @($prior,$bitmap)){
        $bounds=[System.Drawing.Rectangle]::new(0,0,$img.Width,$img.Height)
        $data=$img.LockBits($bounds,[System.Drawing.Imaging.ImageLockMode]::ReadOnly,[System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try{
          $block=[int[]]::new($img.Width*$img.Height)
          [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0,$block,0,$block.Length)
          Write-Output -NoEnumerate $block
        }finally{$img.UnlockBits($data)}
      }
      Add-Type -TypeDefinition 'public static class CompareTablePixels {
        public static bool Matches(int[] a,int[] b){
          if(a.Length!=b.Length)return false;
          int different=0;
          for(int j=0;j<a.Length;j++)if(a[j]!=b[j]&&++different>64)return false;
          return true;
        }
      }'
      if(-not [CompareTablePixels]::Matches($bytes[0],$bytes[1])){throw 'Verification'}
    }finally{$prior.Dispose()}
  }
}finally{$surface.Dispose();$memory.Dispose();$bitmap.Dispose()}
