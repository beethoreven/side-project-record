# 中文

## side-project-record — 個人專案作品集

作品集網站，介紹幾個個人專案：每個專案做什麼、用了哪些設計、怎麼試用。這份文件分成兩個獨立的部分，請依需求閱讀:

- **[專案報告](#專案報告)**：網站的結構與設計
- **[架設 SOP](#架設-sop)**：在本機預覽、部署到 GitHub Pages 的步驟

這兩部分刻意分開，不要交叉閱讀；報告是背景知識，SOP 是操作手冊。

---

## 專案報告

### 這是什麼

一個靜態網頁，每個專案一張卡片，附展示影片、說明與示範連結。內容有中文與英文兩種語言。

主頁 `index.html` 放主要專案，每張卡片有展示影片、技術標籤、開發動機與實作內容。分類頁籤最右邊的連結通到 `other-projects.html`「其他小專案」：為了解決某個問題做的小專案，卡片只有一張 16:9 的圖、簡述、開發動機與公開頁面，沒有技術標籤、實作內容與 repo 連結。兩頁共用 `style.css` 與 `main.js`。

語言切換之下是分類頁籤（網站、桌面版 App、行動版 App、系統、韌體），再下面是篩選器（平台、展示方式、技術標籤）。分類一次選一個；篩選器可以複選，專案只要符合其中一個就會顯示。

### 系統架構

沒有建置步驟、沒有套件：兩個 HTML 頁面、`style.css`、`main.js`、展示影片與圖片直接由 GitHub Pages 從 `main` 分支發布。

### 設計重點

- **語言與篩選條件存在網址的 query string。** 例如 `?lang=zh&cat=mobile&p=android`，複製網址就能分享同一個篩選結果；不存 localStorage、不送任何資料。`#` 只用來跳到某個專案。舊的 `#zh` 連結仍然有效，打開後會換成新的寫法。
- **分類與篩選的資料寫在每張卡片上。** `<article>` 的 `data-category`、`data-platform`、`data-access` 填上代號（以空白分隔），技術標籤直接讀卡片上的 `.tags`。代號與中英文名稱定義在 `main.js` 開頭；沒有任何專案用到的分類或選項不會出現。
- **展示影片直接放在網站裡**，不嵌入 YouTube 或 LinkedIn，所以不用放行外部 iframe，訪客也不會連到第三方。影片用 `preload="metadata"`，按下播放才下載內容。
- **唯一的外部來源是 Google Fonts。** CSP 只放行它的 CSS 與字型，不能從外部執行腳本；`main.js` 只把固定的字串放進頁面。
- **網頁不收任何資料**，也不呼叫任何後端。

### 檔案結構

| 路徑 | 內容 |
|---|---|
| `index.html` | 主要專案頁（中英文）與 CSP |
| `other-projects.html` | 其他小專案頁（中英文）與 CSP；檔案裡有一張卡片範本 |
| `style.css` | 兩頁共用的樣式 |
| `main.js` | 兩頁共用：語言切換、分類與篩選、上方的計數 |
| `video/` | 主要專案的展示影片（`<專案 id>.mp4`）與封面圖（`<專案 id>.jpg`） |
| `images/` | 其他小專案的圖片（`<專案 id>.jpg`，1600×900） |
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
| `data-platform` | `web`（用瀏覽器就能開）、`android`、`ios`、`windows`、`macos`、`line-bot` |
| `data-access` | `demo` 訪客 Demo、`auth` 需授權操作、`open` 可直接操作 |

展示影片轉成 H.264 的 MP4（720p 左右），放成 `video/<專案 id>.mp4`，再從影片截一張畫面當封面：

```bash
ffmpeg -i 原始影片 -vf "scale=-2:720,format=yuv420p" -c:v libx264 -crf 26 -an -movflags +faststart video/<專案 id>.mp4
```

```bash
ffmpeg -ss 8 -i video/<專案 id>.mp4 -frames:v 1 -q:v 4 video/<專案 id>.jpg
```

其他小專案不放影片，改放一張 16:9 的圖，縮成 1600×900 的 JPG：

```bash
ffmpeg -i 原始圖片 -vf "scale=1600:900" -q:v 4 images/<專案 id>.jpg
```

另外在「快速跳轉」加一個連到 `#<專案 id>` 的項目，篩選時它會跟著卡片一起隱藏。要新增代號，改 `main.js` 開頭的清單。

## Part B. 部署到 GitHub Pages

1. 到 repo 的 **Settings → Pages**。
2. **Source** 選 **Deploy from a branch**，分支 `main`、資料夾 `/ (root)`，按 **Save**。
3. 之後每次推到 `main`，網站會在一兩分鐘內更新。

---

# English

## side-project-record — personal project portfolio

A portfolio site introducing several personal projects: what each does, the design choices behind it, and how to try it. This document has two independent parts; read whichever you need:

- **[Project Report](#project-report)**: how the site is built and why
- **[Setup Guide](#setup-guide)**: previewing locally and deploying to GitHub Pages

The two parts are deliberately separate; the report is background, the guide is the manual.

---

## Project Report

### What This Is

A static page with one card per project: a demo video, a description and demo links. The content is in Chinese and English.

The main page, `index.html`, holds the main projects; each card has a demo video, tech tags, why it was built and what was built. The link at the right end of the category tabs leads to `other-projects.html`, "Other Small Projects": small projects built to solve a problem, whose cards carry only a 16:9 picture, a short description, why it was built and its public page, with no tech tags, no "what I built" and no repo link. Both pages share `style.css` and `main.js`.

Below the language switch are category tabs (Website, Desktop App, Mobile App, System, Firmware) and then filters (platform, how to try, tech tags). One category is picked at a time; filters can be combined, and a project shows if it matches any one of them.

### Architecture

No build step and no packages: the two HTML pages, `style.css`, `main.js`, the demo videos and pictures are published by GitHub Pages straight from the `main` branch.

### Design Notes

- **Language and filters live in the URL's query string.** For example `?lang=zh&cat=mobile&p=android`, so a copied link shows the same filtered view; nothing is stored in localStorage and nothing is sent anywhere. The `#` only jumps to a project. Old `#zh` links still work and are rewritten to the new form.
- **Category and filter data sit on each card.** An `<article>`'s `data-category`, `data-platform` and `data-access` hold space-separated keys, and tech tags are read from the card's `.tags`. The keys and their Chinese/English names are defined at the top of `main.js`; a category or option no project uses is not shown.
- **Demo videos are served from the site itself**, not embedded from YouTube or LinkedIn, so no outside iframe is allowed and visitors are not sent to a third party. Videos use `preload="metadata"` and are only downloaded when played.
- **The only outside source is Google Fonts.** The CSP allows just its CSS and font files, so no outside script can run; `main.js` only puts fixed strings into the page.
- **The page collects no data** and calls no backend.

### File Structure

| Path | Content |
|---|---|
| `index.html` | The main projects page (Chinese and English) and the CSP |
| `other-projects.html` | The other small projects page (Chinese and English) and the CSP; the file holds a card template |
| `style.css` | Styles shared by both pages |
| `main.js` | Shared by both pages: language switch, categories and filters, the counts at the top |
| `video/` | The main projects' demo videos (`<project id>.mp4`) and posters (`<project id>.jpg`) |
| `images/` | The other small projects' pictures (`<project id>.jpg`, 1600×900) |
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
| `data-platform` | `web` (opens in a browser), `android`, `ios`, `windows`, `macos`, `line-bot` |
| `data-access` | `demo` Guest demo, `auth` Requires access, `open` Free to use |

Convert the demo video to an H.264 MP4 (around 720p) saved as `video/<project id>.mp4`, then grab one frame as its poster:

```bash
ffmpeg -i source-video -vf "scale=-2:720,format=yuv420p" -c:v libx264 -crf 26 -an -movflags +faststart video/<project id>.mp4
```

```bash
ffmpeg -ss 8 -i video/<project id>.mp4 -frames:v 1 -q:v 4 video/<project id>.jpg
```

Other small projects get a 16:9 picture instead of a video, scaled to a 1600×900 JPG:

```bash
ffmpeg -i source-image -vf "scale=1600:900" -q:v 4 images/<project id>.jpg
```

Also add an entry linking to `#<project id>` under "Jump to"; it hides along with the card when filtered. To add a new key, edit the lists at the top of `main.js`.

## Part B. Deploying to GitHub Pages

1. Go to the repo's **Settings → Pages**.
2. Set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`, and click **Save**.
3. Every later push to `main` updates the site within a minute or two.
