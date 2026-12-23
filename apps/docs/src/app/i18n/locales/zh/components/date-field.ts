export const dateFieldTranslations = {
  'dateField.description':
    'Material 3 docked 日期選擇器：可以直接打字輸入，也可以從欄位下方的日曆對話框選日期。',
  'dateField.examples.basic.description':
    '56px 高的外框文字欄位，右側是日曆按鈕。可輸入 2026/2/3，或打開日曆選取。',
  'dateField.usage.description':
    '用 ngModel 或 form control 綁定。值是當地時間午夜的 Date，或 null。',
  'dateField.installation.description':
    '從 @sanring/ui 加入 DateFieldComponent（需要 @sanring/date-picker-core 0.6.0 以上）。',
  'dateField.examples.description':
    '驗證、可選範圍與表單整合。元件只回報錯誤，錯誤訊息由表單顯示。',
  'dateField.demo.validation': '驗證與可選範圍',
  'dateField.demo.validation.description':
    '只能選今天起 60 天內、週末停用。格式錯誤、超出範圍或停用的日期會保留輸入的文字、設定 aria-invalid 並發出 parseErrorChange；下方訊息是頁面自己顯示的，不是元件內建。',
  'dateField.demo.label': '到訪日期',
  'dateField.demo.hint': '格式 yyyy/MM/dd，限 60 天內的平日。',
  'dateField.demo.value': '目前的值：',
  'dateField.demo.empty': '無',
  'dateField.demo.error.invalid': '日期格式不正確，請用 yyyy/MM/dd。',
  'dateField.demo.error.min': '日期早於可選的第一天。',
  'dateField.demo.error.max': '日期晚於可選的最後一天。',
  'dateField.demo.error.disabled': '這一天不開放。',
  'dateField.demo.format': '自訂格式',
  'dateField.demo.format.description':
    'format="dd.MM.yyyy" 同時改變顯示與解析；weekStartsOn=1 讓一週從星期一開始。',
  'dateField.api.description': 'DateFieldComponent 支援的 inputs、outputs 與公開方法。',
  'dateField.api.id.description': '內部文字輸入框的 id，外部 <label for> 可以直接指向它。',
  'dateField.api.format.description':
    '顯示與解析的格式。token：yyyy、MM、M、dd、d，其他字元是分隔符；MM/dd 也接受一位數。',
  'dateField.api.placeholder.description': 'placeholder，預設為 format。',
  'dateField.api.min.description': '可選／可輸入的最早日期（含當天）。',
  'dateField.api.max.description': '可選／可輸入的最晚日期（含當天）。',
  'dateField.api.disabled.description': '停用整個控制項（輸入框與按鈕）。',
  'dateField.api.disabledDates.description':
    '個別不可選的日期：Date、Date[]、{ from, to } 或判斷函式（OR 合併）。',
  'dateField.api.readonly.description': '顯示值，但不能打字也不能開日曆。',
  'dateField.api.required.description': '在輸入框設定 required / aria-required。',
  'dateField.api.locale.description':
    '日曆用的 CalendarLocale；沒給時用 CALENDAR_LOCALE provider，再沒有則用 zh-Hant-TW。',
  'dateField.api.weekStartsOn.description': '覆寫一週的第一天（0 = 星期日）。',
  'dateField.api.aria.description': '文字輸入框的無障礙名稱與描述。',
  'dateField.api.openLabel.description': '日曆按鈕的無障礙名稱。',
  'dateField.api.dialogLabel.description': '日曆對話框的無障礙名稱。',
  'dateField.api.selectedDateChange.description': '送出確定的 Date（或 null）。',
  'dateField.api.parseErrorChange.description':
    "文字被拒絕時送出 'invalid' | 'min' | 'max' | 'disabled'，恢復有效時送出 null。",
  'dateField.api.openedChange.description': '日曆對話框開啟或關閉時送出。',
  'dateField.api.open.description': '開啟日曆對話框。',
  'dateField.api.close.description': '關閉對話框；restoreFocus 為 true 時焦點回到日曆按鈕。',
  'dateField.accessibility.description':
    'id、aria-label、aria-labelledby、aria-describedby 都套在文字輸入框上。日曆按鈕有 aria-haspopup="dialog" 與 aria-expanded。面板是 role="dialog"、aria-modal="true" 並帶 aria-label（WAI-ARIA APG Date Picker Dialog）；開啟時焦點移到已選日期（或今天／最近的可選日），Tab 不會離開面板，目前焦點日期透過 aria-activedescendant 告知輔助科技。錯誤會設定 aria-invalid；錯誤訊息請自行顯示，並用 ariaDescribedBy 關聯。',
  'dateField.keyboard.description': '文字輸入框與日曆對話框的按鍵。',
  'dateField.keyboard.enter': '在輸入框：解析輸入的文字。在日曆：選取焦點日期並關閉。',
  'dateField.keyboard.altDown': '在輸入框：開啟日曆。',
  'dateField.keyboard.arrows': '移動一天／一週；跨月自動翻頁，不會超出 min/max。',
  'dateField.keyboard.page': '上個月／下個月的同一天。',
  'dateField.keyboard.homeEnd': '本週第一天／最後一天。',
  'dateField.keyboard.escape': '關閉日曆，焦點回到日曆按鈕。',
  'dateField.stateModel.description':
    '實作 ControlValueAccessor 與 Validator。值型別 Date | null。文字被拒絕時值會變成 null，control 錯誤為 { sanringDateField: { error } }。',
} as const;
