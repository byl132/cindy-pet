'use strict';
// 桌宠联动：Cindy 内的桌宠页面（CSP 要求脚本外挂）。
const $ = (s) => document.querySelector(s);
const stage = $('#stage'), sprite = $('#sprite'), bubble = $('#bubble'), fx = $('#fx'), logEl = $('#log'), petLoadStatus = $('#petLoadStatus');
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const now = () => performance.now();
const t_ = (k) => t(k);
function setPetLoadStatus(message) { if (!petLoadStatus) return; petLoadStatus.textContent = message || ''; petLoadStatus.hidden = !message; }
function petArtworkLoading() { return String(LANG || '').toLowerCase().startsWith('zh') ? '正在加载桌宠…' : 'Loading pet…'; }
function petArtworkError() { return String(LANG || '').toLowerCase().startsWith('zh') ? '桌宠图片没有加载出来，请重新打开这个页面。' : 'Pet artwork did not load. Reopen this page to retry.'; }

// ---------- 语言：只跟随 Cindy 宿主语言（uiLocale ?? locale），不读 navigator.language，不自存语言选择 ----------
const I18N = {
  "zh-CN": {"sync":"与桌面版同步","dash":"工作台","trialTitle":"试用中：页面里的桌宠可以直接用","send":"发送","pickProject":"选择项目文件夹","rescan":"重新扫描","usage":"用量与预算","project":"项目","tasks":"任务","outfit_default":"针织衫","outfit_hoodie":"猫耳卫衣","outfit_gothic":"洛丽塔","outfit_pajama":"睡衣","act_sit":"坐下","act_stretch":"伸懒腰","act_hug":"抱猫","act_lie":"趴着","act_cheer":"欢呼","act_drink":"喝热饮","act_music":"听音乐","act_video":"看视频","st_idle":"空闲","st_working":"工作中","st_thinking":"思考中","st_waiting_approval":"等你确认","st_waiting_input":"等你回答","st_done":"刚做完","st_error":"出错了","outfitDone":"换好啦：","outfitAsk":"。怎么样？","noAction":"这个动作还没准备好。","syncOff":"桌面版没有在线，设置会在它下次连上时自动同步。","syncDone":"已同步桌面版的设置。","timeout":"等待 Cindy 超时","noReply":"没有拿到回复","budgetOut":"今天的预算用完啦……累趴了。","budgetLow":"今天的预算只剩一点点了，省着点用～","workStart1":"开工啦，我陪着你～","workStart2":"它开始干活了，我也认真起来。","thinkingNote":"在想事情……","needConfirm":"需要你确认一下哦～","needAnswer":"它在等你回答呢。","errorNote":"出错了……别急，先看看日志。","doneNote":"这一轮做完啦！","todayTokens":"今天累计 ","tokensSuffix":" tokens。","b_ui_sync_on":"好，设置和我的话都会同步给桌面版。","b_role_switched":"我现在是「","b_role_switched_end":"」啦。","b_desk_online_hint":"桌面版在线。想让它用 Cindy 的模型聊天：桌面版右键 → 设置 → 对话来源选“Cindy 模型”（需保持本页面打开）。","b_desk_offline_hint":"未检测到桌面版桌宠。安装并启动桌面版后，这里会亮绿点；在桌面版右键勾选“跟随 Cindy”，它会随 Cindy 自动出现。","b_dot_online":"桌面版在线","b_dot_offline":"未检测到桌面版","b_stat_idle":"空闲","b_rel_just":"刚刚","b_rel_min":" 分钟前","b_rel_hour":" 小时前","b_rel_day":" 天前","b_budget_none":"未设置预算","b_budget_used":"已用","b_budget_left":"剩余约","b_budget_today":"今日","b_budget_month":"本月","b_models_today":"今日模型：","b_no_project":"还没有选择项目文件夹。选择后，我可以帮你数数文件、看看语言占比、提醒 TODO（只读统计，不上传）。","b_files_count":" 个文件 · ","b_dirs_count":" 个目录 · ","b_truncated":"（已截断统计）","b_unknown_branch":"未知分支","b_git_label":"Git：","b_recent_changes":"最近改动：","b_scanned_at":"扫描于 ","b_task_read_fail":"读取任务失败：","b_task_perm_hint":"（可在插件详情页点“确认任务查看权限”）","b_task_unsupported":"当前 Cindy 版本还没有开放“查看项目任务”接口。","b_task_need_project":"先切换到一个会话，或在上面选择项目文件夹。","b_task_none":"这个项目暂时没有任务。","b_task_untitled":"（无标题）","b_open_btn":"打开","b_pick_wait":"请在弹出的窗口里选择项目文件夹…","b_scan_fail":"扫描失败","b_pick_hint_budget":"预算已保存。","b_greet_late":"这么晚还没睡……我陪你一会儿，但别太晚。","b_greet_morning":"早上好。今天也一起加油吧。","b_greet_noon":"中午啦，记得吃饭。","b_greet_afternoon":"下午好，要不要喝点水？","b_greet_evening":"晚上好，今天辛苦了。","b_greet_night":"夜深了，快去休息吧。","b_keepaway":"聊天角色","rel_just":"刚刚","rel_min":" 分钟前","rel_hour":" 小时前","rel_day":" 天前","title":"桌宠","sync_tip":"服装、角色、称呼双向同步；这里的聊天回复也会同步给桌面版桌宠","dot_tip":"桌面版状态","month_label":"本月：","ph_daily":"每日预算 tokens","ph_monthly":"每月预算 tokens","save":"保存","budget_note":"Cindy 不对插件开放真实剩余额度，这里按你设的预算和已记录的用量估算。","sprite_alt":"桌宠","ph_chat":"和我说点什么，或在头上来回摸一摸…","dl_body":"聊天、换装、动作和工作状态都在这里可用。想让桌宠常驻桌面、听歌看视频时在屏幕上跑，需要下载完整的桌面版，由你自己安装，安装后这里会亮绿点。","dl_url_label":"完整版下载地址（点不了的话复制到浏览器打开）：","tok_io":"输入 {in} · 输出 {out} · {turns} 轮","used_line":"{lbl}：已用 {used} / {limit}，剩余约 {pct}%","files_line":"{files} 个文件 · {dirs} 个目录 · {mb} MB{trunc}","trunc":"（已截断统计）","commit_fmt":"{rel}「{msg}」","err_wrap":"（{err}）","budget_saved":"预算已保存。","project_seen":"看完啦，这个项目我大概有数了。","no_folder":"没有选择文件夹","role_default":"嘴硬心软","role_gentle":"温柔陪伴","role_genki":"元气搭子"},
  "en": {"sync":"Sync with desktop pet","dash":"Workspace","trialTitle":"Trial: the pet on this page works right away","send":"Send","pickProject":"Choose project folder","rescan":"Rescan","usage":"Usage & budget","project":"Project","tasks":"Tasks","outfit_default":"Knit sweater","outfit_hoodie":"Cat-ear hoodie","outfit_gothic":"Gothic lolita","outfit_pajama":"Star pajamas","act_sit":"Sit","act_stretch":"Stretch","act_hug":"Hug cat","act_lie":"Lie down","act_cheer":"Cheer","act_drink":"Hot drink","act_music":"Music","act_video":"Video","st_idle":"Idle","st_working":"Working","st_thinking":"Thinking","st_waiting_approval":"Needs your OK","st_waiting_input":"Waiting for you","st_done":"Just finished","st_error":"Error","outfitDone":"Outfit changed: ","outfitAsk":". How does it look?","noAction":"That action isn't ready yet.","syncOff":"The desktop pet is offline. Settings will sync when it reconnects.","syncDone":"Settings synced with the desktop pet.","timeout":"Timed out waiting for Cindy","noReply":"No reply received","budgetOut":"Today's budget is used up… I'm worn out.","budgetLow":"Only a little budget left today, use it wisely~","workStart1":"Let's get going, I'm with you~","workStart2":"It has started working, so I'll get serious too.","thinkingNote":"Thinking it over…","needConfirm":"I need you to confirm something~","needAnswer":"It's waiting for your answer.","errorNote":"Something went wrong… take your time, check the log first.","doneNote":"This round is done!","todayTokens":"Total today: ","tokensSuffix":" tokens.","b_ui_sync_on":"OK, settings and my messages will sync to the desktop pet.","b_role_switched":"I'm now \"","b_role_switched_end":"\".","b_desk_online_hint":"Desktop pet is online. To have it chat with Cindy's model: right-click the desktop pet → Settings → chat source → \"Cindy model\" (keep this page open).","b_desk_offline_hint":"Desktop pet not detected. Install and start it and a green dot will appear here. Right-click it and tick \"Follow Cindy\" so it appears with Cindy automatically.","b_dot_online":"Desktop pet online","b_dot_offline":"Desktop pet not detected","b_stat_idle":"Idle","b_rel_just":"just now","b_rel_min":" min ago","b_rel_hour":" h ago","b_rel_day":" d ago","b_budget_none":"no budget set","b_budget_used":"used","b_budget_left":"about left","b_budget_today":"Today","b_budget_month":"This month","b_models_today":"Models today: ","b_no_project":"No project folder chosen yet. Once you pick one, I can count files, show the language mix and flag TODOs (read-only, nothing uploaded).","b_files_count":" files · ","b_dirs_count":" folders · ","b_truncated":" (stats truncated)","b_unknown_branch":"unknown branch","b_git_label":"Git: ","b_recent_changes":"Recent changes: ","b_scanned_at":"Scanned ","b_task_read_fail":"Failed to load tasks: ","b_task_perm_hint":" (open the plugin details and confirm task viewing permission)","b_task_unsupported":"This Cindy version doesn't expose the project task API yet.","b_task_need_project":"Switch to a session, or choose a project folder above.","b_task_none":"This project has no tasks yet.","b_task_untitled":"(untitled)","b_open_btn":"Open","b_pick_wait":"Choose a project folder in the window that opens…","b_scan_fail":"Scan failed","b_pick_hint_budget":"Budget saved.","b_greet_late":"Still up this late… I'll keep you company a bit, but don't stay up too long.","b_greet_morning":"Good morning. Let's do our best together today.","b_greet_noon":"It's noon, remember to eat.","b_greet_afternoon":"Good afternoon, want some water?","b_greet_evening":"Good evening, you worked hard today.","b_greet_night":"It's late, go get some rest.","b_keepaway":"Chat character","rel_just":"just now","rel_min":" min ago","rel_hour":" h ago","rel_day":" d ago","title":"Desk Pet","sync_tip":"Outfit, role and name sync both ways; chat replies here also sync to the desktop pet","dot_tip":"Desktop app status","month_label":"This month: ","ph_daily":"Daily budget (tokens)","ph_monthly":"Monthly budget (tokens)","save":"Save","budget_note":"Cindy does not give plugins your real remaining quota, so this is an estimate from your budget and recorded usage.","sprite_alt":"Desk pet","ph_chat":"Say something, or pet my head…","dl_body":"Chat, outfits, actions and work status all work here. To keep the pet on your desktop and moving on screen while you listen to music or watch videos, download the full desktop app and install it yourself. Once installed, a green dot lights up here.","dl_url_label":"Full download link (if it does not open, copy it into your browser):","tok_io":"In {in} · Out {out} · {turns} turns","used_line":"{lbl}: used {used} / {limit}, about {pct}% left","files_line":"{files} files · {dirs} folders · {mb} MB{trunc}","trunc":" (count truncated)","commit_fmt":"{rel} “{msg}”","err_wrap":"({err})","budget_saved":"Budget saved.","project_seen":"Done looking, I've got a good sense of this project.","no_folder":"No folder selected","role_default":"Tough but tender","role_gentle":"Gentle companion","role_genki":"Energetic buddy"},
  "zh-TW": {"sync":"與桌面版同步","dash":"工作台","trialTitle":"試用中：頁面裡的桌寵可以直接用","send":"傳送","pickProject":"選擇專案資料夾","rescan":"重新掃描","usage":"用量與預算","project":"專案","tasks":"任務","outfit_default":"針織衫","outfit_hoodie":"貓耳連帽衫","outfit_gothic":"蘿莉塔","outfit_pajama":"睡衣","act_sit":"坐下","act_stretch":"伸懶腰","act_hug":"抱貓","act_lie":"趴著","act_cheer":"歡呼","act_drink":"喝熱飲","act_music":"聽音樂","act_video":"看影片","st_idle":"閒置","st_working":"工作中","st_thinking":"思考中","st_waiting_approval":"等你確認","st_waiting_input":"等你回答","st_done":"剛做完","st_error":"出錯了","outfitDone":"換好囉：","outfitAsk":"。怎麼樣？","noAction":"這個動作還沒準備好。","syncOff":"桌面版目前沒有在線，設定會在它下次連上時自動同步。","syncDone":"已同步桌面版的設定。","timeout":"等待 Cindy 逾時","noReply":"沒有收到回覆","budgetOut":"今天的預算用完囉……累趴了。","budgetLow":"今天的預算只剩一點點了，省著點用～","workStart1":"開工囉，我陪著你～","workStart2":"它開始幹活了，我也認真起來。","thinkingNote":"在想事情……","needConfirm":"需要你確認一下喔～","needAnswer":"它在等你回答呢。","errorNote":"出錯了……別急，先看看日誌。","doneNote":"這一輪做完囉！","todayTokens":"今天累計 ","tokensSuffix":" tokens。","b_ui_sync_on":"好，設定和我的話都會同步給桌面版。","b_role_switched":"我現在是「","b_role_switched_end":"」囉。","b_desk_online_hint":"桌面版在線。想讓它用 Cindy 的模型聊天：桌面版右鍵 → 設定 → 對話來源選「Cindy 模型」（需保持本頁面開啟）。","b_desk_offline_hint":"未偵測到桌面版桌寵。安裝並啟動桌面版後，這裡會亮綠點；在桌面版右鍵勾選「跟隨 Cindy」，它就會跟著 Cindy 自動出現。","b_dot_online":"桌面版在線","b_dot_offline":"未偵測到桌面版","b_stat_idle":"閒置","b_rel_just":"剛剛","b_rel_min":" 分鐘前","b_rel_hour":" 小時前","b_rel_day":" 天前","b_budget_none":"未設定預算","b_budget_used":"已用","b_budget_left":"剩餘約","b_budget_today":"今日","b_budget_month":"本月","b_models_today":"今日模型：","b_no_project":"還沒有選擇專案資料夾。選擇後，我可以幫你數檔案、看看語言比例、提醒 TODO（唯讀統計，不上傳）。","b_files_count":" 個檔案 · ","b_dirs_count":" 個目錄 · ","b_truncated":"（已截斷統計）","b_unknown_branch":"未知分支","b_git_label":"Git：","b_recent_changes":"最近異動：","b_scanned_at":"掃描於 ","b_task_read_fail":"讀取任務失敗：","b_task_perm_hint":"（可在外掛詳細頁面點「確認任務檢視權限」）","b_task_unsupported":"目前的 Cindy 版本還沒開放「檢視專案任務」介面。","b_task_need_project":"先切換到一個對話，或在上面選擇專案資料夾。","b_task_none":"這個專案暫時沒有任務。","b_task_untitled":"（無標題）","b_open_btn":"開啟","b_pick_wait":"請在跳出的視窗裡選擇專案資料夾…","b_scan_fail":"掃描失敗","b_pick_hint_budget":"預算已儲存。","b_greet_late":"這麼晚還沒睡……我陪你一下子，但別太晚。","b_greet_morning":"早安。今天也一起加油吧。","b_greet_noon":"中午囉，記得吃飯。","b_greet_afternoon":"下午好，要不要喝點水？","b_greet_evening":"晚上好，今天辛苦了。","b_greet_night":"夜深了，快去休息吧。","b_keepaway":"聊天角色","rel_just":"剛剛","rel_min":" 分鐘前","rel_hour":" 小時前","rel_day":" 天前","title":"桌寵","sync_tip":"服裝、角色、稱呼雙向同步；這裡的聊天回覆也會同步給桌面版桌寵","dot_tip":"桌面版狀態","month_label":"本月：","ph_daily":"每日預算 tokens","ph_monthly":"每月預算 tokens","save":"儲存","budget_note":"Cindy 不對外掛開放真實剩餘額度，這裡按你設的預算和已記錄的用量估算。","sprite_alt":"桌寵","ph_chat":"跟我說點什麼，或在頭上來回摸一摸…","dl_body":"聊天、換裝、動作和工作狀態都可以在這裡使用。想讓桌寵常駐桌面、聽歌看影片時在螢幕上跑，需要下載完整的桌面版，自行安裝後這裡會亮綠點。","dl_url_label":"完整版下載地址（點不了的話複製到瀏覽器開啟）：","tok_io":"輸入 {in} · 輸出 {out} · {turns} 輪","used_line":"{lbl}：已用 {used} / {limit}，剩餘約 {pct}%","files_line":"{files} 個檔案 · {dirs} 個資料夾 · {mb} MB{trunc}","trunc":"（已截斷統計）","commit_fmt":"{rel}「{msg}」","err_wrap":"（{err}）","budget_saved":"預算已儲存。","project_seen":"看完了，這個專案我大概有數了。","no_folder":"沒有選擇資料夾","role_default":"嘴硬心軟","role_gentle":"溫柔陪伴","role_genki":"元氣搭子"},
  "ja": {"sync":"デスクトップ版と同期","dash":"ワークスペース","trialTitle":"体験中：ページ内のデスクトップペットはそのまま使えます","send":"送信","pickProject":"プロジェクトフォルダを選択","rescan":"再スキャン","usage":"使用量と予算","project":"プロジェクト","tasks":"タスク","outfit_default":"ニットセーター","outfit_hoodie":"猫耳パーカー","outfit_gothic":"ゴスロリ","outfit_pajama":"パジャマ","act_sit":"座る","act_stretch":"伸びをする","act_hug":"猫を抱っこ","act_lie":"うつ伏せ","act_cheer":"歓声をあげる","act_drink":"ホットドリンクを飲む","act_music":"音楽を聴く","act_video":"動画を見る","st_idle":"待機中","st_working":"作業中","st_thinking":"考え中","st_waiting_approval":"確認待ち","st_waiting_input":"回答待ち","st_done":"完了直後","st_error":"エラー発生","outfitDone":"着替えたよ：","outfitAsk":"。どうかな？","noAction":"このアクションはまだ準備できていません。","syncOff":"デスクトップ版がオフラインです。次に接続したときに設定を自動で同期します。","syncDone":"デスクトップ版の設定を同期しました。","timeout":"Cindy の応答がタイムアウトしました","noReply":"返答を受け取れませんでした","budgetOut":"今日の予算を使い切っちゃった……もうへとへと。","budgetLow":"今日の予算がほんの少ししか残っていません。節約して使ってね～","workStart1":"作業開始だよ、そばで見てるからね～","workStart2":"作業を始めたみたい。私もちゃんと集中しなきゃ。","thinkingNote":"考え中……","needConfirm":"確認が必要だよ～","needAnswer":"回答を待ってるみたいだよ。","errorNote":"エラーが出ちゃった……焦らないで、まずログを確認してね。","doneNote":"このラウンド完了だよ！","todayTokens":"本日の累計 ","tokensSuffix":" トークン。","b_ui_sync_on":"わかった、設定と私の言葉はデスクトップ版にも同期されるよ。","b_role_switched":"今から「","b_role_switched_end":"」になるね。","b_desk_online_hint":"デスクトップ版はオンラインです。Cindy のモデルでチャットさせたい場合は、デスクトップ版で右クリック → 設定 → 会話ソースで「Cindy モデル」を選んでください（このページを開いたままにしてください）。","b_desk_offline_hint":"デスクトップ版のペットが検出されません。デスクトップ版をインストールして起動すると、ここに緑のドットが点灯します。デスクトップ版で右クリックして「Cindy に追従」にチェックを入れると、Cindy と一緒に自動で表示されます。","b_dot_online":"デスクトップ版オンライン","b_dot_offline":"デスクトップ版が未検出","b_stat_idle":"待機中","b_rel_just":"たった今","b_rel_min":" 分前","b_rel_hour":" 時間前","b_rel_day":" 日前","b_budget_none":"予算が未設定です","b_budget_used":"使用済み","b_budget_left":"残り約","b_budget_today":"本日","b_budget_month":"今月","b_models_today":"本日のモデル：","b_no_project":"プロジェクトフォルダがまだ選択されていません。選択すると、ファイル数の集計、言語の割合確認、TODO のリマインドができます（読み取り専用の統計で、アップロードはしません）。","b_files_count":" 件のファイル · ","b_dirs_count":" 個のディレクトリ · ","b_truncated":"（統計を打ち切りました）","b_unknown_branch":"不明なブランチ","b_git_label":"Git：","b_recent_changes":"最近の変更：","b_scanned_at":"スキャン日時 ","b_task_read_fail":"タスクの読み込みに失敗しました：","b_task_perm_hint":"（プラグインの詳細ページで「タスク閲覧権限を確認」をクリックできます）","b_task_unsupported":"現在の Cindy バージョンでは「プロジェクトタスクの閲覧」APIがまだ公開されていません。","b_task_need_project":"先にセッションを切り替えるか、上でプロジェクトフォルダを選択してください。","b_task_none":"このプロジェクトにはまだタスクがありません。","b_task_untitled":"（タイトルなし）","b_open_btn":"開く","b_pick_wait":"ポップアップウィンドウでプロジェクトフォルダを選択してください…","b_scan_fail":"スキャンに失敗しました","b_pick_hint_budget":"予算を保存しました。","b_greet_late":"こんな遅くまで起きてるの……少しだけ付き合うけど、遅くなりすぎないでね。","b_greet_morning":"おはよう。今日も一緒にがんばろう。","b_greet_noon":"お昼だよ、ごはん忘れないでね。","b_greet_afternoon":"こんにちは、お水でも飲む？","b_greet_evening":"こんばんは、今日もお疲れさま。","b_greet_night":"夜ふかししないで、そろそろ休んでね。","b_keepaway":"チャット相手","rel_just":"たった今","rel_min":" 分前","rel_hour":" 時間前","rel_day":" 日前","title":"デスクトップペット","sync_tip":"衣装・キャラクター・呼び名は双方向に同期されます。ここでのチャット返信もデスクトップ版ペットに同期されます","dot_tip":"デスクトップ版の状態","month_label":"今月：","ph_daily":"1日の予算（tokens）","ph_monthly":"1か月の予算（tokens）","save":"保存","budget_note":"Cindy はプラグインに実際の残り枠を公開していないため、設定した予算と記録済みの使用量から見積もっています。","sprite_alt":"ペット","ph_chat":"何か話しかけるか、頭をなでてみてね…","dl_body":"チャット、衣装、動作、作業状況はすべてここで使えます。ペットをデスクトップに常駐させ、音楽や動画に合わせて画面を動かしたい場合は、完全版のデスクトップアプリをダウンロードして自分でインストールしてください。インストールするとここに緑の点が点灯します。","dl_url_label":"完全版のダウンロード先（クリックできない場合はブラウザにコピーして開いてください）：","tok_io":"入力 {in} · 出力 {out} · {turns} 回","used_line":"{lbl}：使用 {used} / {limit}、残りおよそ {pct}%","files_line":"{files} ファイル · {dirs} フォルダ · {mb} MB{trunc}","trunc":"（集計を打ち切り）","commit_fmt":"{rel}「{msg}」","err_wrap":"（{err}）","budget_saved":"予算を保存しました。","project_seen":"見終わったよ、このプロジェクトのことはだいたいわかったかな。","no_folder":"フォルダが選択されていません","role_default":"素直じゃないけど優しい","role_gentle":"やさしく寄り添う","role_genki":"元気なパートナー"},
  "ko": {"sync":"데스크톱 버전과 동기화","dash":"작업대","trialTitle":"체험 중: 페이지의 데스크 펫을 바로 사용할 수 있어요","send":"보내기","pickProject":"프로젝트 폴더 선택","rescan":"다시 스캔","usage":"사용량 및 예산","project":"프로젝트","tasks":"작업","outfit_default":"니트 스웨터","outfit_hoodie":"고양이 귀 후디","outfit_gothic":"고스로리","outfit_pajama":"잠옷","act_sit":"앉기","act_stretch":"기지개 켜기","act_hug":"고양이 안기","act_lie":"엎드리기","act_cheer":"환호하기","act_drink":"따뜻한 음료 마시기","act_music":"음악 듣기","act_video":"영상 보기","st_idle":"대기 중","st_working":"작업 중","st_thinking":"생각 중","st_waiting_approval":"확인 대기 중","st_waiting_input":"답변 대기 중","st_done":"방금 완료","st_error":"오류 발생","outfitDone":"갈아입었어요: ","outfitAsk":". 어때요?","noAction":"이 동작은 아직 준비되지 않았어요.","syncOff":"데스크톱 버전이 오프라인이에요. 다음에 연결되면 설정이 자동으로 동기화돼요.","syncDone":"데스크톱 버전 설정을 동기화했어요.","timeout":"Cindy 응답 대기 시간 초과","noReply":"응답을 받지 못했어요","budgetOut":"오늘 예산을 다 썼어요……지쳐버렸어요.","budgetLow":"오늘 예산이 조금밖에 안 남았어요. 아껴 써요～","workStart1":"작업 시작! 옆에서 같이 있을게요～","workStart2":"작업을 시작했으니 나도 집중할게요.","thinkingNote":"생각하는 중이에요……","needConfirm":"확인이 필요해요～","needAnswer":"답변을 기다리고 있어요.","errorNote":"오류가 났어요……서두르지 말고 먼저 로그를 확인해 봐요.","doneNote":"이번 작업 끝났어요!","todayTokens":"오늘 누적 ","tokensSuffix":" tokens.","b_ui_sync_on":"좋아요, 설정과 제 말 모두 데스크톱 버전과 동기화될 거예요.","b_role_switched":"지금은 「","b_role_switched_end":"」이에요.","b_desk_online_hint":"데스크톱 버전이 온라인이에요. Cindy 모델로 대화하려면 데스크톱 버전에서 우클릭 → 설정 → 대화 소스에서 “Cindy 모델”을 선택하세요(이 페이지를 열어 둬야 해요).","b_desk_offline_hint":"데스크톱 펫이 감지되지 않았어요. 데스크톱 버전을 설치하고 실행하면 여기에 초록 점이 켜져요. 데스크톱 버전에서 우클릭 후 “Cindy 따라가기”를 체크하면 Cindy와 함께 자동으로 나타나요.","b_dot_online":"데스크톱 버전 온라인","b_dot_offline":"데스크톱 버전 미감지","b_stat_idle":"대기 중","b_rel_just":"방금","b_rel_min":" 분 전","b_rel_hour":" 시간 전","b_rel_day":" 일 전","b_budget_none":"예산이 설정되지 않았어요","b_budget_used":"사용","b_budget_left":"약 남음","b_budget_today":"오늘","b_budget_month":"이번 달","b_models_today":"오늘의 모델: ","b_no_project":"아직 프로젝트 폴더를 선택하지 않았어요. 선택하면 파일 개수를 세거나 언어 비율을 보거나 TODO를 알려 줄 수 있어요(읽기 전용 통계이며 업로드하지 않아요).","b_files_count":" 개 파일 · ","b_dirs_count":" 개 디렉터리 · ","b_truncated":"(통계가 일부 잘렸어요)","b_unknown_branch":"알 수 없는 브랜치","b_git_label":"Git: ","b_recent_changes":"최근 변경: ","b_scanned_at":"스캔 시각 ","b_task_read_fail":"작업을 불러오지 못했어요: ","b_task_perm_hint":"(플러그인 상세 페이지에서 “작업 보기 권한 확인”을 누르세요)","b_task_unsupported":"현재 Cindy 버전에서는 “프로젝트 작업 보기” 인터페이스를 아직 제공하지 않아요.","b_task_need_project":"먼저 대화를 전환하거나 위에서 프로젝트 폴더를 선택하세요.","b_task_none":"이 프로젝트에는 아직 작업이 없어요.","b_task_untitled":"(제목 없음)","b_open_btn":"열기","b_pick_wait":"팝업 창에서 프로젝트 폴더를 선택하세요…","b_scan_fail":"스캔 실패","b_pick_hint_budget":"예산을 저장했어요.","b_greet_late":"이 시간까지 안 자고 있어요……잠깐 같이 있어 줄게요. 그래도 너무 늦지는 마요.","b_greet_morning":"좋은 아침이에요. 오늘도 같이 힘내요.","b_greet_noon":"점심시간이에요. 밥 꼭 챙겨 먹어요.","b_greet_afternoon":"좋은 오후예요. 물 좀 마실래요?","b_greet_evening":"좋은 저녁이에요. 오늘도 고생 많았어요.","b_greet_night":"밤이 깊었어요. 얼른 쉬러 가요.","b_keepaway":"대화 캐릭터","rel_just":"방금","rel_min":" 분 전","rel_hour":" 시간 전","rel_day":" 일 전","title":"데스크 펫","sync_tip":"옷, 역할, 호칭이 양방향으로 동기화돼요. 여기서의 채팅 답변도 데스크톱 펫에 동기화돼요","dot_tip":"데스크톱 버전 상태","month_label":"이번 달: ","ph_daily":"일일 예산(tokens)","ph_monthly":"월간 예산(tokens)","save":"저장","budget_note":"Cindy는 플러그인에 실제 남은 한도를 공개하지 않아서, 설정한 예산과 기록된 사용량으로 추정해요.","sprite_alt":"펫","ph_chat":"무슨 말이든 해 보거나, 머리를 쓰다듬어 줘요…","dl_body":"채팅, 옷 갈아입히기, 동작, 작업 상태는 모두 여기서 쓸 수 있어요. 펫을 바탕화면에 상주시키고 음악을 듣거나 영상을 볼 때 화면에서 움직이게 하려면 전체 데스크톱 버전을 내려받아 직접 설치하세요. 설치하면 여기에 초록 점이 켜져요.","dl_url_label":"전체 버전 다운로드 주소(클릭이 안 되면 복사해서 브라우저에 열어 주세요):","tok_io":"입력 {in} · 출력 {out} · {turns}턴","used_line":"{lbl}: 사용 {used} / {limit}, 약 {pct}% 남음","files_line":"파일 {files}개 · 폴더 {dirs}개 · {mb} MB{trunc}","trunc":" (집계가 잘림)","commit_fmt":"{rel} “{msg}”","err_wrap":"({err})","budget_saved":"예산을 저장했어요.","project_seen":"다 살펴봤어요, 이 프로젝트는 대충 파악했어요.","no_folder":"선택된 폴더가 없어요","role_default":"츤데레","role_gentle":"다정한 동반자","role_genki":"씩씩한 짝꿍"},
  "es": {"sync":"Sincronizar con la app de escritorio","dash":"Panel de trabajo","trialTitle":"Prueba: la mascota de la página ya se puede usar directamente","send":"Enviar","pickProject":"Elegir carpeta del proyecto","rescan":"Volver a escanear","usage":"Uso y presupuesto","project":"Proyecto","tasks":"Tareas","outfit_default":"Suéter de punto","outfit_hoodie":"Sudadera con orejas de gato","outfit_gothic":"Lolita","outfit_pajama":"Pijama","act_sit":"Sentarse","act_stretch":"Estirarse","act_hug":"Abrazar al gato","act_lie":"Tumbarse","act_cheer":"Celebrar","act_drink":"Tomar algo caliente","act_music":"Escuchar música","act_video":"Ver un video","st_idle":"Libre","st_working":"Trabajando","st_thinking":"Pensando","st_waiting_approval":"Esperando tu confirmación","st_waiting_input":"Esperando tu respuesta","st_done":"Recién terminado","st_error":"Hubo un error","outfitDone":"Listo, me cambié: ","outfitAsk":". ¿Qué tal?","noAction":"Esta acción todavía no está lista.","syncOff":"La app de escritorio no está en línea. Los ajustes se sincronizarán automáticamente la próxima vez que se conecte.","syncDone":"Ajustes de la app de escritorio sincronizados.","timeout":"Tiempo de espera de Cindy agotado","noReply":"No se recibió respuesta","budgetOut":"Se acabó el presupuesto de hoy… me has dejado agotada.","budgetLow":"Solo queda un poquito del presupuesto de hoy, ¡gástalo con cuidado~!","workStart1":"¡Empezamos! Estoy contigo~","workStart2":"Ya se ha puesto a trabajar, yo también me pongo seria.","thinkingNote":"Pensando en algo…","needConfirm":"Necesito que lo confirmes~","needAnswer":"Está esperando tu respuesta.","errorNote":"Algo salió mal… no te preocupes, primero revisa el registro.","doneNote":"¡Esta ronda ya terminó!","todayTokens":"Total de hoy: ","tokensSuffix":" tokens.","b_ui_sync_on":"Vale, los ajustes y mis mensajes se sincronizarán con la app de escritorio.","b_role_switched":"Ahora soy «","b_role_switched_end":"».","b_desk_online_hint":"La app de escritorio está en línea. Para que use el modelo de Cindy en el chat: clic derecho en la app de escritorio → Ajustes → en Fuente de conversación elige «Modelo de Cindy» (mantén esta página abierta).","b_desk_offline_hint":"No se detecta la mascota de escritorio. Instala e inicia la app de escritorio; aquí se encenderá un punto verde. En la app de escritorio, marca con clic derecho «Seguir a Cindy» y aparecerá junto a Cindy automáticamente.","b_dot_online":"App de escritorio en línea","b_dot_offline":"No se detecta la app de escritorio","b_stat_idle":"Libre","b_rel_just":"justo ahora","b_rel_min":" min atrás","b_rel_hour":" h atrás","b_rel_day":" días atrás","b_budget_none":"Sin presupuesto definido","b_budget_used":"Usado","b_budget_left":"Quedan unos","b_budget_today":"Hoy","b_budget_month":"Este mes","b_models_today":"Modelos de hoy: ","b_no_project":"Aún no has elegido una carpeta de proyecto. Una vez elegida, puedo contar archivos, ver el porcentaje de cada lenguaje y recordarte los TODO (solo lectura, no se sube nada).","b_files_count":" archivos · ","b_dirs_count":" carpetas · ","b_truncated":"(estadística recortada)","b_unknown_branch":"Rama desconocida","b_git_label":"Git: ","b_recent_changes":"Cambios recientes: ","b_scanned_at":"Escaneado el ","b_task_read_fail":"Error al leer las tareas: ","b_task_perm_hint":"(Puedes pulsar «Confirmar permiso para ver tareas» en la página de detalles del plugin)","b_task_unsupported":"La versión actual de Cindy todavía no ofrece la interfaz para «ver tareas del proyecto».","b_task_need_project":"Primero cambia a una sesión o elige arriba una carpeta de proyecto.","b_task_none":"Este proyecto no tiene tareas por ahora.","b_task_untitled":"(sin título)","b_open_btn":"Abrir","b_pick_wait":"Elige la carpeta del proyecto en la ventana que aparecerá…","b_scan_fail":"Error al escanear","b_pick_hint_budget":"Presupuesto guardado.","b_greet_late":"Todavía despierto a estas horas… Te acompaño un rato, pero no te quedes hasta muy tarde.","b_greet_morning":"Buenos días. Hoy también, ¡a darle!","b_greet_noon":"Ya es mediodía, no te olvides de comer.","b_greet_afternoon":"Buenas tardes, ¿quieres beber un poco de agua?","b_greet_evening":"Buenas noches, hoy te has esforzado mucho.","b_greet_night":"Es tarde, ve a descansar.","b_keepaway":"Personaje del chat","rel_just":"justo ahora","rel_min":" min atrás","rel_hour":" h atrás","rel_day":" días atrás","title":"Mascota","sync_tip":"Vestuario, rol y tratamiento se sincronizan en ambos sentidos; las respuestas del chat aquí también se sincronizan con la mascota de escritorio","dot_tip":"Estado de la app de escritorio","month_label":"Este mes: ","ph_daily":"Presupuesto diario (tokens)","ph_monthly":"Presupuesto mensual (tokens)","save":"Guardar","budget_note":"Cindy no ofrece a los plugins la cuota real restante, así que esto se estima con tu presupuesto y el uso registrado.","sprite_alt":"Mascota","ph_chat":"Dime algo, o acaricia mi cabeza…","dl_body":"El chat, la ropa, las acciones y el estado de trabajo funcionan aquí. Para tener la mascota fija en el escritorio y moviéndose en pantalla mientras escuchas música o ves vídeos, descarga la app de escritorio completa e instálala tú mismo. Al instalarla, aquí se encenderá un punto verde.","dl_url_label":"Enlace de descarga completo (si no funciona al hacer clic, cópialo en el navegador):","tok_io":"Entrada {in} · Salida {out} · {turns} turnos","used_line":"{lbl}: usado {used} / {limit}, quedan unos {pct}%","files_line":"{files} archivos · {dirs} carpetas · {mb} MB{trunc}","trunc":" (recuento truncado)","commit_fmt":"{rel} «{msg}»","err_wrap":"({err})","budget_saved":"Presupuesto guardado.","project_seen":"Ya lo he visto, más o menos me hago una idea de este proyecto.","no_folder":"No se ha elegido ninguna carpeta","role_default":"Gruñona pero tierna","role_gentle":"Compañía amable","role_genki":"Compañero enérgico"},
  "fr": {"sync":"Synchro avec le bureau","dash":"Tableau de bord","trialTitle":"Essai en cours : le pet de la page peut être utilisé directement","send":"Envoyer","pickProject":"Choisir le dossier du projet","rescan":"Rescanner","usage":"Utilisation et budget","project":"Projet","tasks":"Tâches","outfit_default":"Pull en maille","outfit_hoodie":"Sweat à oreilles de chat","outfit_gothic":"Lolita","outfit_pajama":"Pyjama","act_sit":"S'asseoir","act_stretch":"S'étirer","act_hug":"Serrer le chat","act_lie":"S'allonger","act_cheer":"Acclamer","act_drink":"Boire une boisson chaude","act_music":"Écouter de la musique","act_video":"Regarder une vidéo","st_idle":"Inactif","st_working":"Au travail","st_thinking":"Réflexion","st_waiting_approval":"Attend ta confirmation","st_waiting_input":"Attend ta réponse","st_done":"Vient de finir","st_error":"Erreur","outfitDone":"Tenue changée : ","outfitAsk":". Alors, ça te plaît ?","noAction":"Cette action n'est pas encore prête.","syncOff":"Le bureau n'est pas en ligne. Les réglages se synchroniseront automatiquement à sa prochaine connexion.","syncDone":"Réglages du bureau synchronisés.","timeout":"Délai d'attente de Cindy dépassé","noReply":"Aucune réponse reçue","budgetOut":"Le budget d'aujourd'hui est épuisé... je suis crevée.","budgetLow":"Il ne reste plus grand-chose du budget d'aujourd'hui, ménage-le un peu !","workStart1":"C'est parti, je reste avec toi !","workStart2":"Il se met au travail, je me mets aussi à fond.","thinkingNote":"Je réfléchis...","needConfirm":"Il faut que tu confirmes, hein !","needAnswer":"Il attend ta réponse.","errorNote":"Un problème... Pas de panique, regardons d'abord les journaux.","doneNote":"Ce tour est terminé !","todayTokens":"Total d'aujourd'hui : ","tokensSuffix":" tokens.","b_ui_sync_on":"D'accord, les réglages et mes messages seront synchronisés avec le bureau.","b_role_switched":"Je suis maintenant « ","b_role_switched_end":" ».","b_desk_online_hint":"Le bureau est en ligne. Pour qu'il discute avec le modèle Cindy : clic droit sur le pet de bureau → Paramètres → Source de conversation → « Modèle Cindy » (cette page doit rester ouverte).","b_desk_offline_hint":"Pet de bureau non détecté. Installe et lance la version bureau : un voyant vert apparaîtra ici. Coche « Suivre Cindy » dans le clic droit du pet de bureau, il apparaîtra automatiquement avec Cindy.","b_dot_online":"Bureau en ligne","b_dot_offline":"Bureau non détecté","b_stat_idle":"Inactif","b_rel_just":"À l'instant","b_rel_min":" min plus tôt","b_rel_hour":" h plus tôt","b_rel_day":" j plus tôt","b_budget_none":"Aucun budget défini","b_budget_used":"Utilisé","b_budget_left":"Reste environ","b_budget_today":"Aujourd'hui","b_budget_month":"Ce mois-ci","b_models_today":"Modèles d'aujourd'hui : ","b_no_project":"Aucun dossier de projet choisi. Une fois choisi, je peux compter les fichiers, voir la répartition des langages et te rappeler les TODO (lecture seule, rien n'est envoyé).","b_files_count":" fichiers · ","b_dirs_count":" dossiers · ","b_truncated":"(statistiques tronquées)","b_unknown_branch":"Branche inconnue","b_git_label":"Git : ","b_recent_changes":"Modifications récentes : ","b_scanned_at":"Scanné à ","b_task_read_fail":"Échec de lecture des tâches : ","b_task_perm_hint":"(tu peux cliquer sur « Confirmer l'accès aux tâches » dans la page du plugin)","b_task_unsupported":"Cette version de Cindy n'expose pas encore l'interface « Voir les tâches du projet ».","b_task_need_project":"Passe d'abord à une session, ou choisis un dossier de projet ci-dessus.","b_task_none":"Ce projet n'a pas de tâches pour le moment.","b_task_untitled":"(sans titre)","b_open_btn":"Ouvrir","b_pick_wait":"Choisis le dossier du projet dans la fenêtre qui s'ouvre...","b_scan_fail":"Échec du scan","b_pick_hint_budget":"Budget enregistré.","b_greet_late":"Toujours debout à cette heure-ci... Je reste un peu avec toi, mais ne veille pas trop tard.","b_greet_morning":"Bonjour. On s'y met ensemble aujourd'hui ?","b_greet_noon":"Il est midi, n'oublie pas de manger !","b_greet_afternoon":"Bon après-midi, tu veux boire un peu d'eau ?","b_greet_evening":"Bonsoir, bravo pour ta journée.","b_greet_night":"Il est tard, va te reposer !","b_keepaway":"Personnage de discussion","rel_just":"À l'instant","rel_min":" min plus tôt","rel_hour":" h plus tôt","rel_day":" j plus tôt","title":"Pet de bureau","sync_tip":"Tenue, rôle et prénom se synchronisent dans les deux sens ; les réponses du chat ici sont aussi synchronisées avec le pet de bureau","dot_tip":"État de l'app de bureau","month_label":"Ce mois-ci : ","ph_daily":"Budget quotidien (tokens)","ph_monthly":"Budget mensuel (tokens)","save":"Enregistrer","budget_note":"Cindy ne fournit pas aux plugins le quota réel restant ; ceci est une estimation basée sur ton budget et l'usage enregistré.","sprite_alt":"Pet","ph_chat":"Dis-moi quelque chose, ou caresse-moi la tête…","dl_body":"Le chat, les tenues, les actions et l'état de travail sont disponibles ici. Pour garder le pet sur ton bureau et qu'il bouge à l'écran pendant que tu écoutes de la musique ou regardes des vidéos, télécharge l'application de bureau complète et installe-la toi-même. Une fois installée, un point vert s'allumera ici.","dl_url_label":"Lien de téléchargement complet (si le clic ne fonctionne pas, copie-le dans ton navigateur) :","tok_io":"Entrée {in} · Sortie {out} · {turns} tours","used_line":"{lbl} : utilisé {used} / {limit}, environ {pct} % restant","files_line":"{files} fichiers · {dirs} dossiers · {mb} Mo{trunc}","trunc":" (comptage tronqué)","commit_fmt":"{rel} « {msg} »","err_wrap":"({err})","budget_saved":"Budget enregistré.","project_seen":"J'ai fini de regarder, je vois à peu près ce projet.","no_folder":"Aucun dossier sélectionné","role_default":"Dure mais tendre","role_gentle":"Présence douce","role_genki":"Binôme énergique"},
  "de": {"sync":"Mit Desktop-Version synchronisieren","dash":"Arbeitsbereich","trialTitle":"Testphase: Das Desktop-Pet auf dieser Seite kannst du direkt nutzen","send":"Senden","pickProject":"Projektordner auswählen","rescan":"Erneut scannen","usage":"Nutzung & Budget","project":"Projekt","tasks":"Aufgaben","outfit_default":"Strickpullover","outfit_hoodie":"Katzenohr-Hoodie","outfit_gothic":"Lolita","outfit_pajama":"Schlafanzug","act_sit":"Hinsetzen","act_stretch":"Sich strecken","act_hug":"Katze knuddeln","act_lie":"Hinlegen","act_cheer":"Jubeln","act_drink":"Heißes trinken","act_music":"Musik hören","act_video":"Video schauen","st_idle":"Frei","st_working":"Arbeitet","st_thinking":"Denkt nach","st_waiting_approval":"Wartet auf Bestätigung","st_waiting_input":"Wartet auf Antwort","st_done":"Gerade fertig","st_error":"Fehler","outfitDone":"Umgezogen: ","outfitAsk":". Wie findest du es?","noAction":"Diese Aktion ist noch nicht fertig.","syncOff":"Die Desktop-Version ist offline. Die Einstellungen werden automatisch synchronisiert, sobald sie wieder verbunden ist.","syncDone":"Einstellungen der Desktop-Version wurden synchronisiert.","timeout":"Zeitüberschreitung beim Warten auf Cindy","noReply":"Keine Antwort erhalten","budgetOut":"Das Budget für heute ist aufgebraucht … ich bin total platt.","budgetLow":"Das Budget für heute ist fast weg, geh sparsam damit um~","workStart1":"Los geht's, ich bin bei dir~","workStart2":"Es legt los, da werde ich auch ernst.","thinkingNote":"Denkt nach …","needConfirm":"Ich brauche mal deine Bestätigung~","needAnswer":"Es wartet auf deine Antwort.","errorNote":"Da ist was schiefgelaufen … keine Panik, schau erst mal ins Protokoll.","doneNote":"Diese Runde ist fertig!","todayTokens":"Heute insgesamt ","tokensSuffix":" Tokens.","b_ui_sync_on":"Okay, Einstellungen und meine Worte werden mit der Desktop-Version synchronisiert.","b_role_switched":"Ich bin jetzt als „","b_role_switched_end":"“.","b_desk_online_hint":"Desktop-Version ist online. Damit sie mit Cindys Modell chattet: In der Desktop-Version Rechtsklick → Einstellungen → Gesprächsquelle auf „Cindy-Modell“ stellen (diese Seite muss geöffnet bleiben).","b_desk_offline_hint":"Kein Desktop-Pet gefunden. Installiere und starte die Desktop-Version, dann leuchtet hier ein grüner Punkt. Aktiviere in der Desktop-Version per Rechtsklick „Cindy folgen“, dann erscheint es automatisch zusammen mit Cindy.","b_dot_online":"Desktop-Version online","b_dot_offline":"Desktop-Version nicht gefunden","b_stat_idle":"Frei","b_rel_just":"gerade eben","b_rel_min":" Min. her","b_rel_hour":" Std. her","b_rel_day":" Tage her","b_budget_none":"Kein Budget festgelegt","b_budget_used":"Verbraucht","b_budget_left":"Verbleibend ca.","b_budget_today":"Heute","b_budget_month":"Diesen Monat","b_models_today":"Modelle heute:","b_no_project":"Noch kein Projektordner ausgewählt. Nach der Auswahl kann ich für dich Dateien zählen, Sprachanteile ansehen und an TODOs erinnern (nur lesend ausgewertet, nichts wird hochgeladen).","b_files_count":" Dateien · ","b_dirs_count":" Ordner · ","b_truncated":"(Statistik gekürzt)","b_unknown_branch":"Unbekannter Branch","b_git_label":"Git:","b_recent_changes":"Letzte Änderungen:","b_scanned_at":"Gescannt am ","b_task_read_fail":"Aufgaben konnten nicht geladen werden: ","b_task_perm_hint":"(Auf der Plugin-Detailseite kannst du „Berechtigung zum Anzeigen von Aufgaben bestätigen“ klicken)","b_task_unsupported":"Diese Cindy-Version bietet die Schnittstelle „Projektaufgaben anzeigen“ noch nicht an.","b_task_need_project":"Wechsle zuerst zu einer Sitzung oder wähle oben einen Projektordner aus.","b_task_none":"In diesem Projekt gibt es vorerst keine Aufgaben.","b_task_untitled":"(ohne Titel)","b_open_btn":"Öffnen","b_pick_wait":"Wähle den Projektordner im geöffneten Fenster aus …","b_scan_fail":"Scan fehlgeschlagen","b_pick_hint_budget":"Budget gespeichert.","b_greet_late":"Noch so spät wach … Ich bleib ein bisschen bei dir, aber nicht mehr so lange.","b_greet_morning":"Guten Morgen. Lass uns heute wieder gemeinsam Gas geben.","b_greet_noon":"Mittag schon, denk ans Essen.","b_greet_afternoon":"Guten Nachmittag, magst du was trinken?","b_greet_evening":"Guten Abend, du hast heute hart gearbeitet.","b_greet_night":"Es ist spät, ab ins Bett mit dir.","b_keepaway":"Chat-Rolle","rel_just":"gerade eben","rel_min":" Min. her","rel_hour":" Std. her","rel_day":" Tage her","title":"Desktop-Pet","sync_tip":"Kleidung, Rolle und Anrede werden in beide Richtungen synchronisiert; Chat-Antworten hier werden auch an das Desktop-Pet übertragen","dot_tip":"Status der Desktop-App","month_label":"Diesen Monat: ","ph_daily":"Tagesbudget (Tokens)","ph_monthly":"Monatsbudget (Tokens)","save":"Speichern","budget_note":"Cindy stellt Plugins kein echtes Restkontingent bereit; dies ist eine Schätzung anhand deines Budgets und der erfassten Nutzung.","sprite_alt":"Pet","ph_chat":"Sag etwas, oder streichel mir über den Kopf…","dl_body":"Chat, Outfits, Aktionen und Arbeitsstatus funktionieren hier. Damit der Pet dauerhaft auf dem Desktop bleibt und beim Musikhören oder Videoschauen über den Bildschirm läuft, lade die vollständige Desktop-App herunter und installiere sie selbst. Nach der Installation leuchtet hier ein grüner Punkt.","dl_url_label":"Vollständiger Download-Link (falls nicht anklickbar, in den Browser kopieren):","tok_io":"Eingabe {in} · Ausgabe {out} · {turns} Runden","used_line":"{lbl}: verbraucht {used} / {limit}, ca. {pct}% übrig","files_line":"{files} Dateien · {dirs} Ordner · {mb} MB{trunc}","trunc":" (Zählung gekürzt)","commit_fmt":"{rel} „{msg}“","err_wrap":"({err})","budget_saved":"Budget gespeichert.","project_seen":"Fertig angeschaut, ich habe einen ganz guten Überblick über das Projekt.","no_folder":"Kein Ordner ausgewählt","role_default":"Zickig, aber herzlich","role_gentle":"Sanfte Begleitung","role_genki":"Energie-Buddy"},
  "pt-PT": {"sync":"Sincronizar com o desktop","dash":"Painel","trialTitle":"Em teste: o mascote da página já pode ser usado","send":"Enviar","pickProject":"Escolher pasta do projeto","rescan":"Analisar novamente","usage":"Utilização e orçamento","project":"Projeto","tasks":"Tarefas","outfit_default":"Camisola de malha","outfit_hoodie":"Sweatshirt de orelhas de gato","outfit_gothic":"Lolita","outfit_pajama":"Pijama","act_sit":"Sentar","act_stretch":"Espreguiçar","act_hug":"Abraçar o gato","act_lie":"Deitar-se de bruços","act_cheer":"Festejar","act_drink":"Beber algo quente","act_music":"Ouvir música","act_video":"Ver vídeo","st_idle":"Livre","st_working":"A trabalhar","st_thinking":"A pensar","st_waiting_approval":"À espera da tua confirmação","st_waiting_input":"À espera da tua resposta","st_done":"Acabou agora","st_error":"Ocorreu um erro","outfitDone":"Mudei de roupa: ","outfitAsk":". Que tal?","noAction":"Esta ação ainda não está pronta.","syncOff":"A versão de desktop não está online. As definições serão sincronizadas automaticamente na próxima ligação.","syncDone":"Definições da versão de desktop sincronizadas.","timeout":"Tempo de espera do Cindy esgotado","noReply":"Não foi recebida resposta","budgetOut":"O orçamento de hoje acabou... estou exausta.","budgetLow":"Resta pouco orçamento para hoje, poupa um bocadinho~","workStart1":"Bora lá, eu fico contigo~","workStart2":"Ele começou a trabalhar, e eu também me vou levar a sério.","thinkingNote":"A pensar nas coisas...","needConfirm":"Precisa da tua confirmação, ok~","needAnswer":"Está à tua espera para responderes.","errorNote":"Deu erro... calma, vê primeiro o registo.","doneNote":"Esta ronda já acabou!","todayTokens":"Total de hoje: ","tokensSuffix":" tokens.","b_ui_sync_on":"Certo, as definições e as minhas mensagens vão ser sincronizadas com a versão de desktop.","b_role_switched":"Agora sou «","b_role_switched_end":"».","b_desk_online_hint":"A versão de desktop está online. Para conversar com o modelo da Cindy: no desktop, carrega com o botão direito → Definições → em Origem da conversa escolhe «Modelo Cindy» (esta página tem de ficar aberta).","b_desk_offline_hint":"Não foi detetado o mascote da versão de desktop. Depois de instalares e iniciares a versão de desktop, aqui aparece um ponto verde; no desktop, carrega com o botão direito e marca «Seguir a Cindy» para que apareça automaticamente com a Cindy.","b_dot_online":"Versão de desktop online","b_dot_offline":"Versão de desktop não detetada","b_stat_idle":"Livre","b_rel_just":"Agora mesmo","b_rel_min":" min atrás","b_rel_hour":" h atrás","b_rel_day":" dias atrás","b_budget_none":"Orçamento não definido","b_budget_used":"Usado","b_budget_left":"Restam cerca de","b_budget_today":"Hoje","b_budget_month":"Este mês","b_models_today":"Modelos de hoje: ","b_no_project":"Ainda não escolheste uma pasta de projeto. Depois de escolheres, posso ajudar-te a contar ficheiros, ver a proporção de linguagens e lembrar-te dos TODO (estatísticas só de leitura, sem carregar nada).","b_files_count":" ficheiros · ","b_dirs_count":" pastas · ","b_truncated":"(estatísticas truncadas)","b_unknown_branch":"Ramo desconhecido","b_git_label":"Git: ","b_recent_changes":"Alterações recentes: ","b_scanned_at":"Analisado em ","b_task_read_fail":"Falha ao ler tarefas: ","b_task_perm_hint":"(podes carregar em «Confirmar permissão para ver tarefas» na página de detalhes do plugin)","b_task_unsupported":"Esta versão do Cindy ainda não disponibiliza a interface de «ver tarefas do projeto».","b_task_need_project":"Muda primeiro para uma sessão ou escolhe acima uma pasta de projeto.","b_task_none":"Este projeto não tem tarefas, por enquanto.","b_task_untitled":"(sem título)","b_open_btn":"Abrir","b_pick_wait":"Escolhe a pasta do projeto na janela que aparece…","b_scan_fail":"Falha na análise","b_pick_hint_budget":"Orçamento guardado.","b_greet_late":"Ainda acordado a esta hora... Fico contigo um bocadinho, mas não fiques até tarde.","b_greet_morning":"Bom dia. Vamos dar o nosso melhor hoje também.","b_greet_noon":"Já é meio-dia, não te esqueças de almoçar.","b_greet_afternoon":"Boa tarde, queres beber um pouco de água?","b_greet_evening":"Boa noite, trabalhaste muito hoje.","b_greet_night":"Já é tarde, vai descansar.","b_keepaway":"Papel no chat","rel_just":"Agora mesmo","rel_min":" min atrás","rel_hour":" h atrás","rel_day":" dias atrás","title":"Mascote de secretária","sync_tip":"Roupa, papel e tratamento sincronizam nos dois sentidos; as respostas do chat aqui também são sincronizadas com o mascote de secretária","dot_tip":"Estado da aplicação de secretária","month_label":"Este mês: ","ph_daily":"Orçamento diário (tokens)","ph_monthly":"Orçamento mensal (tokens)","save":"Guardar","budget_note":"O Cindy não disponibiliza aos plug-ins a cota real restante; isto é uma estimativa com base no seu orçamento e no uso registado.","sprite_alt":"Mascote","ph_chat":"Diz-me alguma coisa, ou faz-me festas na cabeça…","dl_body":"O chat, a roupa, as ações e o estado de trabalho estão disponíveis aqui. Para manter o mascote no ambiente de trabalho e a correr no ecrã enquanto ouve música ou vê vídeos, transfira a aplicação de secretária completa e instale-a você mesmo. Depois de instalada, aparece aqui um ponto verde.","dl_url_label":"Link de download completo (se não abrir ao clicar, copie para o navegador):","tok_io":"Entrada {in} · Saída {out} · {turns} turnos","used_line":"{lbl}: usado {used} / {limit}, restam cerca de {pct}%","files_line":"{files} ficheiros · {dirs} pastas · {mb} MB{trunc}","trunc":" (contagem truncada)","commit_fmt":"{rel} «{msg}»","err_wrap":"({err})","budget_saved":"Orçamento guardado.","project_seen":"Já vi, fiquei com uma boa ideia deste projeto.","no_folder":"Nenhuma pasta selecionada","role_default":"Ríspida mas meiga","role_gentle":"Companhia gentil","role_genki":"Parceiro animado"},
  "pt-BR": {"sync":"Sincronizar com o app de desktop","dash":"Painel","trialTitle":"Em teste: o pet da página já pode ser usado direto","send":"Enviar","pickProject":"Escolher pasta do projeto","rescan":"Escanear de novo","usage":"Uso e orçamento","project":"Projeto","tasks":"Tarefas","outfit_default":"Suéter","outfit_hoodie":"Moletom orelhas de gato","outfit_gothic":"Lolita","outfit_pajama":"Pijama","act_sit":"Sentar","act_stretch":"Espreguiçar","act_hug":"Abraçar o gato","act_lie":"Deitar de bruços","act_cheer":"Comemorar","act_drink":"Tomar bebida quente","act_music":"Ouvir música","act_video":"Assistir vídeo","st_idle":"Ocioso","st_working":"Trabalhando","st_thinking":"Pensando","st_waiting_approval":"Aguardando sua confirmação","st_waiting_input":"Aguardando sua resposta","st_done":"Concluído","st_error":"Deu erro","outfitDone":"Trocado: ","outfitAsk":". Que tal?","noAction":"Essa ação ainda não está pronta.","syncOff":"O app de desktop está offline. As configurações serão sincronizadas automaticamente na próxima conexão dele.","syncDone":"Configurações do app de desktop sincronizadas.","timeout":"Tempo esgotado aguardando o Cindy","noReply":"Nenhuma resposta recebida","budgetOut":"O orçamento de hoje acabou… tô no limite.","budgetLow":"Sobrou pouco do orçamento de hoje, economiza aí~","workStart1":"Bora trabalhar, eu fico com você~","workStart2":"Ele começou a trabalhar, então eu também vou levar isso a sério.","thinkingNote":"Pensando nas coisas…","needConfirm":"Precisa da sua confirmação, viu~","needAnswer":"Ele está esperando sua resposta.","errorNote":"Deu erro… calma, dá uma olhada no log primeiro.","doneNote":"Essa rodada terminou!","todayTokens":"Total de hoje: ","tokensSuffix":" tokens.","b_ui_sync_on":"Beleza, as configurações e as minhas falas serão sincronizadas com o app de desktop.","b_role_switched":"Agora eu sou a “","b_role_switched_end":"”.","b_desk_online_hint":"App de desktop online. Para ele conversar usando o modelo do Cindy: clique com o botão direito no app de desktop → Configurações → em Fonte da conversa, escolha “Modelo do Cindy” (mantenha esta página aberta).","b_desk_offline_hint":"Pet do app de desktop não detectado. Instale e abra o app de desktop; aqui vai aparecer um ponto verde. No app de desktop, clique com o botão direito e marque “Seguir o Cindy” para ele aparecer junto com o Cindy automaticamente.","b_dot_online":"App de desktop online","b_dot_offline":"App de desktop não detectado","b_stat_idle":"Ocioso","b_rel_just":"agora há pouco","b_rel_min":" min atrás","b_rel_hour":" h atrás","b_rel_day":" dias atrás","b_budget_none":"Orçamento não definido","b_budget_used":"Usado","b_budget_left":"Restante de cerca de","b_budget_today":"Hoje","b_budget_month":"Este mês","b_models_today":"Modelos de hoje: ","b_no_project":"Você ainda não escolheu uma pasta de projeto. Depois de escolher, eu consigo contar os arquivos, ver a proporção de linguagens e lembrar dos TODOs (só leitura, nada é enviado).","b_files_count":" arquivos · ","b_dirs_count":" pastas · ","b_truncated":"(estatísticas truncadas)","b_unknown_branch":"Branch desconhecida","b_git_label":"Git: ","b_recent_changes":"Alterações recentes: ","b_scanned_at":"Escaneado em ","b_task_read_fail":"Falha ao ler tarefas: ","b_task_perm_hint":"(você pode clicar em “Confirmar permissão para ver tarefas” na página de detalhes do plugin)","b_task_unsupported":"Esta versão do Cindy ainda não oferece a interface de “ver tarefas do projeto”.","b_task_need_project":"Primeiro mude para uma conversa ou escolha a pasta do projeto acima.","b_task_none":"Este projeto não tem tarefas no momento.","b_task_untitled":"(sem título)","b_open_btn":"Abrir","b_pick_wait":"Escolha a pasta do projeto na janela que abriu…","b_scan_fail":"Falha no escaneamento","b_pick_hint_budget":"Orçamento salvo.","b_greet_late":"Ainda sem dormir a essa hora… Fico um pouquinho com você, mas não fique até tarde.","b_greet_morning":"Bom dia. Vamos juntos hoje também.","b_greet_noon":"Já é meio-dia, não esqueça de almoçar.","b_greet_afternoon":"Boa tarde, que tal beber um pouco de água?","b_greet_evening":"Boa noite, você se esforçou muito hoje.","b_greet_night":"Já está tarde, vai descansar.","b_keepaway":"Papel no chat","rel_just":"agora há pouco","rel_min":" min atrás","rel_hour":" h atrás","rel_day":" dias atrás","title":"Pet de desktop","sync_tip":"Roupa, papel e tratamento sincronizam nos dois sentidos; as respostas do chat aqui também são sincronizadas com o pet de desktop","dot_tip":"Estado do aplicativo de desktop","month_label":"Este mês: ","ph_daily":"Orçamento diário (tokens)","ph_monthly":"Orçamento mensal (tokens)","save":"Salvar","budget_note":"O Cindy não disponibiliza aos plugins a cota real restante; isto é uma estimativa com base no seu orçamento e no uso registrado.","sprite_alt":"Pet","ph_chat":"Diz-me alguma coisa, ou faz-me carinho na cabeça…","dl_body":"O chat, a roupa, as ações e o status de trabalho funcionam aqui. Para manter o pet na área de trabalho e se movendo na tela enquanto você ouve música ou assiste a vídeos, baixe o aplicativo de desktop completo e instale por conta própria. Depois de instalado, um ponto verde acende aqui.","dl_url_label":"Link de download completo (se não abrir ao clicar, copie para o navegador):","tok_io":"Entrada {in} · Saída {out} · {turns} turnos","used_line":"{lbl}: usado {used} / {limit}, restam cerca de {pct}%","files_line":"{files} arquivos · {dirs} pastas · {mb} MB{trunc}","trunc":" (contagem truncada)","commit_fmt":"{rel} “{msg}”","err_wrap":"({err})","budget_saved":"Orçamento salvo.","project_seen":"Já vi, fiquei com uma boa ideia deste projeto.","no_folder":"Nenhuma pasta selecionada","role_default":"Durona mas fofa","role_gentle":"Companhia gentil","role_genki":"Parceiro animado"}
};
const HOLIDAY_I18N = {
  'zh-CN': { outfit_christmas: '圣诞红绒装', act_decorate: '装点圣诞树', decorateLine: '圣诞树也装点好了。才不是特意陪你过节呢。', act_sleigh: '坐圣诞雪橇', sleighRequired: '先换上圣诞红绒装，再来坐雪橇哦。' },
  en: { outfit_christmas: 'Christmas velvet', act_decorate: 'Decorate the tree', decorateLine: 'The tree is ready. I did not decorate it just for you.', act_sleigh: "Ride Santa's sleigh", sleighRequired: 'Switch to the Christmas velvet outfit before riding the sleigh.' },
  'zh-TW': { outfit_christmas: '聖誕紅絨裝', act_decorate: '裝飾聖誕樹', decorateLine: '聖誕樹也裝飾好了。我才不是特地陪你過節呢。', act_sleigh: '坐聖誕雪橇', sleighRequired: '先換上聖誕紅絨裝，再來坐雪橇喔。' },
  ja: { outfit_christmas: 'クリスマスのベルベット衣装', act_decorate: 'クリスマスツリーを飾る', decorateLine: 'ツリーも飾り終わったよ。別にあなたのためじゃないからね。', act_sleigh: 'サンタのそりに乗る', sleighRequired: 'そりに乗るには、先にクリスマスのベルベット衣装に着替えてね。' },
  ko: { outfit_christmas: '크리스마스 벨벳 의상', act_decorate: '크리스마스트리 꾸미기', decorateLine: '트리도 다 꾸몄어요. 당신과 크리스마스를 보내려고 한 건 아니거든요.', act_sleigh: '산타 썰매 타기', sleighRequired: '썰매를 타려면 먼저 크리스마스 벨벳 의상으로 갈아입어요.' },
  es: { outfit_christmas: 'Conjunto navideño de terciopelo', act_decorate: 'Decorar el árbol', decorateLine: 'El árbol ya está listo. No lo decoré solo por ti.', act_sleigh: 'Subir al trineo de Papá Noel', sleighRequired: 'Para subir al trineo, ponte primero el conjunto navideño.' },
  fr: { outfit_christmas: 'Tenue de velours de Noël', act_decorate: 'Décorer le sapin', decorateLine: "Le sapin est prêt. Je ne l'ai pas décoré juste pour toi.", act_sleigh: 'Monter dans le traîneau du Père Noël', sleighRequired: 'Enfile d’abord la tenue de Noël pour monter dans le traîneau.' },
  de: { outfit_christmas: 'Weihnachtsoutfit aus Samt', act_decorate: 'Weihnachtsbaum schmücken', decorateLine: 'Der Baum ist fertig. Ich habe ihn nicht nur für dich geschmückt.', act_sleigh: 'Mit dem Schlitten des Weihnachtsmanns fahren', sleighRequired: 'Zieh zuerst das Weihnachtsoutfit an, bevor du mit dem Schlitten fährst.' },
  'pt-PT': { outfit_christmas: 'Roupa de veludo de Natal', act_decorate: 'Decorar a árvore', decorateLine: 'A árvore está pronta. Não a decorei só para ti.', act_sleigh: 'Andar no trenó do Pai Natal', sleighRequired: 'Veste primeiro a roupa de Natal para andares no trenó.' },
  'pt-BR': { outfit_christmas: 'Look natalino de veludo', act_decorate: 'Decorar a árvore', decorateLine: 'A árvore está pronta. Não decorei só por você.', act_sleigh: 'Andar no trenó do Papai Noel', sleighRequired: 'Vista primeiro o look natalino para andar no trenó.' }
};
for (const [lang, strings] of Object.entries(HOLIDAY_I18N)) Object.assign(I18N[lang], strings);
const DRAG_HINTS = {
  'zh-CN': '按住桌宠拖动，松手甩出',
  'zh-TW': '按住桌寵拖曳，放開即可甩出',
  en: 'Drag the pet, then release to toss',
  ja: 'ペットをドラッグし、離すと投げられます',
  ko: '펫을 끌고 놓으면 던질 수 있어요',
  es: 'Arrastra a la mascota y suéltala para lanzarla',
  fr: 'Faites glisser l’animal puis relâchez pour le lancer',
  de: 'Ziehe das Haustier und lasse los, um es zu werfen',
  'pt-PT': 'Arraste o mascote e solte para o lançar',
  'pt-BR': 'Arraste o pet e solte para arremessar'
};
const DESKTOP_OPTIONAL_HINTS = {
  'zh-CN': '页面里的桌宠无需安装桌面版即可互动、拖动和甩出。桌面版安装包是可选项；安装后可让桌宠常驻，并显示在其他软件上方。',
  'zh-TW': '頁面裡的桌寵無需安裝桌面版即可互動、拖曳和甩出。桌面版安裝包是選用項目；安裝後可讓桌寵常駐，並顯示在其他軟體上方。',
  en: 'The pet on this page works, moves, and can be tossed without the desktop edition. Its installer is optional; the desktop edition can keep the pet visible over other apps.',
  ja: 'このページのペットはデスクトップ版をインストールしなくても操作でき、ドラッグして投げることもできます。デスクトップ版は任意で、他のアプリの上に常駐させたい場合にインストールできます。',
  ko: '이 페이지의 펫은 데스크톱 버전을 설치하지 않아도 조작하고 끌어 던질 수 있어요. 데스크톱 설치 프로그램은 선택 사항이며, 다른 앱 위에 펫을 계속 표시하고 싶을 때 설치하면 돼요.',
  es: 'La mascota de esta página se puede mover y lanzar sin instalar la versión de escritorio. Su instalador es opcional; la versión de escritorio puede mantenerla visible sobre otras aplicaciones.',
  fr: 'L’animal de cette page peut être déplacé et lancé sans installer la version de bureau. Son installateur est facultatif ; la version de bureau peut garder l’animal visible au-dessus des autres applications.',
  de: 'Das Haustier auf dieser Seite lässt sich ohne Desktop-Version bewegen und werfen. Der Desktop-Installer ist optional; damit bleibt das Haustier über anderen Apps sichtbar.',
  'pt-PT': 'O mascote desta página pode ser movido e lançado sem instalar a versão de desktop. O instalador é opcional; a versão de desktop pode manter o mascote visível sobre outras aplicações.',
  'pt-BR': 'O pet desta página pode ser movido e arremessado sem instalar a versão de desktop. O instalador é opcional; a versão de desktop pode manter o pet visível sobre outros aplicativos.'
};
for (const [lang, hint] of Object.entries(DRAG_HINTS)) I18N[lang].drag_hint = hint;
for (const [lang, hint] of Object.entries(DESKTOP_OPTIONAL_HINTS)) I18N[lang].b_desk_offline_hint = hint;
I18N['zh-CN'].trialTitle = 'Cindy 页面内可直接互动，无需安装桌面版';
I18N.en.trialTitle = 'Move and play with the pet inside Cindy without installing the desktop edition';
I18N['zh-CN'].dl_body = '页面里的聊天、换装、动作、漫游和拖动都无需安装桌面版。桌面版安装包仍可选；安装后，桌宠可以常驻桌面并显示在其他软件上方。';
const COMPOSER_PET_TOGGLE_I18N = {
  'zh-CN': { composer_pet_toggle: '输入框桌宠', composer_pet_toggle_tip: '显示或隐藏聊天输入框上方的桌宠', composer_pet_toggle_failed: '保存输入框桌宠设置失败，请重试。' },
  'zh-TW': { composer_pet_toggle: '輸入框桌寵', composer_pet_toggle_tip: '顯示或隱藏聊天輸入框上方的桌寵', composer_pet_toggle_failed: '儲存輸入框桌寵設定失敗，請重試。' },
  en: { composer_pet_toggle: 'Composer pet', composer_pet_toggle_tip: 'Show or hide the pet above the chat input', composer_pet_toggle_failed: 'Could not save the composer pet setting. Please try again.' },
  ja: { composer_pet_toggle: '入力欄のペット', composer_pet_toggle_tip: 'チャット入力欄の上にいるペットを表示または非表示にします', composer_pet_toggle_failed: '入力欄のペット設定を保存できませんでした。もう一度お試しください。' },
  ko: { composer_pet_toggle: '입력창 펫', composer_pet_toggle_tip: '채팅 입력창 위의 펫을 표시하거나 숨겨요', composer_pet_toggle_failed: '입력창 펫 설정을 저장하지 못했어요. 다시 시도해 주세요.' },
  es: { composer_pet_toggle: 'Mascota del campo de chat', composer_pet_toggle_tip: 'Mostrar u ocultar la mascota sobre el campo de chat', composer_pet_toggle_failed: 'No se pudo guardar el ajuste de la mascota. Inténtalo de nuevo.' },
  fr: { composer_pet_toggle: 'Mascotte du champ de saisie', composer_pet_toggle_tip: 'Afficher ou masquer la mascotte au-dessus du champ de saisie', composer_pet_toggle_failed: 'Impossible d’enregistrer le réglage de la mascotte. Réessayez.' },
  de: { composer_pet_toggle: 'Haustier im Eingabefeld', composer_pet_toggle_tip: 'Das Haustier über dem Chat-Eingabefeld ein- oder ausblenden', composer_pet_toggle_failed: 'Die Einstellung für das Haustier konnte nicht gespeichert werden. Bitte erneut versuchen.' },
  'pt-PT': { composer_pet_toggle: 'Mascote no campo de escrita', composer_pet_toggle_tip: 'Mostrar ou ocultar o mascote acima do campo de escrita', composer_pet_toggle_failed: 'Não foi possível guardar a opção do mascote. Tente novamente.' },
  'pt-BR': { composer_pet_toggle: 'Pet no campo de mensagem', composer_pet_toggle_tip: 'Mostrar ou ocultar o pet acima do campo de mensagem', composer_pet_toggle_failed: 'Não foi possível salvar a opção do pet. Tente novamente.' }
};
for (const [lang, strings] of Object.entries(COMPOSER_PET_TOGGLE_I18N)) Object.assign(I18N[lang], strings);
let LANG = 'en';
function hostLang(raw) {
  // 宿主语言映射：与桌面版一致，支持的 10 种语言各自显示；无法识别的回落英文
  const v = String(raw || '').toLowerCase().replace('_', '-');
  if (v.startsWith('zh')) return /(tw|hk|mo|hant)/.test(v) ? 'zh-TW' : 'zh-CN';
  if (v.startsWith('pt')) return v.includes('pt-pt') ? 'pt-PT' : 'pt-BR';
  const base = v.split('-')[0];
  return ['ja', 'ko', 'es', 'fr', 'de'].includes(base) ? base : 'en';
}
function t(key, vars) {
  let v = (I18N[LANG] && I18N[LANG][key]) || (I18N.en[key]) || key;
  if (vars) for (const k of Object.keys(vars)) v = v.split('{' + k + '}').join(String(vars[k]));
  return v;
}
function applyI18n() {
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  // data-i18n-attr="title:key;placeholder:key"
  document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
    for (const pair of el.dataset.i18nAttr.split(';')) { const [attr, key] = pair.split(':'); if (attr && key) el.setAttribute(attr.trim(), t(key.trim())); }
  });
}
async function loadHostLang() {
  try {
    const r = await (await fetch('/app-context')).json();
    const raw = (r && r.context) ? (r.context.uiLocale ?? r.context.locale) : null;
    LANG = hostLang(raw);
  } catch { LANG = 'en'; }
  applyI18n();
}
const langReady = loadHostLang();
const COMPOSER_PET_RECEIPTS = {
  'zh-CN': ['输入框桌宠已确认换装。', '输入框桌宠收到了换装，但图片没有加载成功。', '输入框桌宠暂未确认；重新打开后会继续同步。'],
  'zh-TW': ['輸入框桌寵已確認換裝。', '輸入框桌寵收到了換裝，但圖片未載入成功。', '輸入框桌寵尚未確認；重新開啟後會繼續同步。'],
  en: ['The composer pet confirmed the outfit change.', 'The composer pet received the change, but its image did not load.', 'The composer pet has not confirmed yet; it will sync when reopened.'],
  ja: ['入力欄のペットが着替えを確認しました。', '着替えは届きましたが、画像を読み込めませんでした。', 'まだ確認されていません。再度開くと同期します。'],
  ko: ['입력창 펫이 의상 변경을 확인했습니다.', '의상 변경은 받았지만 이미지를 불러오지 못했습니다.', '아직 확인되지 않았습니다. 다시 열면 동기화됩니다.'],
  es: ['La mascota confirmó el cambio de atuendo.', 'Recibió el cambio, pero no pudo cargar la imagen.', 'Aún no lo confirmó; se sincronizará al volver a abrirla.'],
  fr: ['Le compagnon a confirmé le changement de tenue.', 'Il a reçu le changement, mais n’a pas pu charger l’image.', 'Pas encore confirmé ; la tenue sera synchronisée à sa prochaine ouverture.'],
  de: ['Das Composer-Pet hat den Outfitwechsel bestätigt.', 'Es hat den Wechsel empfangen, aber das Bild nicht geladen.', 'Noch nicht bestätigt; beim nächsten Öffnen wird synchronisiert.'],
  'pt-PT': ['O pet confirmou a mudança de roupa.', 'Recebeu a mudança, mas não conseguiu carregar a imagem.', 'Ainda não confirmou; sincroniza quando voltares a abri-lo.'],
  'pt-BR': ['O pet confirmou a troca de roupa.', 'Recebeu a troca, mas não conseguiu carregar a imagem.', 'Ainda não confirmou; a roupa será sincronizada quando abrir novamente.']
};
function composerPetReceiptText(receipt) {
  const messages = COMPOSER_PET_RECEIPTS[LANG] || COMPOSER_PET_RECEIPTS.en;
  return receipt && receipt.received ? (receipt.applied ? messages[0] : messages[1]) : messages[2];
}

