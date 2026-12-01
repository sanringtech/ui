export const blocksTranslations = {
  'blocks.page.description':
    '可一次安裝的頁面級模板。一條指令會把 block 本身與它組合用到的元件一起複製進專案。',
  'blocks.overview.title': '概覽',
  'blocks.overview.body':
    'Blocks 由既有 Sanring 元件組裝而成，不是 UI 套件的一部分——CLI 會把原始碼複製進你的 app，方便直接改。需要明確指定時用 block/ 前綴；名稱不跟元件衝突時也可以直接寫名字。',
  'blocks.catalog.title': '所有 Blocks',
  'blocks.section.scenario': '使用情境',
  'blocks.section.composition': '構成',
  'blocks.section.compositionHint': '會隨 block 透過 componentDeps 一併安裝。點名稱可進該元件頁看 API。',
  'blocks.section.peers': 'Peer dependencies',
  'blocks.section.components': '元件',
  'blocks.section.installation': '安裝',
  'blocks.section.usage': '使用方式',
  'blocks.section.preview': '預覽',
  'blocks.section.notes': '備註',

  'blocks.dashboard.title': 'Dashboard shell',
  'blocks.dashboard.body':
    '持久的 app chrome：側欄、麵包屑、使用者選單。頁面內容用 ng-content 投影進去。',
  'blocks.dashboard.scenario':
    '適合已登入後的標準 app 外框：左側導覽、上方麵包屑、帳號選單；頁面本體放在 router outlet / ng-content。寬度低於 768px 時側欄會變成由 header trigger 開啟的 off-canvas 抽屜，內容區佔滿整個寬度。',
  'blocks.dashboard.composition':
    '用 sidebar 做導覽、breadcrumb 顯示位置、avatar + dropdown-menu 做使用者選單，badge 可選顯示導覽計數。',

  'blocks.login.title': '登入頁',
  'blocks.login.body': '含 email、密碼、記住我與錯誤提示的登入卡片。',
  'blocks.login.scenario':
    '適合進入 app shell 之前的獨立登入頁。把 `(submitted)` 接到 auth API，失敗時傳入 `error`。',
  'blocks.login.composition':
    '以 card 包表單：field + input + label 當控制項，checkbox 記住我，alert 顯示錯誤，link / divider 放次要操作，button 送出。',

  'blocks.table.title': '資料表頁',
  'blocks.table.body':
    '含搜尋、狀態篩選、列選取、新增抽屜、loading skeleton 與 toast 的資料表頁。',
  'blocks.table.scenario':
    '適合 CRUD 列表起手：可篩選列、勾選、用 sheet 新增，mutation 後用 toast 回饋。',
  'blocks.table.composition':
    'table + pagination 做表格；input / select / field 做篩選；checkbox 列選取；dropdown-menu 列操作；sheet 新增／編輯；skeleton 載入；badge 狀態；toast 回饋；button 主操作。',

  'blocks.org.title': '組織圖',
  'blocks.org.body':
    '經典組織圖：支援雙主管、虛線匯報、平移縮放，並以目錄樹提供鍵盤選取。',
  'blocks.org.scenario':
    '需要 2D 匯報圖時用（不是單純 ARIA tree）。傳入 people 與 solid／dotted links；畫布與目錄樹的選取會同步。',
  'blocks.org.composition':
    '卡片用 avatar、badge；工具列 button 與 skeleton 處理 chrome／載入。tree 在側邊提供鍵盤導覽。排版由 peer elkjs 在 Web Worker 計算。',
  'blocks.org.notes':
    'elkjs 為 EPL-2.0（worker chunk 約 336 KB transfer）。若 Angular 警告 CommonJS，在 build options 加上 `allowedCommonJsDependencies: ["elkjs"]`。',
  'blocks.org.preview.withTree': '含目錄樹',
  'blocks.org.preview.withTreeDescription':
    '預設。目錄樹給鍵盤選取用；選取會與畫布同步。',
  'blocks.org.preview.canvasOnly': '僅畫布',
  'blocks.org.preview.canvasOnlyDescription':
    '設 `[showTree]="false"` 就只顯示圖。平移、縮放與點選卡片仍可用。',

  'blocks.accountMenu.title': '帳號選單',
  'blocks.accountMenu.body':
    '頂欄右側的姓名、email 與頭像，點開是選單：個人設定、帳號安全、我的系統、語言、深淺色、登出。',
  'blocks.accountMenu.scenario':
    '放在每個透過 sanring-sso 登入的 Sanring 系統頂欄。傳入使用者與帳號中心網址；`logout`、`themeToggle`、`languageChange` 由你的 app 處理。',
  'blocks.accountMenu.composition':
    'avatar 顯示頭像、姓名縮寫與可選的數字（`badgeCount`）；dropdown-menu 放選單項目，搭配 lucide 圖示。',
  'blocks.accountMenu.notes':
    '個人設定、帳號安全、我的系統會在新分頁開啟帳號中心；在帳號中心本身請設 `accountCenterInApp`，改成同一分頁切換。沒有 `accountCenterUrl`（例如本機開發登入）時，這些項目和登出都會隱藏。`languages` 有兩個以上才會出現語言區塊。文字預設為繁體中文，其他語言可傳 `ACCOUNT_MENU_LABELS_EN` 或自己的 labels。',
  'blocks.accountMenu.preview.lastEvent': '最後一個事件：',

  'blocks.footer.title': '頁尾',
  'blocks.footer.body': '貼在 app 最下方、置中的一行：© 年份、公司、系統名稱與 Powered by sanring-tech。',
  'blocks.footer.scenario':
    '放在每個 Sanring 系統 app shell 的最後一列，讓各系統頁尾長得一樣。`product` 填系統名稱。',
  'blocks.footer.composition':
    '不依賴其他元件：全寬、上方有分隔線的一列。版本號、連結等額外項目用 ng-content 放在文字後面。',
  'blocks.footer.notes':
    '年份一律是今年。`owner` 預設聖環科技、`poweredBy` 預設 sanring-tech，需要時再覆寫。',
  'blocks.bell.title': '通知鈴鐺',
  'blocks.bell.body':
    '鈴鐺＋未讀數，點開是通知清單：全部已讀、載入中／空的／錯誤三態，有新通知時跳 toast。',
  'blocks.bell.scenario':
    '放在每個接 sanring-notify 的 Sanring 系統頁首。通知由你的後端取得，block 只負責畫面。',
  'blocks.bell.composition':
    'popover 放面板，spinner 處理載入，未讀數在兩次輪詢之間變多時用 toast 提示「你有 N 則新通知」。',
  'blocks.bell.notes':
    '第一次輪詢回來之前，`unreadCount` 請傳 `null`，不要傳 `0`，不然第一次拿到的數字會被當成新通知。toast 需要你在 providers 提供 `ToastService`、頁面放 `<sanring-toaster>`；沒有就不會跳。不想要可設 `[toastOnNew]="false"`。',
  'blocks.bell.preview.simulate': '模擬一則新通知',

  'blocks.announcement.title': '系統公告',
  'blocks.announcement.body':
    '浮在角落的小卡片，用於跨系統公告（例如停機維護），可帶連結、可關閉。',
  'blocks.announcement.scenario':
    '顯示 sanring-notify 目前有效的公告（`GET /api/v1/banners/active`）。卡片是 `position: fixed`，不會推擠或改變原本的排版；在 app shell 放一次即可。',
  'blocks.announcement.composition':
    '不依賴其他元件：固定在角落的一疊卡片，搭配 lucide 圖示。用 `position` 選角落（預設左下，避開 toast）。',
  'blocks.announcement.notes':
    '連到自己系統內的頁面時，接 `linkClicked`、呼叫 `event.preventDefault()` 後用 router 換頁，就不會整頁重新載入；在新分頁開啟仍可用。',
  'blocks.announcement.preview.hint': '預覽框代表瀏覽器視窗。',
} as const;
