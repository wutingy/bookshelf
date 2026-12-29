# 心得的紙

單頁的心得寫在一張摺起來的紙上，點了才打開。這是真實照片，不是 Figma 畫的（Tin 指定）。

- `folded`：摺起來的樣子
- `top`、`middle-1`、`middle-2`、`bottom`：攤開的紙，沿著摺線切成四節
- `fold`：摺回去的圖示，在 Figma 畫的，44 × 44 匯出兩倍大小

打開時依心得長短決定要幾節：最少兩節，字多就在中間多接幾節。每節都維持照片原本的比例，不壓扁也不拉長，文字下面留白沒關係（Tin 指定）。做法在 `src/lib/letter.ts`。

四節都是 1240 × 440，`folded` 是 620 × 440，剛好是一節的一半。換圖時比例不能變。

來源是 rawpixel 的 CC0 照片：[攤開](https://www.rawpixel.com/image/5941577/free-public-domain-cc0-photo)、[摺起來](https://www.rawpixel.com/image/5941727/free-public-domain-cc0-photo)。去背後調成米白色（Tin 覺得原色太黃）。