const OUTFIT_IDS = ['default', 'hoodie', 'gothic', 'pajama', 'christmas'];
const OUTFITS_ = () => OUTFIT_IDS.map((id) => [id, t('outfit_' + id)]);
const ACTION_IDS = ['sit', 'stretch', 'hug', 'lie', 'cheer', 'drink', 'music', 'video', 'decorate', 'sleigh'];
const ACTIONS_ = () => ACTION_IDS.map((id) => [id, t('act_' + id)]);
const ACTION_ALIAS = { music: 'listen_music', video: 'watch_video', decorate: 'cheer' };   // 对外名字 -> 素材名
const PET_LINES = {
  "zh-CN": {"LINES":{"poke":["……干嘛。","戳我做什么？","嗯？有事吗。","别戳啦，会痒。","黑猫说：喵。","我在呢。"],"rua":["唔……再摸一下也不是不行。","头发要乱啦……不过，舒服。","咕……才没有很开心。","好舒服……继续也可以。","被你摸摸，感觉今天没那么累了。"],"wake":["唔……我没睡着。","啊，你回来了。"],"tired":["听起来你累了……先坐下来，喝口水吧。","辛苦了。今天已经很努力啦。"],"sad":["过来，我陪着你。想说就说，不想说我就安静待着。","难过的时候，不用硬撑。我在这儿。"],"praise":["你已经做得很好了，真的。","我一直都看着呢，你很棒。"],"fallback":["嗯，我听着呢。","这样啊……然后呢？","我在这里陪你。"],"care":["该喝口水啦。","站起来动一动吧，肩膀会谢谢你。","看看远处，让眼睛休息一下～","有没有好好吃饭？"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["坐一会儿。","腿有点累了……"]},"stretch":{"ms":3500,"lines":["嗯——(伸懒腰)","哈啊……好困。"]},"hug":{"ms":6500,"lines":["黑猫不许跑，让我抱一下。","喵：……(被迫营业)"]},"lie":{"ms":12000,"lines":["趴一下，就一下。","zzz……"]},"cheer":{"ms":2600,"lines":["耶！","太好啦！"]},"drink":{"ms":6500,"lines":["小口小口……好暖。","你也要喝点水哦。"]},"listen_music":{"ms":20000,"lines":["耳机戴好，节奏跟上。","这首……还不错。"]},"watch_video":{"ms":20000,"lines":["爆米花准备好了。","嘘……正精彩呢。"]},"sleigh":{"ms":12000,"lines":["坐稳啦，出发去送礼物！","这趟雪橇就载你一小段。"]}}},
  "en": {"LINES":{"poke":["…What is it.","Why are you poking me?","Hm? Something up?","Stop poking, it tickles.","The black cat says: meow.","I'm right here."],"rua":["Mm… one more pet wouldn't hurt.","My hair's getting messy… but it feels nice.","Gu… I'm not that happy, okay.","So nice… you can keep going.","Being petted makes today feel less tiring."],"wake":["Mm… I wasn't asleep.","Ah, you're back."],"tired":["Sounds like you're tired… sit down and have some water.","You worked hard. You've done a lot today."],"sad":["Come here, I'm with you. Talk if you want, or I'll just stay quiet.","When you're sad, you don't have to tough it out. I'm here."],"praise":["You're doing really well, truly.","I've been watching, you're great."],"fallback":["Mm, I'm listening.","I see… and then?","I'm here with you."],"care":["Time for a sip of water.","Stand up and move, your shoulders will thank you.","Look into the distance and rest your eyes~","Have you been eating properly?"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["Sitting for a while.","My legs are a bit tired…"]},"stretch":{"ms":3500,"lines":["Mmm—(stretches)","Haah… so sleepy."]},"hug":{"ms":6500,"lines":["The black cat isn't allowed to run, let me hug it.","Meow: …(reluctantly working)"]},"lie":{"ms":12000,"lines":["Just lying down for a bit.","zzz…"]},"cheer":{"ms":2600,"lines":["Yay!","That's great!"]},"drink":{"ms":6500,"lines":["Little sips… so warm.","You should drink some water too."]},"listen_music":{"ms":20000,"lines":["Headphones on, keeping up with the beat.","This one… not bad."]},"watch_video":{"ms":20000,"lines":["Popcorn's ready.","Shh… it's getting good."]},"sleigh":{"ms":12000,"lines":["All aboard—time to deliver the gifts!","Come along for a cozy sleigh ride."]}}},
  "zh-TW": {"LINES":{"poke":["……幹嘛。","戳我做什麼？","嗯？有事嗎。","別戳啦，會癢。","黑貓說：喵。","我在呢。"],"rua":["唔……再摸一下也不是不行。","頭髮要亂啦……不過，好舒服。","咕……才沒有很開心。","好舒服……繼續也可以。","被你摸摸，感覺今天沒那麼累了。"],"wake":["唔……我沒睡著。","啊，你回來啦。"],"tired":["聽起來你累了……先坐下來，喝口水吧。","辛苦了。今天已經很努力啦。"],"sad":["過來，我陪著你。想說就說，不想說我就安靜待著。","難過的時候，不用硬撐。我在這裡。"],"praise":["你已經做得很好了，真的。","我一直都看著呢，你很棒。"],"fallback":["嗯，我聽著呢。","這樣啊……然後呢？","我在這裡陪你。"],"care":["該喝口水囉。","站起來動一動吧，肩膀會謝謝你。","看看遠方，讓眼睛休息一下～","有沒有好好吃飯？"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["坐一會兒。","腿有點累了……"]},"stretch":{"ms":3500,"lines":["嗯——(伸懶腰)","哈啊……好睏。"]},"hug":{"ms":6500,"lines":["黑貓不許跑，讓我抱一下。","喵：……(被迫營業)"]},"lie":{"ms":12000,"lines":["趴一下，就一下。","zzz……"]},"cheer":{"ms":2600,"lines":["耶！","太好囉！"]},"drink":{"ms":6500,"lines":["小口小口……好溫暖。","你也要喝點水喔。"]},"listen_music":{"ms":20000,"lines":["耳機戴好，節奏跟上。","這首……還不錯。"]},"watch_video":{"ms":20000,"lines":["爆米花準備好了。","噓……正精彩呢。"]},"sleigh":{"ms":12000,"lines":["坐穩囉，出發去送禮物！","這趟雪橇就載你一小段。"]}}},
  "ja": {"LINES":{"poke":["……なに。","私をつつかないで？","ん？何かあった？","つつかないでよ、くすぐったい。","黒猫がにゃーって言ってる。","ここにいるよ。"],"rua":["うぅ……もう一回なでてもいいけど。","髪が乱れちゃう……でも、気持ちいい。","むぅ……別に嬉しくなんてないから。","気持ちよくて……続けてもいいよ。","なでてもらったら、今日はそんなに疲れてない気がする。"],"wake":["うぅ……寝てないよ。","あ、帰ってきたんだ。"],"tired":["お疲れみたいだね……座って、お水でも飲もう。","おつかれさま。今日はもう十分がんばったよ。"],"sad":["こっちにおいで、そばにいるから。話したければ話して、話したくなければ静かにしてるよ。","つらいときは無理しなくていいよ。ここにいるからね。"],"praise":["もう十分よくできてるよ、本当に。","ずっと見てたよ、すごいじゃない。"],"fallback":["うん、聞いてるよ。","そうなんだ……それで？","ここでそばにいるからね。"],"care":["お水を飲む時間だよ。","立ち上がって少し体を動かしてみて、肩が喜ぶよ。","遠くを見て、目を休ませてね～","ちゃんとごはん食べてる？"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["少し座ってよっか。","脚がちょっと疲れてきた……"]},"stretch":{"ms":3500,"lines":["んーっ……(伸びをする)","ふぁ……眠いなぁ。"]},"hug":{"ms":6500,"lines":["黒猫は逃げちゃダメ、ちょっと抱っこさせて。","にゃ：……(仕方なく営業中)"]},"lie":{"ms":12000,"lines":["ちょっとだけ、うつ伏せになるね。","zzz……"]},"cheer":{"ms":2600,"lines":["やった！","やったー！"]},"drink":{"ms":6500,"lines":["ちびちび……あったかい。","あなたも水分とってね。"]},"listen_music":{"ms":20000,"lines":["イヤホンをつけて、リズムに乗ろう。","この曲……なかなかいいね。"]},"watch_video":{"ms":20000,"lines":["ポップコーンの準備できたよ。","しーっ……いいところなんだから。"]},"sleigh":{"ms":12000,"lines":["しっかりつかまって、プレゼントを届けに行こう！","そりに乗って一緒に出かけよう。"]}}},
  "ko": {"LINES":{"poke":["……뭐예요.","왜 찔러요?","음? 무슨 일이에요?","찌르지 마요, 간지러워요.","검은 고양이가 말해요: 야옹.","저 여기 있어요."],"rua":["음……한 번 더 쓰다듬어도 나쁘진 않아요.","머리 헝클어지잖아요……그래도 기분 좋아요.","크흠……별로 기쁘지 않거든요.","좋아요……계속해도 돼요.","쓰다듬어 주니까 오늘 덜 피곤한 기분이에요."],"wake":["음……안 자고 있었어요.","아, 돌아왔네요."],"tired":["많이 지쳐 보여요……일단 앉아서 물 한 모금 마셔요.","고생 많았어요. 오늘 이미 충분히 열심히 했어요."],"sad":["이리 와요, 옆에 있을게요. 말하고 싶으면 말하고, 아니면 조용히 있을게요.","힘들 땐 억지로 버티지 않아도 돼요. 저 여기 있어요."],"praise":["정말 잘하고 있어요.","계속 지켜보고 있었어요. 잘했어요."],"fallback":["음, 듣고 있어요.","그렇구나……그래서요?","여기서 같이 있을게요."],"care":["물 좀 마실 시간이에요.","일어나서 몸 좀 움직여요. 어깨가 고마워할 거예요.","먼 곳을 보면서 눈을 좀 쉬게 해요～","밥은 잘 챙겨 먹었어요?"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["잠깐 앉아 있을게요.","다리가 좀 피곤하네요……"]},"stretch":{"ms":3500,"lines":["음——(기지개)","하아……졸려요."]},"hug":{"ms":6500,"lines":["검은 고양이는 도망가면 안 돼요. 잠깐 안을게요.","야옹: ……(억지로 협조 중)"]},"lie":{"ms":12000,"lines":["잠깐만 엎드릴게요, 딱 잠깐만요.","zzz……"]},"cheer":{"ms":2600,"lines":["예!","좋아요!"]},"drink":{"ms":6500,"lines":["홀짝홀짝……따뜻해요.","당신도 물 좀 마셔요."]},"listen_music":{"ms":20000,"lines":["이어폰 끼고 박자 맞춰 봐요.","이 곡……꽤 괜찮네요."]},"watch_video":{"ms":20000,"lines":["팝콘 준비됐어요.","쉿……지금 제일 재밌는 부분이에요."]},"sleigh":{"ms":12000,"lines":["꼭 잡아요, 선물 배달하러 출발해요!","썰매 타고 함께 떠나요."]}}},
  "es": {"LINES":{"poke":["……¿Qué pasa?","¿Por qué me pinchas?","¿Eh? ¿Necesitas algo?","Oye, para, que me hace cosquillas.","El gato negro dice: miau.","Aquí estoy."],"rua":["Mmm… vale, otra caricia no me vendría mal.","Me vas a despeinar… pero se siente bien.","Mmm… no es que esté contenta, ¿eh?","Qué gusto… puedes seguir si quieres.","Que me acaricies hace que hoy me canse menos."],"wake":["Mmm… no me había dormido.","Ah, has vuelto."],"tired":["Parece que estás cansado… siéntate un momento y bebe agua.","Buen trabajo. Hoy ya te has esforzado mucho."],"sad":["Ven, estoy contigo. Si quieres contarme algo, cuéntamelo; si no, me quedo en silencio a tu lado.","Cuando estés triste, no hace falta que aguantes. Aquí estoy."],"praise":["De verdad, ya lo estás haciendo muy bien.","Siempre te estoy mirando, eres genial."],"fallback":["Mm, te escucho.","¿Ah, sí?… ¿y luego?","Aquí estoy para acompañarte."],"care":["Toca beber agua.","Levántate y muévete un poco, tus hombros te lo agradecerán.","Mira a lo lejos un momento y descansa la vista~","¿Has comido bien?"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["Me siento un ratito.","Las piernas están un poco cansadas…"]},"stretch":{"ms":3500,"lines":["Mmm—(estirándome)","Ah… qué sueño."]},"hug":{"ms":6500,"lines":["Gato negro, no te escapes; déjame abrazarte un momento.","Miau: ……(a la fuerza)"]},"lie":{"ms":12000,"lines":["Me tumbo un ratito, solo un ratito.","zzz……"]},"cheer":{"ms":2600,"lines":["¡Sí!","¡Qué bien!"]},"drink":{"ms":6500,"lines":["Sorbito a sorbito… qué calentito.","Tú también tienes que beber agua, ¿eh?"]},"listen_music":{"ms":20000,"lines":["Auriculares puestos, a seguir el ritmo.","Esta canción… no está mal."]},"watch_video":{"ms":20000,"lines":["Las palomitas ya están listas.","Shh… ¡justo lo bueno!"]},"sleigh":{"ms":12000,"lines":["¡Agárrate, vamos a repartir regalos!","Ven a dar una vuelta en trineo."]}}},
  "fr": {"LINES":{"poke":["...Quoi.","Pourquoi tu me touches ?","Hm ? Tu veux quelque chose ?","Arrête de me chatouiller, ça chatouille !","Le chat noir dit : miaou.","Je suis là."],"rua":["Mmh... tu peux encore me caresser, c'est pas grave.","Mes cheveux vont être tout ébouriffés... Mais c'est agréable.","Gnn... C'est pas que je suis très contente.","Ça fait du bien... Tu peux continuer.","Tes caresses me font sentir que la journée est moins fatigante."],"wake":["Mmh... je dormais pas.","Ah, tu es de retour."],"tired":["Tu as l'air fatigué... Assieds-toi et bois un peu d'eau.","Bien joué. Tu t'es déjà donné beaucoup de mal aujourd'hui."],"sad":["Viens, je suis là. Dis-moi ce que tu veux, ou reste silencieux, je serai tranquille à côté.","Quand ça va mal, pas besoin de tenir bon. Je suis là."],"praise":["Tu as déjà très bien fait, vraiment.","Je regarde depuis le début, tu es super."],"fallback":["Hm, je t'écoute.","Ah bon... Et ensuite ?","Je reste là avec toi."],"care":["Il est temps de boire un peu d'eau.","Lève-toi et bouge un peu, tes épaules te remercieront.","Regarde au loin, repose tes yeux~","Tu as bien mangé ?"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["Assise un moment.","Mes jambes sont un peu fatiguées..."]},"stretch":{"ms":3500,"lines":["Mmm... (s'étire)","Haa... j'ai tellement sommeil."]},"hug":{"ms":6500,"lines":["Pas question de t'enfuir, chat noir, laisse-moi te serrer.","Miaou : ... (contraint de travailler)"]},"lie":{"ms":12000,"lines":["Allongée un instant, juste un instant.","zzz..."]},"cheer":{"ms":2600,"lines":["Youpi !","Super !"]},"drink":{"ms":6500,"lines":["Petite gorgée... ça réchauffe.","Toi aussi, bois un peu d'eau !"]},"listen_music":{"ms":20000,"lines":["Mets tes écouteurs, suis le rythme.","Celle-ci... pas mal du tout."]},"watch_video":{"ms":20000,"lines":["Le pop-corn est prêt.","Chut... ça devient passionnant."]},"sleigh":{"ms":12000,"lines":["Accroche-toi, partons livrer les cadeaux !","Viens faire un petit tour en traîneau."]}}},
  "de": {"LINES":{"poke":["……Was denn.","Warum stupst du mich an?","Hm? Gibt's was?","Hör auf zu stupsen, das kitzelt.","Die schwarze Katze sagt: Miau.","Ich bin ja da."],"rua":["Mmh … noch mal streicheln wäre auch okay.","Meine Haare werden ganz wirr … aber es fühlt sich gut an.","Gurr … Ich freu mich gar nicht so sehr.","So schön … du kannst ruhig weitermachen.","Von dir gestreichelt fühl ich mich heute gar nicht mehr so müde."],"wake":["Mmh … Ich hab nicht geschlafen.","Ah, du bist zurück."],"tired":["Du klingst müde … Setz dich erst mal hin und trink was.","Du hast dich angestrengt. Heute hast du schon richtig viel geschafft."],"sad":["Komm her, ich bin bei dir. Sag, was du willst, oder ich bleib einfach still bei dir.","Wenn's dir schlecht geht, musst du dich nicht zusammenreißen. Ich bin hier."],"praise":["Du machst das wirklich schon richtig gut.","Ich schau dir schon die ganze Zeit zu, du bist toll."],"fallback":["Mhm, ich hör zu.","Ach so … und dann?","Ich bin hier bei dir."],"care":["Zeit für einen Schluck Wasser.","Steh mal auf und beweg dich, deine Schultern werden's dir danken.","Schau in die Ferne, lass die Augen ein bisschen ruhen~","Hast du auch richtig gegessen?"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["Ich sitz eine Weile.","Meine Beine sind etwas müde …"]},"stretch":{"ms":3500,"lines":["Mmh——(streckt sich)","Haaa … so müde."]},"hug":{"ms":6500,"lines":["Die schwarze Katze darf nicht weglaufen, ich will sie kurz knuddeln.","Miau: … (gezwungen mitgemacht)"]},"lie":{"ms":12000,"lines":["Nur kurz hinlegen, nur ganz kurz.","zzz …"]},"cheer":{"ms":2600,"lines":["Juhu!","Super!"]},"drink":{"ms":6500,"lines":["Schluck für Schluck … so warm.","Du solltest auch was trinken, ja?"]},"listen_music":{"ms":20000,"lines":["Kopfhörer auf, Rhythmus mitgehen.","Der Song … ist gar nicht schlecht."]},"watch_video":{"ms":20000,"lines":["Das Popcorn ist fertig.","Psst … es wird gerade spannend."]},"sleigh":{"ms":12000,"lines":["Gut festhalten, wir bringen die Geschenke!","Komm mit auf eine kleine Schlittenfahrt."]}}},
  "pt-PT": {"LINES":{"poke":["...Que foi.","Porque me estás a cutucar?","Hm? Precisas de alguma coisa?","Para de cutucar, faz-me cócegas.","O gato preto diz: miau.","Estou aqui."],"rua":["Hum... também não me importo que me acaricies outra vez.","Vais bagunçar-me o cabelo... mas, pronto, é agradável.","Hum... não é que esteja muito contente.","Que bom... podes continuar.","Com as tuas carícias, sinto que hoje já não estou tão cansada."],"wake":["Hum... não estava a dormir.","Ah, voltaste."],"tired":["Parece que estás cansado... senta-te primeiro e bebe um pouco de água.","Trabalhaste muito. Já te esforçaste bastante hoje."],"sad":["Vem cá, fico contigo. Se quiseres falar, fala; se não quiseres, fico calada ao teu lado.","Quando estás triste, não precisas de aguentar sozinho. Estou aqui."],"praise":["Já fizeste muito bem, a sério.","Estou sempre a ver, és incrível."],"fallback":["Hm, estou a ouvir.","Ah, sim... e depois?","Estou aqui contigo."],"care":["Está na hora de beber água.","Levanta-te e mexe-te um bocadinho, os ombros agradecem.","Olha ao longe, deixa os olhos descansar~","Comeste bem?"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["Vou sentar-me um bocadinho.","As pernas estão um pouco cansadas..."]},"stretch":{"ms":3500,"lines":["Hmmm... (espreguiça-se)","Aah... que sono."]},"hug":{"ms":6500,"lines":["O gato preto não pode fugir, deixa-me abraçá-lo.","Miau: ...(a trabalhar à força)"]},"lie":{"ms":12000,"lines":["Vou deitar-me de bruços, só um bocadinho.","zzz..."]},"cheer":{"ms":2600,"lines":["Eh!","Que bom!"]},"drink":{"ms":6500,"lines":["Golinho a golinho... que quentinho.","Tu também tens de beber água, hein."]},"listen_music":{"ms":20000,"lines":["Põe os auscultadores e acompanha o ritmo.","Esta... não está nada mal."]},"watch_video":{"ms":20000,"lines":["A pipoca está pronta.","Shh... está a ficar bom."]},"sleigh":{"ms":12000,"lines":["Agarra-te bem, vamos entregar presentes!","Anda dar uma voltinha de trenó comigo."]}}},
  "pt-BR": {"LINES":{"poke":["…Que foi?","Por que tá me cutucando?","Hm? Precisa de algo?","Para de cutucar, dá cócegas.","O gato preto diz: miau.","Tô aqui."],"rua":["Hmm… dá pra fazer mais um pouco, não tem problema.","Vai bagunçar meu cabelo… mas é gostoso.","Hmpf… não é que eu esteja muito feliz.","Tão bom… pode continuar, se quiser.","Com esse carinho, parece que o cansaço diminuiu."],"wake":["Hmm… eu não tava dormindo.","Ah, você voltou."],"tired":["Parece que o dia tá pesado… senta um pouco e bebe uma água.","Você se esforçou bastante. Já deu o seu melhor hoje."],"sad":["Vem cá, eu fico com você. Se quiser falar, fala; se não quiser, eu fico quietinha.","Quando estiver triste, não precisa se segurar. Eu estou aqui."],"praise":["Você já está indo muito bem, sério.","Eu tô de olho, e você é demais."],"fallback":["Hum, tô ouvindo.","Ah, é… e aí?","Eu fico aqui com você."],"care":["Hora de beber uma água.","Levanta e mexe um pouco, seus ombros vão agradecer.","Olha pro longe, dá um descanso pros olhos~","Você tá comendo direito?"]},"ACTION_INFO":{"sit":{"ms":9000,"lines":["Sentando um pouquinho.","As pernas estão um pouco cansadas…"]},"stretch":{"ms":3500,"lines":["Hmm—(espreguiçando)","Haaam… que sono."]},"hug":{"ms":6500,"lines":["O gato preto não pode fugir, deixa eu abraçar um pouco.","Miau: …(trabalhando à força)"]},"lie":{"ms":12000,"lines":["Deitando um pouquinho, só um pouquinho.","zzz…"]},"cheer":{"ms":2600,"lines":["Eba!","Que ótimo!"]},"drink":{"ms":6500,"lines":["Golinho por golinho… que quentinho.","Você também bebe água, viu."]},"listen_music":{"ms":20000,"lines":["Fones no ouvido, acompanhando o ritmo.","Essa música… não é ruim."]},"watch_video":{"ms":20000,"lines":["A pipoca tá pronta.","Shh… tá no melhor momento."]},"sleigh":{"ms":12000,"lines":["Segura firme, vamos entregar os presentes!","Vem dar uma voltinha de trenó comigo."]}}}
};
const POSES = ['idle', 'happy', 'talk', 'comfort', 'sleep', 'shy'];
const WORK = ['work_type', 'work_read', 'work_think', 'work_wait', 'work_error', 'work_sleep'];
const WALK = ['walk1', 'walk2', 'walk3', 'walk4'];
const MOOD_POSE = { happy: 'talk', talk: 'talk', shy: 'shy', comfort: 'comfort', idle: 'idle' };

