---
name: self-host-images
type: orc-plan
status: APPROVED
source_brainstorm: none
planner: codex/n/a
implementer: none
dispatch: none
created: 2026-12-10
phases: 0/1
size: L
files: 25
plan_time: pending
plan_usage: pending
review: none
reviewer: n/a
review_rounds: 0
findings: 0
fixed: 0
dropped: 0
fix_cats: {}
fix_roots: {}
---

# Plan: self-host-images

## Plan (approved)

Self-host all 17 Imgur images and the Playful Planes banner, and point the Different Doors page at its existing local animated GIF. Preserve artwork, dimensions, transparency, page layout and the three third-party ModFest badges.

### Overview

| Phase | Goal | Files | Steps | parallel_safe | Effort hint | Size |
|---|---|---:|---:|---|---|---|
| P1 | Prepare assets, update references and verify page parity | 25 | 4 | no | medium | L |

Size L · 1 phase · 25 files · 0 parallel_safe · longest chain P1 · risk medium (fallback availability and image fidelity). The file count is 18 new assets and seven edited Markdown files. Use GitHub Copilot `mai-code-2-flash` for later implementation. Approved by the maintainer on 2026-12-10.

### Design decisions

- Use the exact root-relative paths below. The existing site has an empty `baseurl` and uses root-relative local image URLs.
- Prefer the exact maintainer PNG export for each of the 17 images. Use its current remote copy if that export is absent. Take the Playful Planes banner from its existing GitHub URL and reuse the tracked Different Doors GIF. Record one source per image in the P1 run log using the export path, remote image ID, or existing local path.
- Preserve a correctly sized PNG byte for byte when possible, including transparency. If resize is needed, use nearest-neighbour by default. Require the source and target aspect ratios to agree within one source pixel of rounding in at least one dimension. Escalate a larger discrepancy, a present but unreadable export, unexpected image content or an unavailable fallback. The worker should report the affected image and retain its current reference until the input is resolved.
- Store `blocks_banner` as WebP at quality 85. Keep the distinct Playful Planes name `playful_planes_banner.png` because `assets/img/playful-planes/banner.png` is already tracked.
- Keep the image IDs in this plan and reconstruct the legacy URLs at runtime. The repository-wide hostname check also applies to the plan and its run log.

### P1 · Prepare assets, update references and verify page parity

- **depends_on** none
- **parallel_safe** no
- **effort hint** medium
- **Files** Create the 18 exact paths in the manifest below. Modify the seven Markdown files in the reference map. The Different Doors GIF is a read-only input.
- **docs** none. Record provenance and verification in the plan run log.
- **Ripple tests** No direct test or fixture references were found for the migrated URLs or named images. Check the Fright’s Delight version override and every version inheriting the shared content in Edge. These are paths-only changes with visual parity as acceptance, so the home README captures need no refresh.

#### 1. Prepare the environment and capture the baseline

Run from the repository root in PowerShell. Confirm the branch and existing edits with `git status --short --branch`. Use Ruby and Bundler per `AGENTS.md`. If dependencies are absent, run `bundle install` and `npm --prefix _e2e ci`. Use Python 3 with Pillow and Microsoft Edge. Set up Pillow in a temporary venv.

