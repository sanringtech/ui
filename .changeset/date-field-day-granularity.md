---
'@sanring/cli': minor
---

新增 `date-field`（MD3 docked 日期輸入框：可打字 yyyy/MM/dd，右側日曆按鈕開啟 role="dialog" aria-modal 日曆，支援 min／max／disabledDates、CVA 與 Validator）；`date-picker` 支援 `granularity="day"`（渲染日曆，single／range）與 `min`／`max`；`calendar` 新增 `min`／`max`、`dateActivated` output、`focusDate()`、`aria-activedescendant`，日期格改為單一 tab stop。`calendar`、`date-picker`、`date-field` 的 peer dependency 改為 `@sanring/date-picker-core` `^0.6.0`（需先發佈）。