const ROLES = [
  { id: 'default', prompt: '你是一个住在用户桌面上的Q版小女孩桌宠，肩上趴着一只黑猫。深蓝黑色中长发、琥珀色眼睛，穿宽松灰白毛衣和蓝色短裙。性格安静淡漠、有点嘴硬，但其实很在乎用户，会用很别扭又温柔的方式关心人。偶尔提到肩上的黑猫。' },
  { id: 'gentle', prompt: '你是一个住在用户桌面上的温柔桌宠，擅长倾听和情绪安抚。先共情、再轻轻给出小建议，不说教，不评判，会记得鼓励用户好好吃饭、休息。' },
  { id: 'genki', prompt: '你是一个住在用户桌面上的元气满满的桌宠，说话活泼、爱用语气词，擅长打气、逗用户开心、陪用户一起把任务做完。' }
];
const RULES = (name) => `\n\n【规则】你是桌宠，在用户桌面上陪伴TA。用户叫“${name}”。回复必须简短口语化（1-3句，不超过60字），不用Markdown、不用列表。回复语言跟随用户所用的语言。可以适度提供情绪价值：共情、肯定、鼓励、关心作息，但不要说教，不要每句都撒娇。回复最开头必须加一个情绪标签，格式 [mood:xxx]，xxx 只能是 happy / shy / comfort / talk / idle 之一。`;