~~~powershell
$imgRun = Join-Path ([IO.Path]::GetTempPath()) ("chefmooon-images-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $imgRun | Out-Null
py -3 -m venv (Join-Path $imgRun 'venv')
if ($LASTEXITCODE -ne 0) { throw 'Python venv creation failed' }
$imgPython = Join-Path $imgRun 'venv/Scripts/python.exe'
& $imgPython -m pip install Pillow
if ($LASTEXITCODE -ne 0) { throw 'Pillow installation failed' }
~~~

Use the Edge procedure under Checks to save before screenshots while the source URLs are still present. If an old image fails to render, record that page and compare the resulting local image with the matching original asset in Edge. Stop the baseline server before changing files.

#### 2. Prepare and validate the 18 new files

Paste this manifest and command block in the same PowerShell session. The last field is the old remote image ID. The block creates outputs in the temporary directory first.

~~~powershell
$imgManifest = @'
folder,file,width,height,id
breeze-bounce,blocks_banner.png,1920,777,Od5GW2P
colourful-clocks,pocket_watch_showcase.png,1200,200,5QPXpoC
colourful-clocks,pendulum_showcase.png,1200,200,gUJwaqQ
frights-delight,undead_hunger_icon.png,96,96,eF2EUG5
frights-delight,fortified_mind_icon.png,96,96,TEX8dZ4
frights-delight,hysteria_icon.png,96,96,ru335b0
frights-delight,chills_icon.png,96,96,O7SDhsz
frights-delight,slime_walk_icon.png,96,96,vlbMV1t
frights-delight,cobwebbed_icon.png,96,96,rNE1fCG
frights-delight,infected_icon.png,96,96,ogidyZx
ubes-delight,lumpia.png,64,64,On5HcO6
ubes-delight,arroz_caldo.png,64,64,H30cAy0
ubes-delight,halo_halo.png,64,64,5VV05F5
ubes-delight,ube_cake.png,64,64,LMJSoLt
ubes-delight,ube_cake_slice.png,64,64,peNGIbr
ubes-delight,ensaymada.png,64,64,6Wl5Mep
ubes-delight,ube_ensaymada.png,64,64,THvM8N0
playful-planes,playful_planes_banner.png,1920,540,github
'@ | ConvertFrom-Csv
$imgLegacyBase = 'https://i.' + 'imgur' + '.com/'
$imgPlanesUrl = 'https://raw.githubusercontent.com/ChefMooon/playful-planes/refs/heads/fabric-1.21.8/img/playful_planes_banner.png'
$imgDoorsUrl = 'https://raw.githubusercontent.com/ChefMooon/different-doors/refs/heads/1.21.1-multi/img/double_doors.gif'
$imgConvert = @'
from pathlib import Path
import shutil
import sys
from PIL import Image

source, destination, width, height, require_alpha = sys.argv[1:]
target = (int(width), int(height))
fmt = "WEBP" if destination.endswith(".webp") else "PNG"

with Image.open(source) as image:
    image.load()
    assert getattr(image, "n_frames", 1) == 1, "Unexpected animated input"
    assert image.format == "PNG", f"Expected PNG input, got {image.format}"
    assert max(image.size) >= (16 if min(target) <= 96 else 100), "Unexpected tiny input"
    pixels = image.convert("RGBA")
    if require_alpha == "yes":
        assert pixels.getchannel("A").getextrema()[0] < 255, "Missing transparency"
    w, h = pixels.size
    tw, th = target
    if pixels.size != target:
        assert abs(w * th - h * tw) <= max(tw, th), "Unexpected aspect ratio"
        pixels = pixels.resize(target, Image.Resampling.NEAREST)
    if fmt == "PNG" and image.size == target:
        shutil.copyfile(source, destination)
    elif fmt == "WEBP":
        pixels.save(destination, format=fmt, quality=85)
    else:
        pixels.save(destination, format=fmt)

with Image.open(destination) as result:
    result.load()
    assert result.format == fmt and result.size == target
    if require_alpha == "yes":
        assert result.convert("RGBA").getchannel("A").getextrema()[0] < 255
print(f"{Path(destination).name} {fmt} {target[0]}x{target[1]}")
'@
$imgConvertPath = Join-Path $imgRun 'convert.py'
Set-Content -LiteralPath $imgConvertPath -Value $imgConvert -Encoding UTF8
foreach ($row in $imgManifest) {
  $outName = if ($row.file -eq 'blocks_banner.png') { 'blocks_banner.webp' } else { $row.file }
  $row | Add-Member -NotePropertyName output -NotePropertyValue $outName
  $row | Add-Member -NotePropertyName url -NotePropertyValue (
    $(if ($row.id -eq 'github') { $imgPlanesUrl } else { "$imgLegacyBase$($row.id).png" })
  )
  $export = "_originals/$($row.folder)/$($row.file)"
  $inputPath = $export
  $sourceLabel = $export
  if ($row.id -eq 'github' -or !(Test-Path -LiteralPath $export -PathType Leaf)) {
    $inputPath = Join-Path $imgRun "input-$($row.file)"
    curl.exe --fail --location --silent --show-error --retry 2 --max-time 60 --output $inputPath $row.url
    if ($LASTEXITCODE -ne 0) { throw "Download failed for $($row.file)" }
    $sourceLabel = if ($row.id -eq 'github') { 'GitHub banner URL from plan' } else { "Imgur ID $($row.id)" }
  }
  $alpha = if ($row.folder -eq 'colourful-clocks') { 'yes' } else { 'no' }
  & $imgPython $imgConvertPath $inputPath (Join-Path $imgRun $row.output) $row.width $row.height $alpha
  if ($LASTEXITCODE -ne 0) { throw "Invalid image $($row.file) from $sourceLabel" }
  "$($row.folder)/$($row.output) <- $sourceLabel"
}
$imgDoorDownload = Join-Path $imgRun 'remote-double-doors.gif'
curl.exe --fail --location --silent --show-error --retry 2 --max-time 60 --output $imgDoorDownload $imgDoorsUrl
if ($LASTEXITCODE -ne 0) { throw 'Could not verify Different Doors GIF identity' }
if ((Get-FileHash $imgDoorDownload).Hash -ne (Get-FileHash 'assets/img/different-doors/double_door.gif').Hash) {
  throw 'Different Doors GIF differs from its remote source'
}
~~~

Inspect the temporary output artwork during the Edge comparison. An HTTP 200 or successful image decode alone can also represent a placeholder. Save the source lines to the P1 run log after completing the checks. For the GIF, record the tracked local path and matching SHA-256.

#### 3. Publish assets and replace the 26 URL occurrences

For each manifest row, copy the temporary `output` file to `assets/img/<folder>/<output>` and replace the old URL with `/assets/img/<folder>/<output>` in the mapped file(s). These directories already exist. The old URLs are built in step 2 and the filenames are case-sensitive.

| Folder or asset | Markdown paths | Replacements |
|---|---|---:|
| breeze-bounce | `minecraft-mod/breezebounce/breezebounce.md` | 1 |
| colourful-clocks | `minecraft-mod/colourfulclocks/colourfulclocks.md` | 2 |
| frights-delight | `minecraft-mod/frightsdelight/wiki/_shared/item-details.md` | 7 |
| frights-delight | `minecraft-mod/frightsdelight/wiki/1.21.1/item-details.md` | 7 |
| ubes-delight | `minecraft-mod/ubesdelight/ubes-delight.md` | 7 |
| playful-planes | `minecraft-mod/playfulplanes/playful-planes.md` | 1 |
| Existing Different Doors GIF | `minecraft-mod/different-doors/differentdoors.md` | 1 |

For Different Doors replace exactly the value of `$imgDoorsUrl` with `/assets/img/different-doors/double_door.gif`. Preserve alt text, Markdown and HTML syntax, front matter, whitespace, LF endings and final newlines. Keep the Carnival, 1.21 and Toybox ModFest badges and their links. Check destination files before copying and investigate any unexpected existing file. If resuming after an interruption, compare each already copied asset and updated reference with the mapping before continuing.

For a fresh run, apply these replacements and copies in the same PowerShell session after step 2 passes.

~~~powershell
$imgFiles = [ordered]@{
  'minecraft-mod/breezebounce/breezebounce.md' = 'breeze-bounce'
  'minecraft-mod/colourfulclocks/colourfulclocks.md' = 'colourful-clocks'
  'minecraft-mod/frightsdelight/wiki/_shared/item-details.md' = 'frights-delight'
  'minecraft-mod/frightsdelight/wiki/1.21.1/item-details.md' = 'frights-delight'
  'minecraft-mod/ubesdelight/ubes-delight.md' = 'ubes-delight'
  'minecraft-mod/playfulplanes/playful-planes.md' = 'playful-planes'
}
$imgEdits = @{}
foreach ($file in $imgFiles.Keys) {
  $contents = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $file).Path)
  foreach ($row in ($imgManifest | Where-Object folder -eq $imgFiles[$file])) {
    if ([regex]::Matches($contents, [regex]::Escape($row.url)).Count -ne 1) {
      throw "Unexpected occurrence count for $($row.file) in $file"
    }
    $contents = $contents.Replace($row.url, "/assets/img/$($row.folder)/$($row.output)")
  }
  $imgEdits[$file] = $contents
}
$imgDoorsPage = 'minecraft-mod/different-doors/differentdoors.md'
$contents = [IO.File]::ReadAllText((Resolve-Path -LiteralPath $imgDoorsPage).Path)
if ([regex]::Matches($contents, [regex]::Escape($imgDoorsUrl)).Count -ne 1) {
  throw 'Unexpected Different Doors URL occurrence count'
}
$imgEdits[$imgDoorsPage] = $contents.Replace($imgDoorsUrl, '/assets/img/different-doors/double_door.gif')
foreach ($row in $imgManifest) {
  $asset = "assets/img/$($row.folder)/$($row.output)"
  if (Test-Path -LiteralPath $asset) { throw "Destination already exists: $asset" }
}
foreach ($row in $imgManifest) {
  [IO.File]::Copy((Join-Path $imgRun $row.output), [IO.Path]::GetFullPath("assets/img/$($row.folder)/$($row.output)"))
}
foreach ($file in $imgEdits.Keys) {
  [IO.File]::WriteAllText((Resolve-Path -LiteralPath $file).Path, $imgEdits[$file], [Text.UTF8Encoding]::new($false))
}
~~~

