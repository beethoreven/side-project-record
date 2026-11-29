# 中文

## side-project-record — 個人專案作品集

一頁式的作品集網站，介紹幾個個人專案：每個專案做什麼、用了哪些設計、怎麼試用。這份文件分成兩個獨立的部分，請依需求閱讀:

- **[專案報告](#專案報告)**：網站的結構與設計
- **[架設 SOP](#架設-sop)**：在本機預覽、部署到 GitHub Pages 的步驟

這兩部分刻意分開，不要交叉閱讀；報告是背景知識，SOP 是操作手冊。

---

## 專案報告

### 這是什麼

一個靜態網頁，每個專案一張卡片，附截圖、說明與示範連結。內容有中文與英文兩種語言。

### 系統架構

沒有建置步驟、沒有套件：`index.html`、`main.js` 與幾張圖片直接由 GitHub Pages 從 `main` 分支發布。

### 設計重點

- **語言切換只用網址的 `#`。** 網址帶 `#zh` 顯示中文，其他情況顯示英文，不存 localStorage、不送任何資料。
- **唯一的外部來源是 Google Fonts。** CSP 只放行它的 CSS 與字型，不能從外部執行腳本；`main.js` 只把固定的字串放進頁面。
- **網頁不收任何資料**，也不呼叫任何後端。

### 檔案結構

| 路徑 | 內容 |
|---|---|
| `index.html` | 整頁內容（中英文）與 CSP |
| `main.js` | 語言切換、圖片放大 |
| `img/` | 各專案的截圖 |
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

瀏覽器打開 `http://localhost:8000`，預設是英文；在網址後面加 `#zh` 看中文版。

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

A static page with one card per project: a screenshot, a description and demo links. The content is in Chinese and English.

### Architecture

No build step and no packages: `index.html`, `main.js` and a few images are published by GitHub Pages straight from the `main` branch.

### Design Notes

- **The language switch uses only the URL's `#`.** `#zh` shows Chinese and anything else shows English; nothing is stored in localStorage and nothing is sent anywhere.
- **The only outside source is Google Fonts.** The CSP allows just its CSS and font files, so no outside script can run; `main.js` only puts fixed strings into the page.
- **The page collects no data** and calls no backend.

### File Structure

| Path | Content |
|---|---|
| `index.html` | The whole page (Chinese and English) and the CSP |
| `main.js` | Language switch and image zoom |
| `img/` | Screenshots of each project |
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

Open `http://localhost:8000`; it shows English by default. Add `#zh` to the address for the Chinese version.

## Part B. Deploying to GitHub Pages

1. Go to the repo's **Settings → Pages**.
2. Set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`, and click **Save**.
3. Every later push to `main` updates the site within a minute or two.