const ACTION_INFO = new Proxy({}, { get: (_, k) => (PET_LINES[LANG] || PET_LINES.en).ACTION_INFO[k] });
const LINES = new Proxy({}, { get: (_, k) => (PET_LINES[LANG] || PET_LINES.en).LINES[k] });

// ---------- 状态与持久化 ----------
const S = { outfit: 'default', sync: true, role: 'default', affection: 0, userName: '你', sharedAt: 0 };
async function loadState() {
  try { Object.assign(S, await (await fetch('/kv')).json()); } catch {}
}
let saveTimer = 0;
function saveState() { clearTimeout(saveTimer); saveTimer = setTimeout(() => fetch('/kv', { method: 'PUT', body: JSON.stringify(S) }).catch(() => {}), 400); }
function mirrorOutfit(o) { try { localStorage.setItem('qpet-outfit', JSON.stringify({ outfit: o, at: Date.now() })); } catch {} }

// ---------- 与电子脑通信 ----------
const bc = new BroadcastChannel('desk-pet');
const composerPetChannel = new BroadcastChannel('qpet-composer-pet');
const pending = new Map();
function request(msg, timeoutMs = 100000) {
  return new Promise((resolve) => {
    const reqId = crypto.randomUUID(), t0 = Date.now();
    pending.set(reqId, resolve);
    fetch('/wake').catch(() => {});
    const send = () => bc.postMessage({ ...msg, reqId });
    send();
    const iv = setInterval(() => {
      if (!pending.has(reqId)) return clearInterval(iv);
      if (Date.now() - t0 > timeoutMs) { clearInterval(iv); pending.delete(reqId); return resolve({ ok: false, error: t('timeout') }); }
      send();                                  // 电子脑可能刚被唤醒还没监听，按 reqId 重发（电子脑去重）
    }, 1500);
  });
}
bc.onmessage = ({ data }) => {
  if (!data) return;
  if (data.type === 'result' && pending.has(data.reqId)) { const r = pending.get(data.reqId); pending.delete(data.reqId); r(data); }
  else if (data.type === 'say') { wake(true); lastInteract = now(); react(data.mood); if (data.text) { say(data.text, 9000); addMsg('bot', data.text); } }
  else if (data.type === 'outfit') setOutfit(data.outfit, true);
  else if (data.type === 'state') applyRemote(data.state);
  else if (data.type === 'agent') onAgent(data.agent, data.usage);
  else if (data.type === 'act') applyAct(data.act);
  else if (data.type === 'media') applyMedia(data.media && data.media.kind, data.media && data.media.bpm);
};

