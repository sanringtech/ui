export const datePickerTranslations = {
  'datePicker.description': '以日曆為基礎的輸入元件，可選取單一日期、區間或多個日期。',
  'datePicker.examples.description':
    '用帳務週期、財務規劃、區間與表單欄位等實際情境展示 date picker。',
  'datePicker.usage.description': '引入元件，並在 app 或元件層級提供 CALENDAR_LOCALE。',
  'datePicker.installation.description':
    '從 @sanring/ui 加入 DatePickerComponent；若要使用季度粒度，另外要設定 QuarterStartMonth 的 provider。',
  'datePicker.api.description': 'DatePickerComponent 支援的 inputs、outputs 與公開方法。',
  'datePicker.examples.basic.description': '預設設定：月粒度、單選模式。',
  'datePicker.demo.matrix': '依使用情境選擇',
  'datePicker.demo.matrix.description':
    '先選使用情境，範例會對應到合適的 granularity 與 selection mode。',
  'datePicker.demo.preset.billingMonth': '帳單月份',
  'datePicker.demo.preset.billingMonth.description': '選一個月份，用於帳單、對帳單或月報。',
  'datePicker.demo.preset.fiscalQuarter': '財務季度',
  'datePicker.demo.preset.fiscalQuarter.description': '選一個季度，用於財務、營收或規劃流程。',
  'datePicker.demo.preset.planningYear': '規劃年度',
  'datePicker.demo.preset.planningYear.description': '選整個年份，不顯示月份層級的細節。',
  'datePicker.demo.preset.monthRange': '月份區間',
  'datePicker.demo.preset.monthRange.description': '選起始與結束月份，用於涵蓋期間或訂閱週期。',
  'datePicker.demo.preset.reportingMonths': '多個報表月份',
  'datePicker.demo.preset.reportingMonths.description': '選多個不連續月份，用於比較報表。',
  'datePicker.demo.disabled': '停用規則',
  'datePicker.demo.disabled.description': '2026 年以前的年份會被停用。',
  'datePicker.demo.selectTrigger': 'Select 樣式月份觸發器',
  'datePicker.demo.selectTrigger.description':
    '兩個獨立的 select 樣式按鈕，各自觸發一個期間選擇 popover——適合「起始月份／結束月份」這種成對欄位。',
  'datePicker.demo.selectTrigger.start': '起始月份',
  'datePicker.demo.selectTrigger.end': '結束月份',
  'datePicker.demo.field': '起訖月份欄位',
  'datePicker.examples.field.description':
    '用兩個 field 樣式的 popover trigger，在表單版面中選擇起始與結束月份。',
  'datePicker.demo.field.start': '起始月份',
  'datePicker.demo.field.end': '結束月份',
  'datePicker.demo.field.placeholder': '選擇月份',
  'datePicker.demo.field.summary': '已選區間：',
  'datePicker.demo.granularity.month': '月',
  'datePicker.demo.granularity.quarter': '季',
  'datePicker.demo.granularity.year': '年',
  'datePicker.demo.mode.single': '單選',
  'datePicker.demo.mode.range': '區間',
  'datePicker.demo.mode.multi': '多選',
  'datePicker.demo.clear': '清空',
  'datePicker.api.id.description':
    'host id，用於 field 關聯與 imperative focus；未提供時自動產生。',
  'datePicker.api.class.description': '與元件基礎樣式合併的額外 class。',
  'datePicker.api.size.description': '每個網格 cell 的尺寸。',
  'datePicker.api.locale.description':
    '覆寫此 instance 注入的 CALENDAR_LOCALE；只會用到 monthLabels（月粒度的 cell 文字）。',
  'datePicker.api.granularity.description':
    "網格呈現的選取單位。'day' 會改成渲染日曆（sanring-calendar），只支援 single 與 range。",
  'datePicker.api.min.description':
    '僅 day 粒度：可選的最早日期（含當天），範圍外的日期停用，鍵盤焦點不會移出範圍。',
  'datePicker.api.max.description': '僅 day 粒度：可選的最晚日期（含當天）。',
  'datePicker.demo.day': '日粒度（day）',
  'datePicker.demo.day.description':
    'granularity="day" 直接渲染日曆，表單值仍由 sanring-date-picker 這個 CVA 輸出；這裡限制只能選今天起 60 天內。要打字輸入日期請用 sanring-date-field。',
  'datePicker.api.mode.description': '選取行為：單一值、區間，或多個獨立值。',
  'datePicker.api.quarterLabels.description': '四個季度 cell 的顯示文字，依財務季度順序排列。',
  'datePicker.api.yearsToDisplay.description': '年粒度滑動視窗顯示的 cell 數量。',
  'datePicker.api.gridColumns.description': '用於方向鍵焦點運算的網格欄數；月/年預設 3，季預設 4。',
  'datePicker.api.disabled.description':
    '傳入日期比對器（或比對器陣列）以停用個別週期；傳入 boolean 則停用整個 picker，且不會清除既有值。',
  'datePicker.api.allowDeselect.description': '單選模式下，重新點選已選取的值是否會清空。',
  'datePicker.api.required.description':
    '將 picker 標記為必填，供 field 整合與 aria-required 使用。',
  'datePicker.api.ariaLabel.description':
    '當沒有可見標籤命名 picker 時，提供給 host 的無障礙名稱。',
  'datePicker.api.ariaLabelledBy.description': '提供 picker host 無障礙名稱之可見文字元素 ID。',
  'datePicker.api.ariaDescribedBy.description':
    '描述 picker 的 helper text id；會與 Field 提供的描述 id 合併。',
  'datePicker.api.rangePeriodCountLimit.description': '區間選取的最小/最大週期數限制（選填）。',
  'datePicker.api.prevYearLabel.description': '上一年導覽按鈕的無障礙標籤。',
  'datePicker.api.nextYearLabel.description': '下一年導覽按鈕的無障礙標籤。',
  'datePicker.api.selectedDateChange.description': '選取日期變動時觸發（單選模式）。',
  'datePicker.api.selectedRangeChange.description': '選取區間變動時觸發（區間模式）。',
  'datePicker.api.selectedDatesChange.description': '選取的日期集合變動時觸發（多選模式）。',
  'datePicker.api.isDraftActive.description': '是否有進行中、尚未提交的區間選取草稿。',
  'datePicker.api.clear.description': '清空目前選取，不改變目前顯示的視窗範圍。',
  'datePicker.api.abortRangeDraft.description': '捨棄進行中的區間選取草稿，不提交它。',
  'datePicker.api.removeDate.description': '從選取集合中移除單一日期（僅限多選模式）。',
  'datePicker.api.focus.description': '將焦點移到 date-picker host 元素。',
  'datePicker.accessibility.description':
    "host group 可使用 aria-label 或 aria-labelledby，並接收 aria-invalid、aria-disabled 與 aria-describedby。日曆面板具有 role='grid'，aria-label 來自標題；每個 role='gridcell' 會帶上選取、停用與必填狀態。Field 描述會自動串接。",
  'datePicker.keyboard.description': '日曆網格的鍵盤導覽由 @sanring/date-picker-core 處理。',
  'datePicker.keyboard.arrowKeys': '在日曆網格中移動焦點。',
  'datePicker.keyboard.pageUpDown': '上一頁 / 下一頁（依 granularity 切換月份、季度或年份）。',
  'datePicker.keyboard.homeEnd': '跳至目前檢視中的第一個 / 最後一個儲存格。',
  'datePicker.keyboard.enter': '選取目前有焦點的儲存格。',
  'datePicker.keyboard.escape': '關閉日期選擇器彈出視窗且不提交選取。',
  'datePicker.stateModel.description':
    '實作 ControlValueAccessor。使用 [(ngModel)] 或 formControl。值型別：DatePickerValue（依 mode 可為單一日期、範圍對組或日期陣列）。mode 與 granularity 可在執行期動態更改。',
} as const;
