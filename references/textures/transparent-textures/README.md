# Transparent Textures（2026-12-24）

來源：https://www.transparenttextures.com/ ，透明 PNG，用 `background-repeat` 直接鋪。比較圖在 `design/wall-textures.png`。

牆面選了 **natural-paper**：底色 #EBE8E1，原尺寸平鋪，不透明度 100%。已鋪在 Figma 的 P 首頁和四張單頁。

授權：CC BY-SA 3.0，依原始專案 Subtle Patterns 的說明（https://github.com/atlemo/SubtlePatterns ，裡面有 `natural_paper.png`）。放進網站時要標示作者、來源和授權，例如頁尾寫「牆面材質：Natural Paper，Mihaela Hinayon，Subtle Patterns，CC BY-SA 3.0」。改過的材質也要用同樣的授權。其他張選用前，先確認在不在那個專案裡。

| 檔案 | 作者 | 尺寸 |
|---|---|---|
| natural-paper | Mihaela Hinayon | 523×384 |
| paper-fibers | Heliodor jalba | 410×410 |
| textured-paper | Stephen Gilbert | 500×500 |
| rice-paper-2 | Atle Mo | 485×485 |
| soft-wallpaper | Atle Mo | 666×666 |
| concrete-wall-2 | Atle Mo | 597×545 |
| french-stucco | Christopher Buecheler | 400×355 |
| groovepaper | Isaac | 300×300 |
| mocha-grunge | Joel Klein | 400×400 |
| old-moon | Nick Batchelor | 300×300 |
| stucco | Bartosz Kaszubowski | 250×249 |
| dust | Dominik Kiss | 400×300 |
| rocky-wall | Projecteightyfive | 500×500 |
| dark-wall | Atle Mo | 300×300 |
| subtle-grunge | Breezi | 400×400 |
| old-wall | Bartosz Kaszubowski | 300×300 |
| light-paper-fibers | Jorge Fuentes | 500×300 |
| snow | Atle Mo | 500×500 |
| black-paper | Atle Mo | 400×400 |

mocha-grunge、old-moon、stucco、dust 是第一批插畫候選。dust、stucco 在原始專案裡。old-moon 還沒查到，用之前先確認。

**mocha-grunge** 已採用，作者 Joel Klein，原本發表在 Subtle Patterns（https://www.toptal.com/designers/subtlepatterns/mocha-grunge/ ，2013-03-02），套用整站的 CC BY-SA 3.0。那一頁擋程式讀取，沒有逐字看過單張的授權文字。頁尾要一起標示：「Mocha Grunge，Joel Klein，Subtle Patterns，CC BY-SA 3.0，轉成白色使用」。

用法（2026-12-24）：轉成白色存成 `../tile-mocha-{a,b}.png`，scalingFactor .75，不透明度 .45 到 .75。用在挪威的森林、傾城之戀、陰翳禮讚、心流、深夜特急、從0到1、摩卡壺、疊起來的碗，首頁 P 和元件板的摩卡壺、碗都改了。跟細顆粒、斑駁、紙紋混用，不要全部換成它。

測試圖在 `design/illustration-textures.png`，轉成白色後疊在書背顏色上。

## 第二批：書和器皿（2026-12-24）

下載 56 張比較（`design/more-textures-1.png`、`-2.png`），選了表格最後 7 張，都在原始專案裡。格紋、布紋、花紋和看得出重複的不用。

- 轉成白色存成 `../tile-<名稱>.png`，scalingFactor .75，不透明度 .5 到 .9，部分轉 90 或 180 度，讓同一張看起來不重複
- 用在首頁大部分的書、三張單頁最後一排的書、元件板上沒有編織的器皿。《毒木聖經》那張單頁是 Tin 的標準版，沒有改
- 竹編、葉編、草編、紅藜束、黃琺瑯杯維持原本的材質
- snow 範圍大又柔，放在深灰的書上會糊成漸層，只用在淺色或綠色
- 頁尾要標示用到的每一張：名稱、作者、Subtle Patterns、CC BY-SA 3.0、已改成白色
