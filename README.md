# 中文

## side-project-record — 個人專案作品集

一頁式的作品集網站，介紹幾個個人專案：每個專案做什麼、用了哪些設計、怎麼試用。這份文件分成兩個獨立的部分，請依需求閱讀:

- **[專案報告](#專案報告)**：網站的結構與設計
- **[架設 SOP](#架設-sop)**：在本機預覽、部署到 GitHub Pages 的步驟

這兩部分刻意分開，不要交叉閱讀；報告是背景知識，SOP 是操作手冊。

---

## 專案報告

### 這是什麼

一個靜態網頁，每個專案一張卡片，附展示影片、說明與示範連結。內容有中文與英文兩種語言。

語言切換之下是分類頁籤（網站、桌面版 App、行動版 App、系統、韌體），再下面是篩選器（平台、展示方式、技術標籤）。分類一次選一個；篩選器可以複選，專案只要符合其中一個就會顯示。

### 系統架構

沒有建置步驟、沒有套件：`index.html`、`main.js` 與展示影片直接由 GitHub Pages 從 `main` 分支發布。

### 設計重點

- **語言與篩選條件存在網址的 query string。** 例如 `?lang=zh&cat=mobile&p=android`，複製網址就能分享同一個篩選結果；不存 localStorage、不送任何資料。`#` 只用來跳到某個專案。舊的 `#zh` 連結仍然有效，打開後會換成新的寫法。
- **分類與篩選的資料寫在每張卡片上。** `<article>` 的 `data-category`、`data-platform`、`data-access` 填上代號（以空白分隔），技術標籤直接讀卡片上的 `.tags`。代號與中英文名稱定義在 `main.js` 開頭；沒有任何專案用到的分類或選項不會出現。
- **展示影片直接放在網站裡**，不嵌入 YouTube 或 LinkedIn，所以不用放行外部 iframe，訪客也不會連到第三方。影片用 `preload="metadata"`，按下播放才下載內容。
- **唯一的外部來源是 Google Fonts。** CSP 只放行它的 CSS 與字型，不能從外部執行腳本；`main.js` 只把固定的字串放進頁面。
- **網頁不收任何資料**，也不呼叫任何後端。

### 檔案結構

| 路徑 | 內容 |
|---|---|
| `index.html` | 整頁內容（中英文）與 CSP |
| `main.js` | 語言切換、分類與篩選 |
| `video/` | 各專案的展示影片（`<專案 id>.mp4`）與封面圖（`<專案 id>.jpg`） |
| `favicon.png` | 網站圖示 |

### 已知限制

- 打開網頁時，訪客的 IP 會送到 Google Fonts。

---

# 架設 SOP / Setup Guide

## Part A. 在本機預覽

沒有建置步驟，任何靜態網頁伺服器都可以：

```bash
python3 -m http.server 8000
```

瀏覽器打開 `http://localhost:8000`，預設是英文；在網址後面加 `?lang=zh` 看中文版。

### 新增專案時要填的分類資料

在新專案的 `<article class="project">` 加上三個屬性，值是下表的代號，多個就用空白隔開：

| 屬性 | 代號 |
|---|---|
| `data-category` | `web` 網站、`desktop` 桌面版 App、`mobile` 行動版 App、`system` 系統、`firmware` 韌體 |
| `data-platform` | `android`、`ios`、`windows`、`macos`、`line-bot` |
| `data-access` | `demo` 訪客 Demo、`auth` 需授權操作、`open` 可直接操作 |

展示影片轉成 H.264 的 MP4（720p 左右），放成 `video/<專案 id>.mp4`，再從影片截一張畫面當封面：

```bash
ffmpeg -i 原始影片 -vf "scale=-2:720,format=yuv420p" -c:v libx264 -crf 26 -c:a aac -b:a 96k -movflags +faststart video/<專案 id>.mp4
```

```bash
ffmpeg -ss 8 -i video/<專案 id>.mp4 -frames:v 1 -q:v 4 video/<專案 id>.jpg
```

另外在「快速跳轉」加一個連到 `#<專案 id>` 的項目，篩選時它會跟著卡片一起隱藏。要新增代號，改 `main.js` 開頭的清單。

## Part B. 部署到 GitHub Pages

1. 到 repo 的 **Settings → Pages**。
2. **Source** 選 **Deploy from a branch**，分支 `main`、資料夾 `/ (root)`，按 **Save**。
3. 之後每次推到 `main`，網站會在一兩分鐘內更新。

---

# English

## side-project-record — personal project portfolio

A one-page portfolio site introducing several personal projects: what each does, the design choices behind it, and how to try it. This document has two independent parts; read whichever you need:

- **[Project Report](#project-report)**: how the site is built and why
- **[Setup Guide](#setup-guide)**: previewing locally and deploying to GitHub Pages

The two parts are deliberately separate; the report is background, the guide is the manual.

---

## Project Report

### What This Is

A static page with one card per project: a demo video, a description and demo links. The content is in Chinese and English.

Below the language switch are category tabs (Website, Desktop App, Mobile App, System, Firmware) and then filters (platform, how to try, tech tags). One category is picked at a time; filters can be combined, and a project shows if it matches any one of them.

### Architecture

No build step and no packages: `index.html`, `main.js` and the demo videos are published by GitHub Pages straight from the `main` branch.

### Design Notes

- **Language and filters live in the URL's query string.** For example `?lang=zh&cat=mobile&p=android`, so a copied link shows the same filtered view; nothing is stored in localStorage and nothing is sent anywhere. The `#` only jumps to a project. Old `#zh` links still work and are rewritten to the new form.
- **Category and filter data sit on each card.** An `<article>`'s `data-category`, `data-platform` and `data-access` hold space-separated keys, and tech tags are read from the card's `.tags`. The keys and their Chinese/English names are defined at the top of `main.js`; a category or option no project uses is not shown.
- **Demo videos are served from the site itself**, not embedded from YouTube or LinkedIn, so no outside iframe is allowed and visitors are not sent to a third party. Videos use `preload="metadata"` and are only downloaded when played.
- **The only outside source is Google Fonts.** The CSP allows just its CSS and font files, so no outside script can run; `main.js` only puts fixed strings into the page.
- **The page collects no data** and calls no backend.

### File Structure

| Path | Content |
|---|---|
| `index.html` | The whole page (Chinese and English) and the CSP |
| `main.js` | Language switch, categories and filters |
| `video/` | Each project's demo video (`<project id>.mp4`) and poster (`<project id>.jpg`) |
| `favicon.png` | Site icon |

### Known Limitations

- Opening the page sends the visitor's IP to Google Fonts.

---

# Setup Guide

## Part A. Local preview

There is no build step; any static web server works:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`; it shows English by default. Add `?lang=zh` to the address for the Chinese version.

### Category data for a new project

Give the new project's `<article class="project">` three attributes, using the keys below, separated by spaces when there are several:

| Attribute | Keys |
|---|---|
| `data-category` | `web` Website, `desktop` Desktop App, `mobile` Mobile App, `system` System, `firmware` Firmware |
| `data-platform` | `android`, `ios`, `windows`, `macos`, `line-bot` |
| `data-access` | `demo` Guest demo, `auth` Requires access, `open` Free to use |

Convert the demo video to an H.264 MP4 (around 720p) saved as `video/<project id>.mp4`, then grab one frame as its poster:

```bash
ffmpeg -i source-video -vf "scale=-2:720,format=yuv420p" -c:v libx264 -crf 26 -c:a aac -b:a 96k -movflags +faststart video/<project id>.mp4
```

```bash
ffmpeg -ss 8 -i video/<project id>.mp4 -frames:v 1 -q:v 4 video/<project id>.jpg
```

Also add an entry linking to `#<project id>` under "Jump to"; it hides along with the card when filtered. To add a new key, edit the lists at the top of `main.js`.

## Part B. Deploying to GitHub Pages

1. Go to the repo's **Settings → Pages**.
2. Set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`, and click **Save**.
3. Every later push to `main` updates the site within a minute or two.
