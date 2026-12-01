export const mcpTranslations = {
  'mcp.page.description':
    '以 stdio transport 啟動 MCP server，讓 Claude Code、Cursor、Windsurf 等 AI coding agent 能直接查詢、安裝 Sanring UI 元件，不用手動下 shell 指令。',
  'mcp.overview.title': '概覽',
  'mcp.overview.body':
    'sanring mcp 指令會以 stdio transport 啟動 MCP server，讀取跟 sanring CLI 及這個文件站相同的元件 registry，並曝露 tools 讓 AI agent 先拿到寫程式用的 API 契約，再預覽、安裝你 Angular 專案裡的元件。',
  'mcp.tools.title': '可用的 Tool',
  'mcp.tools.body':
    '所有 tool 都有 runtime input validation；找不到元件或缺少必要參數時，會回傳 MCP error result，而不是直接丟出例外。需要 `cwd` 的 tool 要傳 Angular 專案根目錄（有 angular.json 的那層）的絕對路徑。',
  'mcp.tools.group.read': '讀取：registry',
  'mcp.tools.group.inspect': '檢查：專案，唯讀',
  'mcp.tools.group.write': '寫入：在你的專案裡執行 CLI',
  'mcp.tools.safety':
    '寫入類 tool 只接受 registry 裡真的有的名稱，開頭是「-」的一律拒絕，agent 沒辦法透過名稱偷塞 CLI 參數。CLI 都以非互動模式執行，不會停下來等輸入。',
  'mcp.tool.refresh_registry': '重新載入 registry 與 specs 快取（預設 30 秒），適合長時間執行的 agent session',
  'mcp.tool.list_components': '分組列出所有可安裝的元件與 block，附說明',
  'mcp.tool.search_components': '依名稱、說明或別名搜尋（modal → dialog / alert-dialog），依相關度排序',
  'mcp.tool.get_component_info': '檔案清單、會自動安裝的相依元件、共用工具，以及 peer dependencies',
  'mcp.tool.get_component_spec':
    '寫程式用的契約：selector、結構、API、無障礙、鍵盤操作與標準範例。block（login 或 block/login）會回傳用到的元件、檔案、設定程式碼與用法。寫 template 前先呼叫。',
  'mcp.tool.get_theme_tokens': '列出所有 --sanring-* design token 的深色與淺色預設值，以及各主題預設會覆寫哪些 token',
  'mcp.tool.plan_component_install':
    '預覽安裝會寫入的檔案、相依元件與 peer 套件；有傳 cwd 時，會標出專案裡已經存在、會被略過的檔案',
  'mcp.tool.diff_component': '逐檔比對已安裝的元件與 registry 版本，不寫入任何檔案',
  'mcp.tool.doctor_project': '檢查 Angular 專案、sanring.config.json、主題檔，以及 registry 能否連上、內容是否完整',
  'mcp.tool.migration_status': '列出安裝紀錄版本之後、registry 有提供 migration 的已安裝元件',
  'mcp.tool.init_project':
    '執行 sanring init --yes（可指定主題預設）：寫入設定檔、主題檔、主題 import 與基礎相依套件。已經存在的主題檔會保留。',
  'mcp.tool.add_component': '執行 sanring add --yes。已存在的檔案會略過，不會覆寫。請先呼叫 plan_component_install。',
  'mcp.tool.update_component':
    '執行 sanring update。沒改過的檔案會更新；你改過的檔案會略過，除非 force 為 true。請先呼叫 diff_component。',
  'mcp.tool.remove_component': '執行 sanring remove --yes。還有其他已安裝元件依賴它時會拒絕移除。',
  'mcp.setup.title': 'Claude Code 設定',
  'mcp.setup.body':
    '把以下內容加進專案或全域的 MCP 設定檔（例如 .claude/mcp.json），再重啟 agent 即可。',

} as const;
