# Tin’s bookshelf

Astro 靜態網站。架構見 `docs/architecture.md`，視覺與需求見 `README.md`。

## 新增一本書

1. 查書名、作者、出版社、年份、頁數、開本。以使用者手上的版本為準，沒說就用台灣繁中版。查不到的欄位留空，不要猜。
2. 分類從 `src/data/categories.json` 選一個。都不合適就問使用者，不要自己新增。分類有小分類時（`src/data/subcategories.json`）也要選一個，用 `--sub` 傳入。文學分台灣、中國、翻譯，看作者，不看出版社。
3. 標籤先跑 `npm run shelf -- list` 看現有的，能沿用就沿用。
4. 找台灣繁體中文版的封面，下載到暫存資料夾，用 `--cover` 傳入。先打開圖確認是繁中版、書名和版本都對。優先用出版社官網的圖，其次是書店；網站拒絕自動讀取時就換一個來源。script 會縮小存進 `src/assets/covers/`，並取書背顏色。找不到就不傳，單頁會用書背的顏色畫一張。
5. 執行：

```bash
npm run book:add -- --slug the-little-prince --title 小王子 --author 聖修伯里 --publisher 出版社 --year 2020 --category 文學 --sub 翻譯 --tags 小說,法國 --pages 120 --format 小開本 --cover /tmp/cover.jpg
```

- 必填：`slug`、`title`、`author`、`category`，分類有小分類時加 `sub`
- `slug` 是網址，用英文書名，小寫加連字號，之後不要改
- `format`：文庫本、小開本、一般、大開本
- `spine-title`：書名超過 20 字時，書背用的短書名
- `spine-color`：使用者指定顏色時才填，可用的名稱在 `src/lib/spine.ts`

### 選填欄位

- `finished`：閱讀日期，單頁會顯示。寫 `2024`、`2024-05` 或 `2024-05-03`，知道多少寫多少。使用者有提到才填，不要推測，沒填就不顯示
- `reread: true`：重讀過
- `object`：單頁最下面那排書旁邊的器皿，沒填會自動挑兩件。做法見 `src/assets/objects/README.md`

`finished` 可以用 `--finished 2024-05` 傳入，另外兩個直接加在書的檔案裡。

## 還沒決定的事

構圖、小物和功能想法在 `docs/ideas.md`。使用者還在細調構圖，不要自行重畫圖案或改動首頁構圖。

## 介紹

介紹是使用者自己寫的，放在 `src/content/books/<slug>.md` 第二個 `---` 下面。

- 不要代寫、不要補寫、不要放書商文案。沒有內容就留空。
- 使用者貼文字過來時原文照放，只改明顯錯字，並說明改了哪些。

## 分類與標籤

用 `npm run shelf`，不帶參數會列出用法。不要手動逐檔改名。

## 改完之後

```bash
npm test && npm run check && npm run build
```