#### 4. Verify

Run the checks below and record the actual results in the P1 run log. If a check fails, resolve in-scope image or reference errors and rerun it. Report unrelated baseline failures with evidence.

**Phase acceptance and focused checks**

- Before edits, the hostname search finds 24 references across five Markdown files and the URL extraction finds 17 distinct source URLs. The count was confirmed in the planning checkout. After edits, `git diff --check` passes and the seven Markdown diffs contain exactly the URL substitutions above.
- The Pillow checks pass for all 18 new files. Both clock strips retain transparent pixels, and the GIF SHA-256 matches the previous remote file. Test both source branches by inspecting the log when the device has a mixture of available and absent exports.
- The diff and `git status --short --untracked-files=all` show only the planned paths and any pre-existing work. The 18 files appear under their exact paths in the new `_site/assets/img/`.

### Overall acceptance and checks

From the repository root after the edits, run these commands. The regex reconstructs the hostname check without creating a literal match in this plan. Expect exit code 1 from both `rg` commands (zero matches). Expect exit code 0 from the build and HTMLProofer.

~~~powershell
git diff --check
$imgHostPattern = 'imgur' + '\.com'
rg -ni --hidden -g '!.git' -g '!_site/**' $imgHostPattern .
if ($LASTEXITCODE -ne 1) { throw 'Hostname scan returned matches or failed' }
bundle exec jekyll build
if ($LASTEXITCODE -ne 0) { throw 'Jekyll build failed' }
rg -ni --no-ignore $imgHostPattern _site -g '*.html' -g '*.css' -g '*.js'
if ($LASTEXITCODE -ne 1) { throw 'Built site hostname scan returned matches or failed' }
bundle exec htmlproofer ./_site --assume-extension=.html --disable-external --root-dir (Resolve-Path _site).Path
if ($LASTEXITCODE -ne 0) { throw 'HTMLProofer failed' }
~~~