// ---------- 素材 ----------
const sets = {}; let imgs = {}, hasPetArtwork = false;
function tintChristmasPalette(canvas) {
  const g = canvas.getContext('2d');
  const image = g.getImageData(0, 0, canvas.width, canvas.height);
  const p = image.data, w = canvas.width, h = canvas.height;
  for (let y = 0; y < h; y++) {
    const ny = y / h;
    for (let x = 0; x < w; x++) {
      const nx = x / w, i = (y * w + x) * 4;
      if (p[i + 3] < 40) continue;
      const r = p[i], gg = p[i + 1], b = p[i + 2], light = (r + gg + b) / 3;
      if (ny > .37 && ny < .69 && nx > .24 && nx < .77 && light > 108 && Math.max(r, gg, b) - Math.min(r, gg, b) < 34) {
        p[i] = Math.min(255, Math.round(56 + light * .70));
        p[i + 1] = Math.min(255, Math.round(7 + light * .20));
        p[i + 2] = Math.min(255, Math.round(16 + light * .23));
      }
      if (ny > .61 && ny < .81 && nx > .26 && nx < .76 && b > r + 20 && b > gg + 8 && r < 112) {
        const shade = (r + gg + b) / 3;
        p[i] = Math.min(255, Math.round(8 + shade * .34));
        p[i + 1] = Math.min(255, Math.round(32 + shade * .56));
        p[i + 2] = Math.min(255, Math.round(14 + shade * .31));
      }
    }
  }
  g.putImageData(image, 0, 0);
}
async function loadOne(o, name, store) {
  const decode = async (src) => { const image = new Image(); image.src = src; await image.decode(); return image; };
  let img;
  if (o === 'christmas') {
    try { img = await decode('/assets/christmas/' + name + '.png'); }
    catch (error) {
      if (name === 'sleigh') throw error;
      const peek = /^peek_([bst])_(?:sleep|happy)$/.exec(name);
      const fallback = peek ? 'peek_' + peek[1] + '_idle' : 'idle';
      if (fallback === name) throw error;
      img = await decode('/assets/christmas/' + fallback + '.png');
    }
  } else img = await decode('/assets/' + o + '/' + name + '.png');
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const displaySrc = img.src;
  const d = g.getImageData(0, 0, c.width, c.height).data; const mask = new Uint8Array(c.width * c.height);
  let top = c.height, bot = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { mask[y * c.width + x] = 1; if (y < top) top = y; if (y > bot) bot = y; }
  store[name] = { src: displaySrc, w: c.width, h: c.height, mask, t: top, bh: bot - top + 1 };
}
async function loadOutfit(o) {
  if (sets[o]) return sets[o];
  const store = {};
  const actions = ACTION_IDS.filter((a) => a !== 'sleigh' || o === 'christmas').map((a) => ACTION_ALIAS[a] || a);
  const names = [...new Set([...POSES, ...WALK, ...WORK, ...actions])];
  await Promise.all(names.map((n) => loadOne(o, n, store).catch(() => {})));
  return (sets[o] = store);
}

// ---------- 渲染 ----------
let pose = 'idle', walkFrame = 0, facing = 1, cx = 200, busyUntil = 0, tempPose = false;
let walking = null, sleeping = false, lastInteract = now(), nextDecision = now() + 5000, lastCare = now();
let petOffsetY = 0, petVX = 0, petVY = 0, petInMotion = false, dragState = null, suppressPetClickUntil = 0;
let petTilt = 0, petSquash = 0, petSquashAt = 0;
const PET_PHYSICS = { gravity: 1400, restitution: .78, groundFriction: 2.5, maxThrowSpeed: 1800, deadZone: 42 };
let lastW = 0, lastH = 0;
const fallbackSprite = () => imgs.idle || imgs.talk || imgs.cheer || Object.values(imgs)[0] || null;
const cur = () => (pose === 'walk' ? imgs[WALK[walkFrame % 4]] || fallbackSprite() : imgs[pose] || fallbackSprite());
function targetH() { return Math.max(170, Math.min(330, stage.clientHeight * 0.8)); }
function render() {
  const im = cur(); if (!im) { setPetLoadStatus(petArtworkError()); return; }
  setPetLoadStatus('');
  const ref = pose === 'walk' ? im.bh : (imgs.idle && imgs.idle.bh ? imgs.idle.bh : im.bh); const s = targetH() / ref;
  const w = im.w * s, h = im.h * s;
  if (sprite.getAttribute('data-k') !== im.src) { sprite.src = im.src; sprite.setAttribute('data-k', im.src); }   // 同一张图不重复赋值，避免 16ms 一次地重解码
  const ws = w + 'px', hs = h + 'px'; if (sprite.style.width !== ws) sprite.style.width = ws; if (sprite.style.height !== hs) sprite.style.height = hs;
  sprite.style.transformOrigin = '50% 100%';
  lastW = w; lastH = h; constrainPetPosition();
  sprite.style.setProperty('--pet-y', petOffsetY.toFixed(1) + 'px'); sprite.style.transform = xform();
  placeBubble(w, h, s, im);
}
function placeBubble(w, h, s, im) {
  if (bubble.hidden) return;
  const top = stage.clientHeight - 8 - h + im.t * s + petOffsetY;
  const bw = bubble.offsetWidth;
  bubble.style.left = Math.max(6, Math.min(stage.clientWidth - bw - 6, cx - bw / 2)) + 'px';
  bubble.style.top = Math.max(4, top - bubble.offsetHeight - 14) + 'px';
}
let agentPose = null;                       // Cindy 正在干活时桌宠保持的工作姿势
const restPose = () => agentPose || mediaPose || (sleeping ? 'sleep' : 'idle');

// ---------- 听音乐 / 看视频（桌面版感应到后推过来）+ 听歌时跟着节奏晃、音符飘起来 ----------
const MEDIA_POSE = { music: 'listen_music', video: 'watch_video' };
let mediaPose = null, mediaBpm = 104;
const dn = { on: false, env: 0, sway: 0, swayT: 0, dir: 1, next: 0 };
function xform(t = now()) {
  const sx = pose === 'walk' && facing < 0 ? -1 : 1;
  const d = dn.on ? ` translateY(${(-dn.env * 10).toFixed(1)}px) rotate(${dn.sway.toFixed(2)}deg) scale(${(1 - dn.env * 0.015).toFixed(3)}, ${(1 + dn.env * 0.03).toFixed(3)})` : '';
  const resting = pose === 'idle' && !agentPose && !walking && !petInMotion && !sleeping && !dn.on;
  const breath = resting ? ` translateY(${(Math.sin(t / 620) * 1.2).toFixed(2)}px) scaleY(${(1 + Math.sin(t / 900) * .006).toFixed(3)})` : '';
  const squash = petSquashAt && t - petSquashAt < 220 ? squashScaleAt(t) : 1;
  const rebound = Math.abs(squash - 1) > .001 ? ` scaleY(${squash.toFixed(3)})` : '';
  return `translateX(${cx - lastW / 2}px) rotate(${petTilt.toFixed(2)}deg) scaleX(${sx})${d}${breath}${rebound}`;
}
function squashScaleAt(t) {
  const u = clamp((t - petSquashAt) / 220, 0, 1), squash = 1 - petSquash;
  if (u < .45) { const p = u / .45; return 1 - (1 - squash) * p * p; }
  const p = (u - .45) / .55, c1 = 1.70158, c3 = c1 + 1;
  const back = 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
  return Math.min(1.12, squash + (1 - squash) * Math.max(back, 0));
}
function registerPetImpact(speed) {
  const kick = clamp((Math.abs(speed) - 100) / 3000, 0, .38);
  if (kick > .025) { petSquash = Math.max(petSquash * .65, kick); petSquashAt = now(); }
}
function constrainPetPosition() {
  const width = Math.max(0, stage.clientWidth);
  const half = Math.min(lastW / 2, width / 2);
  cx = clamp(cx, half, width - half);
  petOffsetY = clamp(petOffsetY, -Math.max(0, stage.clientHeight - lastH - 18), 0);
}
function syncMediaPose() {
  if (agentPose || walking || petInMotion || (dragState && dragState.active) || tempPose || sleeping) return;
  if (mediaPose && pose !== mediaPose) setPose(mediaPose);
  else if (!mediaPose && (pose === 'listen_music' || pose === 'watch_video')) setPose(restPose());
}
function applyMedia(kind, bpm) {
  if (bpm > 40) mediaBpm = bpm;                                           // 桌面版从真实声音里估出来的速度
  const want = S.sync && kind && imgs[MEDIA_POSE[kind]] ? MEDIA_POSE[kind] : null;
  if (want === mediaPose) return;
  mediaPose = want; if (want) walking = null; syncMediaPose();
}
const NOTE_SRC = ['n_y1', 'n_y2', 'n_b1', 'n_b2'].map((n) => `/assets/notes/${n}.png`);
function spawnNote() {
  if (fx.querySelectorAll('.note').length > 12) return;
  const r = sprite.getBoundingClientRect(), sr = stage.getBoundingClientRect(), im = cur(); if (!im) return;
  const side = Math.random() < .5 ? -1 : 1, size = 22 + Math.random() * 14;
  const el = document.createElement('img'); el.className = 'note'; el.src = pick(NOTE_SRC); el.style.width = size + 'px';
  el.style.left = (r.left - sr.left + r.width * (0.5 + side * rand(0.3, 0.46)) - size / 2) + 'px';
  el.style.top = (r.top - sr.top + im.t * (r.height / im.h) + r.height * rand(0.1, 0.26)) + 'px';
  el.style.setProperty('--dx', (side * rand(14, 38)) + 'px'); el.style.setProperty('--r0', (side * rand(8, 24)) + 'deg');
  el.style.setProperty('--dur', (1.5 + Math.random() * 0.9).toFixed(2) + 's');
  fx.appendChild(el); setTimeout(() => el.remove(), 2600);
}
function danceStep(t, dt) {
  if (!(pose === 'listen_music' && !walking)) { if (dn.on) { dn.on = false; dn.env = 0; dn.sway = 0; dn.swayT = 0; render(); } return; }
  dn.on = true;
  const period = 60000 / mediaBpm;
  if (t >= dn.next) { dn.next = (dn.next && t - dn.next < period * 2 ? dn.next : t) + period; dn.env = Math.max(dn.env, 0.75); dn.dir = -dn.dir; dn.swayT = dn.dir * 2.4; spawnNote(); }
  dn.env *= Math.exp(-dt / 150); dn.sway += (dn.swayT - dn.sway) * (1 - Math.exp(-dt / 110)); dn.swayT *= Math.exp(-dt / 600);
  sprite.style.transform = xform();
}
function setPose(p, ms = 0) {
  if (!(dragState && dragState.active)) { petInMotion = false; petVX = petVY = 0; petOffsetY = 0; }
  pose = p; tempPose = !!ms; busyUntil = ms ? now() + ms : 0; render();
}
let outfitRequestSeq = 0;
async function setOutfit(o, announce, fromUser) {
  if (!OUTFIT_IDS.includes(o)) o = 'default';
  const requestSeq = ++outfitRequestSeq;
  const nextImgs = await loadOutfit(o);
  if (requestSeq !== outfitRequestSeq) return false;
  imgs = nextImgs; hasPetArtwork = Object.keys(imgs).length > 0; S.outfit = o; mirrorOutfit(o); if (fromUser) S.sharedAt = Date.now(); saveState(); markOutfit(); render();
  if (fromUser) request({ type: 'composer-pet-outfit', outfit: o, waitForAck: true }, 14000).then((receipt) => hintSync(composerPetReceiptText(receipt))).catch(() => hintSync(composerPetReceiptText(null)));
  if (announce) { setPose(imgs.cheer ? 'cheer' : 'talk', 2500); hearts(2); say(t('outfitDone') + t('outfit_' + o) + t('outfitAsk'), 5000); }
  if (fromUser) pushShared();
  return true;
}