**Edge visual parity (implementer).** In a separate terminal, build and serve the current sources with the following command. Confirm the intended Jekyll instance owns the port.

~~~powershell
bundle exec jekyll serve --host 127.0.0.1 --port 4178
~~~

From the original PowerShell session, capture the routes below before editing and again after building and serving the new version. Use only Microsoft Edge through Playwright's `msedge` channel. If Edge is unavailable, report the visual check as blocked.

~~~powershell
$imgRoutes = @('/breezebounce/', '/colourfulclocks/', '/ubesdelight/', '/playfulplanes/', '/differentdoors/')
$imgRoutes += @('1.19.2','1.20.1','1.21.1','1.21.5','1.21.8','1.21.10','1.21.11') |
  ForEach-Object { "/frightsdelight/wiki/$_/item-details" }
$imgStage = 'before' # Set to 'after' for the second run.
foreach ($route in $imgRoutes) {
  $shot = $route.Trim('/').Replace('/', '-')
  foreach ($viewport in @('1440,900','390,844')) {
    $suffix = $viewport.Replace(',', 'x')
    node _e2e/node_modules/playwright/cli.js screenshot --channel=msedge --viewport-size=$viewport --wait-for-timeout=1500 --full-page "http://127.0.0.1:4178$route" (Join-Path $imgRun "$imgStage-$shot-$suffix.png")
    if ($LASTEXITCODE -ne 0) { throw "Edge capture failed for $route at $viewport" }
  }
}
~~~

Compare each before/after pair at the same width. Confirm the same artwork and placement, legible pixel-art edges, transparent clock images, preserved banner framing, and visible animation on Different Doors. Animation frames and WebP encoding may produce pixel differences. In Edge DevTools Network, reload and check that the migrated image requests return 200 from the local server and the three badge URLs still come from their current external host. Check the Fright’s Delight 1.21.1 override and all six consumers of the shared Markdown. Stop your Jekyll server when done. Report routes checked and any missing baseline evidence.

### Risks and open questions

- No open product decisions. The planning checkout had no `_originals` directory. The implementation device may have a different export inventory.
- Planning verified the source references, paths, tracked GIF and wiki inheritance. Remote bytes, GIF identity, build and Edge parity are implementation-time checks. If a fallback fails or returns the wrong artwork, the maintainer must supply a usable copy for that row.

### Out of scope

Page layout or text changes, badge migration, owner export work, other external-image migration, new repo scripts, commits, pushes, merges and release work.

## Run log

<!-- run-log-end -->