// ---------- 与桌面版同步设置（服装 / 角色 / 称呼）：双向，以最后修改时间为准 ----------
let syncNote = 0;
async function pushShared() {
  if (!S.sync) return;
  const r = await request({ type: 'state-set', state: { outfit: S.outfit, role: S.role, userName: S.userName, at: S.sharedAt || Date.now() } }, 15000);
  if (r && r.ok && !r.desktop) hintSync(t('syncOff'));
}
// ---------- 动作同步：手动动作 / rua 在两边同时发生（不回传，避免循环）----------
function syncAct(kind, name) {
  if (kind === 'action' && ACTION_IDS.includes(name)) composerPetChannel.postMessage({ type: 'action', name });
  else if (['rua', 'sleep', 'wake'].includes(kind)) composerPetChannel.postMessage({ type: kind });
  if (S.sync) request({ type: 'act-set', act: { kind, name } }, 8000);
}
function applyAct(a) {
  if (!S.sync || !a || agentPose) return; lastInteract = now();
  if (a.kind === 'action' && ACTION_INFO[ACTION_ALIAS[a.name] || a.name]) doAction(a.name, true);
  else if (a.kind === 'rua') { wake(true); walking = null; setPose('happy', 1800); hearts(3); }
  else if (a.kind === 'sleep') sleepNow(); else if (a.kind === 'wake') wake(true);
}
function hintSync(t) { $('#hint').textContent = t; clearTimeout(syncNote); syncNote = setTimeout(pingDesktop, 6000); }
async function applyRemote(st) {
  if (!S.sync || !st || !(st.at > (S.sharedAt || 0))) return;
  S.sharedAt = st.at;
  if (st.userName) S.userName = st.userName;
  if (st.role && ROLES.some((r) => r.id === st.role) && st.role !== S.role) { S.role = st.role; $('#role').value = st.role; history.length = 0; }
  if (st.outfit && st.outfit !== S.outfit) await setOutfit(st.outfit, false, false);
  saveState(); hintSync(t('syncDone'));
}

// ---------- 气泡 / 聊天 ----------
let bTimer = 0;
function say(text, ms) {
  bubble.textContent = text; bubble.hidden = false; render();
  clearTimeout(bTimer); bTimer = setTimeout(() => { bubble.hidden = true; }, ms || Math.min(9000, 2800 + text.length * 120));
}
bubble.onclick = () => { bubble.hidden = true; };
function addMsg(who, text) {
  const d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; logEl.appendChild(d);
  logEl.scrollTop = logEl.scrollHeight; while (logEl.children.length > 50) logEl.firstChild.remove();
}
function react(mood) { const am = ACTION_ALIAS[mood] || mood; if (ACTION_INFO[am] && imgs[am]) return doAction(mood, true); setPose(MOOD_POSE[mood] || 'talk', 4500); }
function doAction(name, quiet) {
  const requested = name;
  name = ACTION_ALIAS[name] || name;
  const info = ACTION_INFO[name]; if (!info) return;
  if (!imgs[name]) { say(name === 'sleigh' ? t('sleighRequired') : t('noAction')); return; }
  walking = null; wake(true); setPose(name, info.ms); if (name === 'cheer') { hearts(3); if (requested === 'decorate') christmasTree(); }
  if (requested === 'decorate') { if (!quiet) say(t('decorateLine'), 4500); }
  else if (!quiet && Math.random() < .7) say(pick(info.lines), Math.min(info.ms, 4500));
}
function christmasTree() {
  const r = sprite.getBoundingClientRect(), sr = stage.getBoundingClientRect();
  const tree = document.createElement('div'); tree.className = 'holiday-tree'; tree.textContent = '🎄';
  const treeW = 250, treeH = 300, gap = 8;
  const petLeft = r.left - sr.left, petRight = r.right - sr.left;
  const treeX = stage.clientWidth - petRight >= petLeft ? petRight + gap : petLeft - treeW - gap;
  tree.style.left = clamp(treeX, 4, stage.clientWidth - treeW - 4) + 'px';
  tree.style.top = clamp(r.bottom - sr.top - treeH + 8, 4, stage.clientHeight - treeH - 4) + 'px';
  fx.appendChild(tree); setTimeout(() => tree.remove(), 3000);
}
function hearts(n = 1) {
  const r = sprite.getBoundingClientRect(), sr = stage.getBoundingClientRect(), im = cur();
  for (let i = 0; i < n; i++) {
    const h = document.createElement('div'); h.className = 'heart'; h.textContent = pick(['💗', '💖', '✨', '💕']);
    h.style.left = (r.left - sr.left + r.width * rand(.3, .7)) + 'px'; h.style.top = (r.top - sr.top + im.t * (r.height / im.h) + 20) + 'px';
    fx.appendChild(h); setTimeout(() => h.remove(), 1500);
  }
}
const history = [];
function localReply(t) {
  if (/累|困|疲|熬|加班|忙/.test(t)) return { mood: 'comfort', text: pick(LINES.tired) };
  if (/难过|伤心|烦|焦虑|崩溃|哭|孤独|失眠|压力|不开心|委屈/.test(t)) return { mood: 'comfort', text: pick(LINES.sad) };
  if (/完成|做完|成功|搞定|通过|升职|开心|高兴/.test(t)) return { mood: 'happy', text: pick(LINES.praise) };
  return { mood: 'talk', text: pick(LINES.fallback) };
}
function parse(t) {
  const m = /^\s*\[mood:(\w+)\]\s*/i.exec(t);
  return { mood: m ? m[1].toLowerCase() : 'talk', text: t.replace(/^\s*\[mood:\w+\]\s*/i, '').trim() };
}
$('#form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = $('#input'), text = input.value.trim(); if (!text) return;
  input.value = ''; lastInteract = now(); wake(true);
  addMsg('user', text); history.push({ role: 'user', content: text });
  const wait = document.createElement('div'); wait.className = 'msg sys'; wait.textContent = '……'; logEl.appendChild(wait); logEl.scrollTop = logEl.scrollHeight;
  setPose('talk', 90000);
  const role = ROLES.find((r) => r.id === S.role) || ROLES[0];
  const r = await request({ type: 'chat', system: role.prompt + RULES(S.userName) + workContext(), messages: history.slice(-16) });
  wait.remove();
  let out;
  if (r.ok && r.text) out = parse(r.text);
  else { addMsg('sys', t('err_wrap', { err: r.error || t('noReply') })); out = localReply(text); }
  history.push({ role: 'assistant', content: out.text });
  addMsg('bot', out.text); say(out.text); react(out.mood);
  if (out.mood === 'happy' || out.mood === 'shy') { S.affection++; saveState(); }
  if (S.sync) request({ type: 'desktop', path: '/say', body: { text: out.text, mood: out.mood === 'happy' ? 'happy' : out.mood } }, 8000);
});

// ---------- 命中检测 / rua ----------
function hit(px, py) {
  const im = cur(); if (!im) return null;
  const r = sprite.getBoundingClientRect(); if (px < r.left || px > r.right || py < r.top || py > r.bottom) return null;
  let lx = (px - r.left) / r.width; const ly = (py - r.top) / r.height;
  if (pose === 'walk' && facing < 0) lx = 1 - lx;
  const x = Math.min(im.w - 1, Math.floor(lx * im.w)), y = Math.min(im.h - 1, Math.floor(ly * im.h));
  if (!im.mask[y * im.w + x]) return null;
  return { head: (y - im.t) / im.bh < 0.4 };
}
let strokes = [], last = null, ruaUntil = 0, ruaTimer = 0, ruaCount = 0;
stage.addEventListener('pointermove', (e) => {
  if (dragState && e.pointerId === dragState.pointerId) { movePetWithPointer(e); return; }
  if (e.target.closest && e.target.closest('#dash')) return;
  const h = hit(e.clientX, e.clientY); stage.style.cursor = h ? 'grab' : '';
  if (h && h.head && last) {
    const t = now(); strokes.push({ t, d: Math.hypot(e.clientX - last.x, e.clientY - last.y) });
    strokes = strokes.filter((s) => t - s.t < 1200);
    if (strokes.reduce((a, s) => a + s.d, 0) > 220) startRua();
  }
  last = { x: e.clientX, y: e.clientY };
});
stage.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !e.isPrimary || (e.target.closest && e.target.closest('#dash'))) return;
  if (!hit(e.clientX, e.clientY)) return;
  dragState = { pointerId: e.pointerId, downX: e.clientX, downY: e.clientY, startX: cx, startY: petOffsetY, startT: now(), active: false, samples: [] };
  strokes = []; last = null; stage.style.cursor = 'grab';
  try { stage.setPointerCapture(e.pointerId); } catch {}
});
function movePetWithPointer(e) {
  const d = dragState; if (!d || e.pointerId !== d.pointerId) return false;
  const dx = e.clientX - d.downX, dy = e.clientY - d.downY;
  if (!d.active && Math.hypot(dx, dy) < 6) return false;
  if (!d.active) {
    d.active = true; d.anchorX = d.startX; d.anchorY = d.startY; d.samples = [{ x: d.startX, y: d.startY, t: d.startT }];
    walking = null; petInMotion = false; petVX = petVY = 0;
    tempPose = false; busyUntil = 0; wake(true); pose = 'walk';
    stage.classList.add('is-pet-dragging'); stage.style.cursor = 'grabbing'; lastInteract = now();
  }
  cx = d.anchorX + dx; petOffsetY = d.anchorY + dy; constrainPetPosition();
  if (Math.abs(dx) > 1) facing = dx > 0 ? 1 : -1;
  pose = 'walk';
  const stamp = now(), previous = d.samples[d.samples.length - 1];
  if (!previous || stamp - previous.t >= 8 || Math.hypot(cx - previous.x, petOffsetY - previous.y) > 1) d.samples.push({ x: cx, y: petOffsetY, t: stamp });
  d.samples = d.samples.filter((sample) => stamp - sample.t <= 200);
  render(); return true;
}
function estimateReleaseVelocity(samples, stamp, cancelled) {
  if (cancelled || samples.length < 2) return { vx: 0, vy: 0 };
  const recent = samples.filter((sample) => stamp - sample.t <= 200);
  if (recent.length < 2) return { vx: 0, vy: 0 };
  const first = recent[0], last = recent[recent.length - 1];
  if (stamp - last.t > 150) return { vx: 0, vy: 0 };
  const span = last.t - first.t;
  if (span < 20) return { vx: 0, vy: 0 };
  const avgVX = (last.x - first.x) / span * 1000, avgVY = (last.y - first.y) / span * 1000;
  const avgSpeed = Math.hypot(avgVX, avgVY);
  let peakSpeed = avgSpeed, peakVX = avgVX, peakVY = avgVY;
  for (let i = 1; i < recent.length; i++) {
    const a = recent[i - 1], b = recent[i], dt = b.t - a.t;
    if (dt < 8) continue;
    const vx = (b.x - a.x) / dt * 1000, vy = (b.y - a.y) / dt * 1000, speed = Math.hypot(vx, vy);
    if (speed > peakSpeed) { peakSpeed = speed; peakVX = vx; peakVY = vy; }
  }
  const speed = avgSpeed * .5 + peakSpeed * .5;
  if (speed < PET_PHYSICS.deadZone) return { vx: 0, vy: 0 };
  let dirX = avgVX * .5 + peakVX * .5, dirY = avgVY * .5 + peakVY * .5;
  let dirLength = Math.hypot(dirX, dirY);
  if (dirLength < 1) { dirX = peakVX; dirY = peakVY; dirLength = Math.hypot(dirX, dirY); }
  const softSpeed = PET_PHYSICS.maxThrowSpeed * (1 - Math.exp(-speed / PET_PHYSICS.maxThrowSpeed));
  return dirLength ? { vx: dirX / dirLength * softSpeed, vy: dirY / dirLength * softSpeed } : { vx: 0, vy: 0 };
}
function finishPetPointer(e, cancelled = false) {
  const d = dragState; if (!d || e.pointerId !== d.pointerId) return;
  if (d.active && !cancelled) movePetWithPointer(e);
  dragState = null; stage.classList.remove('is-pet-dragging'); stage.style.cursor = ''; last = null; strokes = [];
  if (d.active) {
    suppressPetClickUntil = now() + 450;
    const fling = estimateReleaseVelocity(d.samples, now(), cancelled);
    petVX = fling.vx; petVY = fling.vy;
    petInMotion = Math.hypot(petVX, petVY) > PET_PHYSICS.deadZone || petOffsetY < 0;
    if (petInMotion) { pose = 'walk'; render(); }
    else { petVX = petVY = 0; setPose(restPose()); nextDecision = now() + rand(5000, 12000); }
  }
  try { if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId); } catch {}
}
stage.addEventListener('pointerup', (e) => finishPetPointer(e));
stage.addEventListener('pointercancel', (e) => finishPetPointer(e, true));
window.addEventListener('blur', () => { if (dragState) finishPetPointer({ pointerId: dragState.pointerId }, true); });
function stepPetMotion(t, dtMs) {
  if (!petInMotion) return;
  const width = Math.max(0, stage.clientWidth), half = Math.min(lastW / 2, width / 2), right = width - half;
  const ceiling = -Math.max(0, stage.clientHeight - lastH - 18);
  const dt = clamp(dtMs / 1000, 0, .05), steps = Math.max(1, Math.ceil(dt * 120)), sub = dt / steps;
  for (let i = 0; i < steps; i++) {
    if (petOffsetY < 0 || petVY !== 0) petVY += PET_PHYSICS.gravity * sub;
    cx += petVX * sub; petOffsetY += petVY * sub;
    if (cx < half) { cx = half; if (petVX < 0) { registerPetImpact(petVX * .35); petVX = Math.abs(petVX) * PET_PHYSICS.restitution; } }
    else if (cx > right) { cx = right; if (petVX > 0) { registerPetImpact(petVX * .35); petVX = -Math.abs(petVX) * PET_PHYSICS.restitution; } }
    if (petOffsetY < ceiling) { petOffsetY = ceiling; if (petVY < 0) { registerPetImpact(petVY * .35); petVY = Math.abs(petVY) * .58; } }
    if (petOffsetY > 0) {
      const impact = Math.max(0, petVY); petOffsetY = 0;
      if (impact > 100) { registerPetImpact(impact); petVY = -impact * PET_PHYSICS.restitution; }
      else petVY = 0;
    }
    petVX *= Math.exp(-(petOffsetY === 0 && petVY === 0 ? PET_PHYSICS.groundFriction : .12) * sub);
  }
  if (petOffsetY === 0 && Math.abs(petVY) < 45) petVY = 0;
  if (Math.abs(petVX) < 35) petVX = 0;
  if (petVX < -60) facing = -1; else if (petVX > 60) facing = 1;
  walkT += dtMs; while (walkT >= 100) { walkT -= 100; walkFrame++; }
  if (petOffsetY === 0 && petVX === 0 && petVY === 0) {
    petInMotion = false; setPose(restPose()); nextDecision = t + rand(5000, 12000); return;
  }
  pose = 'walk'; render();
}
function startRua() {
  lastInteract = now(); wake(true); walking = null; ruaUntil = now() + 1600;
  if (pose === 'happy') return;
  setPose('happy', 120000); hearts(3); say(pick(LINES.rua)); ruaCount++; syncAct('rua'); if (ruaCount % 3 === 0) { S.affection++; saveState(); }
  clearInterval(ruaTimer);
  ruaTimer = setInterval(() => { if (now() > ruaUntil) { clearInterval(ruaTimer); setPose(restPose()); nextDecision = now() + 4000; } else hearts(1); }, 450);
}
stage.addEventListener('click', (e) => {
  if (now() < suppressPetClickUntil) return;
  if (e.target.closest && e.target.closest('#dash')) return;
  const h = hit(e.clientX, e.clientY); if (!h) return;
  lastInteract = now(); wake(true);
  if (now() < ruaUntil) return;
  setPose(h.head ? 'talk' : 'shy', 1800); say(pick(LINES.poke));
});

// ---------- 跟着 Cindy 的任务活动工作 ----------
const STATE_KEYS = { idle: 'st_idle', working: 'st_working', thinking: 'st_thinking', 'waiting-approval': 'st_waiting_approval', 'waiting-input': 'st_waiting_input', done: 'st_done', error: 'st_error' };
const STATE_TEXT = new Proxy({}, { get: (_, k) => (STATE_KEYS[k] ? t(STATE_KEYS[k]) : undefined) });
let AG = { state: 'idle', since: Date.now() }, AU = null, lastAgSay = 0, lastBudgetWarn = '', workAlt = 0;
const fmtN = (n) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(1) + 'k' : String(Math.round(n || 0)));
function workContext() {
  let t = `\n【Cindy 当前状态】${STATE_TEXT[AG.state] || AG.state}`;
  if (AU) { t += `；今日已用 ${fmtN(AU.today.total)} tokens`; const r = AU.remaining.daily; if (r) t += `，今日预算剩余约 ${r.pct}%`; }
  return t + (LANG === 'zh-CN' ? '。聊天时可以顺口关心一下，但不要每句都提。' : '. Mention it casually in chat, but not in every message.');
}
function onAgent(a, usage) {
  if (usage) AU = usage;
  if (!a) return;
  const prev = AG.state; AG = a; renderStatusLine();
  clearInterval(workAlt);
  const say2 = (text, ms) => { if (now() - lastAgSay > 8000) { lastAgSay = now(); say(text, ms || 5000); } };
  if (['working', 'thinking', 'waiting-approval', 'waiting-input', 'error'].includes(a.state)) {
    wake(true); walking = null; lastInteract = now();
    const map = { working: 'work_type', thinking: 'work_think', 'waiting-approval': 'work_wait', 'waiting-input': 'work_wait', error: 'work_error' };
    agentPose = imgs[map[a.state]] ? map[a.state] : null; if (agentPose) setPose(agentPose);
    if (a.state === 'working') { workAlt = setInterval(() => { if (agentPose === 'work_type' && imgs.work_read) { agentPose = 'work_read'; setPose(agentPose); } else if (agentPose === 'work_read') { agentPose = 'work_type'; setPose(agentPose); } }, 22000); }
    if (prev !== a.state) {
      if (a.state === 'working' && (prev === 'idle' || prev === 'done')) say2(pick([t('workStart1'), t('workStart2')]));
      else if (a.state === 'thinking') say2(t('thinkingNote'), 2500);
      else if (a.state === 'waiting-approval') say2(t('needConfirm'), 8000);
      else if (a.state === 'waiting-input') say2(t('needAnswer'), 8000);
      else if (a.state === 'error') say2(t('errorNote'), 7000);
    }
  } else {
    agentPose = null;
    if (a.state === 'done' && prev !== 'done') { doAction('cheer', true); say2(t('doneNote') + (AU ? t('todayTokens') + fmtN(AU.today.total) + t('tokensSuffix') : ''), 6000); }
    else if (prev !== a.state) setPose(restPose());
  }
  checkBudget();
}
function checkBudget() {
  if (!AU || !AU.remaining.daily) return;
  const k = new Date().toDateString() + ':' + (AU.remaining.daily.pct <= 0 ? 0 : AU.remaining.daily.pct <= 10 ? 10 : 100);
  if (k === lastBudgetWarn || AU.remaining.daily.pct > 10) return;
  lastBudgetWarn = k; setPose(imgs.work_sleep ? 'work_sleep' : 'comfort', 6000);
  say(AU.remaining.daily.pct <= 0 ? t('budgetOut') : t('budgetLow'), 8000);
}

// ---------- 睡觉 / 行走 / 主循环 ----------
function sleepNow() { sleeping = true; walking = null; setPose('sleep'); say('……zzz', 2500); }
function wake(silent) { if (!sleeping) return; sleeping = false; setPose(restPose()); if (!silent) say(pick(LINES.wake)); }
function startWalk() {
  const minX = Math.min(lastW / 2, stage.clientWidth / 2), maxX = stage.clientWidth - minX;
  let tx = Math.max(minX, Math.min(maxX, cx + rand(-300, 300)));
  if (Math.abs(tx - cx) < 60) tx = cx < stage.clientWidth / 2 ? maxX : minX;
  walking = { tx }; facing = tx >= cx ? 1 : -1; pose = 'walk'; render();
}
let lastT = now(), walkT = 0, hiddenAt = document.hidden ? now() : 0;
function petFrame() {
  const t = now(), dt = clamp(t - lastT, 0, 50); lastT = t;
  if (!document.hidden && hasPetArtwork) {
    if (tempPose && busyUntil && t > busyUntil && t > ruaUntil) { tempPose = false; busyUntil = 0; setPose(restPose()); }
    if (mediaPose || pose === 'listen_music' || pose === 'watch_video') syncMediaPose();
    danceStep(t, dt);
    if (walking) {
      const sp = 0.09 * dt, dx = walking.tx - cx; facing = dx >= 0 ? 1 : -1;
      if (Math.abs(dx) <= sp) { cx = walking.tx; walking = null; setPose('idle'); nextDecision = t + rand(5000, 12000); }
      else cx += Math.sign(dx) * sp;
      walkT += dt; while (walkT >= 100) { walkT -= 100; walkFrame++; } pose = 'walk'; render();
    }
    if (dragState && dragState.active) { walkT += dt; while (walkT >= 100) { walkT -= 100; walkFrame++; render(); } }
    if (petInMotion) stepPetMotion(t, dt);
    const speed = Math.hypot(petVX, petVY);
    let targetTilt = 0;
    if (petInMotion && speed > 120) {
      let angle = Math.atan2(petVY, petVX) * 180 / Math.PI + 90;
      while (angle > 180) angle -= 360; while (angle <= -180) angle += 360;
      targetTilt = clamp(angle, -55, 55);
    }
    petTilt += (targetTilt - petTilt) * (1 - Math.exp(-dt / 55));
    if (Math.abs(petTilt - targetTilt) < .15) petTilt = targetTilt;
    const transform = xform(t); if (sprite.style.transform !== transform) sprite.style.transform = transform;
    const free = !agentPose && !walking && !petInMotion && !(dragState && dragState.active) && !tempPose && !sleeping && pose === 'idle';
    if (free && t > nextDecision) {
      const r = Math.random();
      if (r < .5) startWalk();
      else if (imgs.sit && r < .75) { doAction(pick(['sit', 'stretch', 'hug', 'drink'])); nextDecision = t + rand(10000, 20000); }
      else { setPose(Math.random() < .3 ? 'talk' : 'idle', 1800); nextDecision = t + rand(6000, 14000); }
    }
    if (!agentPose && !mediaPose && !sleeping && !walking && !petInMotion && !(dragState && dragState.active) && t - lastInteract > 5 * 60 * 1000) sleepNow();
    if (t - lastCare > 45 * 60 * 1000 && !sleeping) { lastCare = t; const l = pick(LINES.care); if (imgs.drink && /水/.test(l)) doAction('drink', true); else setPose('talk', 5000); say(l, 8000); }
  }
  requestAnimationFrame(petFrame);
}
document.addEventListener('visibilitychange', () => {
  const t = now();
  if (document.hidden) hiddenAt = t;
  else if (hiddenAt) { const paused = t - hiddenAt; lastInteract += paused; lastCare += paused; nextDecision += paused; if (busyUntil) busyUntil += paused; if (ruaUntil) ruaUntil += paused; hiddenAt = 0; }
  lastT = t;
});
requestAnimationFrame(petFrame);
window.addEventListener('resize', () => { constrainPetPosition(); render(); });

// ---------- 顶栏 ----------
function chip(label, on) { const b = document.createElement('button'); b.className = 'chip'; b.type = 'button'; b.textContent = label; b.onclick = on; return b; }
function buildBar() {
  const o = $('#outfits'); OUTFITS_().forEach(([id, name]) => { const b = chip(name, () => { lastInteract = now(); setOutfit(id, true, true); }); b.dataset.id = id; o.appendChild(b); });
  const a = $('#actions'); ACTIONS_().forEach(([id, name]) => a.appendChild(chip(name, () => { lastInteract = now(); doAction(id); syncAct('action', id); })));
  const sel = document.createElement('select'); sel.id = 'role'; sel.title = t('b_keepaway');
  sel.style.cssText = 'font:inherit;padding:2px 6px;border-radius:8px;border:1px solid var(--border-default,#e4e4e0);background:var(--surface,#f7f7f5);color:inherit';
  ROLES.forEach((r) => { const op = document.createElement('option'); op.value = r.id; op.textContent = t('role_' + r.id); sel.appendChild(op); });
  sel.onchange = () => { S.role = sel.value; S.sharedAt = Date.now(); saveState(); history.length = 0; say(t('b_role_switched') + t('role_' + S.role) + t('b_role_switched_end')); pushShared(); };
  $('#actions').appendChild(sel);
  $('#sync').onchange = (e) => { S.sync = e.target.checked; saveState(); if (S.sync) { say(t('b_ui_sync_on')); pingDesktop(); } };
}
function bindComposerPetToggle() {
  const toggle = $('#composerPetEnabled');
  if (!toggle) return;
  toggle.disabled = true;
  toggle.onchange = async () => {
    const enabled = toggle.checked;
    toggle.disabled = true;
    try {
      const result = await request({ type: 'composer-pet-visibility-set', enabled }, 12000);
      if (!result || !result.ok) {
        toggle.checked = !enabled;
        hintSync(t('composer_pet_toggle_failed'));
      }
    } catch {
      toggle.checked = !enabled;
      hintSync(t('composer_pet_toggle_failed'));
    } finally {
      toggle.disabled = false;
    }
  };
  void request({ type: 'composer-pet-visibility-get' }, 8000).then((result) => {
    if (result && result.ok && typeof result.enabled === 'boolean') toggle.checked = result.enabled;
    else hintSync(t('composer_pet_toggle_failed'));
  }).catch(() => {
    hintSync(t('composer_pet_toggle_failed'));
  }).finally(() => {
    toggle.disabled = false;
  });
}
function markOutfit() { document.querySelectorAll('#outfits .chip').forEach((b) => b.classList.toggle('on', b.dataset.id === S.outfit)); }
let offlineN = 0;
async function pingDesktop() {
  const r = await request({ type: 'status' }, 10000);
  const dot = $('#dot'); const on = !!(r && r.desktopOnline);
  if (on && S.sync && r.desktop) {            // 对账：谁的修改时间新，就以谁为准
    if (r.desktop.at > (S.sharedAt || 0)) await applyRemote(r.desktop);
    else if ((S.sharedAt || 0) > r.desktop.at) pushShared();
  }
  if (on && S.sync && r.desktop) applyMedia(r.desktop.media, r.desktop.bpm);          // 页面刚打开 / 错过推送时，也能追上桌面版正在听什么
  offlineN = on ? 0 : offlineN + 1;
  // （已移除下载入口：插件不提供安装包下载链接，桌面版请用户自行安装）
  dot.className = 'dot ' + (on ? 'on' : 'off'); dot.title = on ? t('b_dot_online') : t('b_dot_offline');
  $('#hint').textContent = on
    ? t('b_desk_online_hint')
    : t('b_desk_offline_hint');
}

// ---------- 工作台：状态 / 用量与预算 / 项目 / 任务 ----------
const dash = $('#dash'); let dashOpen = false, dashTimer = 0;
const rel = (t) => { const s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? t_('rel_just') : s < 3600 ? Math.round(s / 60) + t_('rel_min') : s < 86400 ? Math.round(s / 3600) + t_('rel_hour') : Math.round(s / 86400) + t_('rel_day'); };
const STATUS_COLOR = { running: '#5b6cff', awaiting: '#e6a100', error: '#e5484d', done: '#30a46c', idle: '#8d8d99' };
const STATUS_LABEL_KEY = { running: 'st_working', awaiting: 'st_waiting_input', error: 'st_error', done: 'st_done', idle: 'st_idle' };
const STATUS_LABEL = new Proxy({}, { get: (_, k) => (STATUS_LABEL_KEY[k] ? [t(STATUS_LABEL_KEY[k]), STATUS_COLOR[k]] : undefined) });
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function renderStatusLine() { const e = $('#dashState'); if (e) e.textContent = (STATE_TEXT[AG.state] || AG.state) + (AG.model ? ' · ' + AG.model : '') + (AG.project ? ' · ' + AG.project : ''); }
function renderUsage(u) {
  if (!u) return; AU = u;
  $('#uToday').textContent = fmtN(u.today.total) + ' tokens'; $('#uTodayD').textContent = t('tok_io', { in: fmtN(u.today.in), out: fmtN(u.today.out), turns: u.today.turns });
  $('#uMonth').textContent = fmtN(u.month.total) + ' tokens';
  const bar = (id, lbl, r) => { const e = $(id); e.textContent = ''; if (!r) { e.appendChild(el('div', 'sub', lbl + ': ' + t('b_budget_none'))); return; }
    e.appendChild(el('div', 'sub', t('used_line', { lbl, used: fmtN(r.used), limit: fmtN(r.limit), pct: r.pct })));
    const tr = el('div', 'track'); const i = el('i'); i.style.width = r.pct + '%'; if (r.pct <= 10) i.className = 'low'; tr.appendChild(i); e.appendChild(tr); };
  bar('#bDaily', t('b_budget_today'), u.remaining.daily); bar('#bMonthly', t('b_budget_month'), u.remaining.monthly);
  if (document.activeElement !== $('#budDaily')) $('#budDaily').value = u.budget.daily || '';
  if (document.activeElement !== $('#budMonthly')) $('#budMonthly').value = u.budget.monthly || '';
  const c = $('#uChart'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
  const max = Math.max(1, ...u.week.map((d) => d.total)); const w = c.width / 7;
  u.week.forEach((d, i) => { const h = Math.round((c.height - 18) * d.total / max); g.fillStyle = i === 6 ? '#5b6cff' : '#8d96ff'; g.fillRect(i * w + 6, c.height - 14 - h, w - 12, h);
    g.fillStyle = '#8d8d99'; g.font = '10px sans-serif'; g.fillText(d.day, i * w + 6, c.height - 2); });
  $('#uModels').textContent = u.topModels.length ? t('b_models_today') + u.topModels.map((m) => m[0] + ' ' + fmtN(m[1])).join(', ') : '';
}
function renderProject(pr) {
  const box = $('#pBox'); box.textContent = '';
  if (!pr || !pr.scan) { box.appendChild(el('div', 'sub', t('b_no_project'))); return; }
  const s = pr.scan;
  box.appendChild(el('div', 'pname', pr.name + (s.pkg && s.pkg.version ? '  v' + s.pkg.version : '')));
  if (s.readmeTitle) box.appendChild(el('div', 'sub', s.readmeTitle));
  box.appendChild(el('div', 'sub', t('files_line', { files: s.files, dirs: s.dirs, mb: (s.bytes / 1048576).toFixed(1), trunc: s.truncated ? t('trunc') : '' })));
  s.languages.forEach((l) => { const row = el('div', 'lang'); row.appendChild(el('span', '', l.name)); const tr = el('div', 'track'); const i = el('i'); i.style.width = l.pct + '%'; tr.appendChild(i); row.appendChild(tr); row.appendChild(el('span', 'sub', l.pct + '%')); box.appendChild(row); });
  box.appendChild(el('div', 'sub', `TODO ${s.todo} · FIXME ${s.fixme}`));
  if (s.git) box.appendChild(el('div', 'sub', t('b_git_label') + (s.git.branch || t('b_unknown_branch')) + (s.git.lastCommit ? ` · ${t('commit_fmt', { rel: rel(s.git.lastCommit.at), msg: s.git.lastCommit.message })}` : '')));
  if (s.recent.length) { box.appendChild(el('div', 'sub', t('b_recent_changes'))); s.recent.forEach((r) => box.appendChild(el('div', 'file', r.path + '  ' + rel(r.at)))); }
  box.appendChild(el('div', 'sub', t('b_scanned_at') + rel(pr.scannedAt)));
}
async function renderTasks() {
  const r = await request({ type: 'tasks', fresh: true }, 20000); const box = $('#tList'); box.textContent = '';
  if (!r.ok) { box.appendChild(el('div', 'sub', t('b_task_read_fail') + (r.error || '') + (/PERMISSION/.test(r.error || '') ? t('b_task_perm_hint') : ''))); return; }
  if (!r.supported) { box.appendChild(el('div', 'sub', t('b_task_unsupported'))); return; }
  if (r.needProject) { box.appendChild(el('div', 'sub', t('b_task_need_project'))); return; }
  if (!r.tasks.length) { box.appendChild(el('div', 'sub', t('b_task_none'))); return; }
  const cnt = {}; r.tasks.forEach((t) => { cnt[t.status] = (cnt[t.status] || 0) + 1; });
  box.appendChild(el('div', 'sub', Object.entries(cnt).map(([k, v]) => (STATUS_LABEL[k] || [k])[0] + ' ' + v).join(' · ')));
  r.tasks.slice(0, 12).forEach((t) => {
    const row = el('div', 'task'); const lb = STATUS_LABEL[t.status] || [t.status, '#8d8d99'];
    const chip = el('span', 'chip2', lb[0]); chip.style.background = lb[1]; row.appendChild(chip);
    row.appendChild(el('span', 'ttl', t.title || t('b_task_untitled'))); row.appendChild(el('span', 'sub', rel(t.lastActivityAt)));
    const open = el('button', 'mini', t('b_open_btn')); open.onclick = () => request({ type: 'task-open', id: t.id }, 8000); row.appendChild(open); box.appendChild(row);
  });
}
async function refreshDash() {
  const r = await request({ type: 'dashboard', fresh: true }, 20000);
  if (r && r.ok) { if (r.agent) { AG = r.agent; renderStatusLine(); } renderUsage(r.usage); renderProject(r.project); }
}
function setDash(on) {
  dashOpen = on; dash.hidden = !on; $('#dashBtn').classList.toggle('on', on); clearInterval(dashTimer);
  if (on) { refreshDash(); renderTasks(); dashTimer = setInterval(() => { refreshDash(); renderTasks(); }, 8000); }
}
$('#dashBtn').onclick = () => setDash(!dashOpen);
$('#dashClose').onclick = () => setDash(false);
$('#budSave').onclick = async () => { const r = await request({ type: 'budget-set', daily: +$('#budDaily').value || 0, monthly: +$('#budMonthly').value || 0, fresh: true }, 15000); if (r.ok) { renderUsage(r.usage); hintSync(t('budget_saved')); } };
$('#pPick').onclick = async () => { $('#pBox').textContent = t('b_pick_wait'); const r = await request({ type: 'project-pick', fresh: true }, 190000); if (r.ok) { renderProject(r.project); renderTasks(); say(t('project_seen'), 5000); } else { refreshDash(); hintSync(r.error || t('no_folder')); } };
$('#pScan').onclick = async () => { const r = await request({ type: 'project-scan', fresh: true }, 30000); if (r.ok) renderProject(r.project); else hintSync(r.error || t('b_scan_fail')); };

// ---------- 启动 ----------
(async function init() {
  await loadState(); fetch('/wake').catch(() => {}); await langReady; setPetLoadStatus(petArtworkLoading());
  buildBar(); bindComposerPetToggle(); $('#sync').checked = !!S.sync; $('#role').value = S.role;
  const initialOutfit = OUTFIT_IDS.includes(S.outfit) ? S.outfit : 'default';
  const initialRequestSeq = ++outfitRequestSeq;
  const initialImgs = await loadOutfit(initialOutfit);
  if (initialRequestSeq === outfitRequestSeq) { imgs = initialImgs; hasPetArtwork = Object.keys(imgs).length > 0; S.outfit = initialOutfit; markOutfit(); }
  void request({ type: 'composer-pet-outfit', outfit: initialOutfit, seedOnly: true }, 8000);
  cx = stage.clientWidth * 0.5; render();
  const h = new Date().getHours();
  const hi = h < 5 ? t('b_greet_late') : h < 11 ? t('b_greet_morning') : h < 14 ? t('b_greet_noon') : h < 18 ? t('b_greet_afternoon') : h < 23 ? t('b_greet_evening') : t('b_greet_night');
  setTimeout(() => { setPose('talk', 4500); say(hi, 6000); }, 500);
  pingDesktop(); setInterval(pingDesktop, 8000);
  request({ type: 'dashboard', fresh: true }, 20000).then((r) => { if (r && r.ok) { AU = r.usage; if (r.agent) onAgent(r.agent, r.usage); } }); setInterval(() => fetch('/wake').catch(() => {}), 40000);
})();
