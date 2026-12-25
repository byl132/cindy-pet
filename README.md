# 桌宠联动

住在 Cindy 里的 Q 版桌宠，另有可选的桌面版。页内桌宠无需安装桌面版即可使用，也可以按住拖动、松手甩出。

## 安装与开始使用
在 Cindy 的插件页面安装并启用本包，再从左侧打开“桌宠”页面即可直接体验；页内桌宠不需要另装桌面应用。聊天输入框上方的透明桌宠需要 Cindy 客户端 0.1.204 或更新版本，并按 Cindy 提示批准桌宠权限。

## 下载与安装独立桌面版（可选）
本插件不会自动下载、安装或启动独立桌面版。若想让宠物常驻系统桌面并显示在其他应用上方，请从[项目 GitHub Releases 页面](https://github.com/byl132/cindy-pet/releases)下载该页面实际列出的正式发布版本：

- Windows x64：Cindy-Pet-Setup-win-x64.exe
- macOS Universal：Cindy-Pet-mac-universal.dmg（推荐）或 Cindy-Pet-mac-universal.zip
- Linux x64：Cindy-Pet-linux-x86_64.AppImage，或 Debian/Ubuntu 使用 Cindy-Pet-linux-amd64.deb

按系统安装并启动：Windows 运行 EXE 并按安装向导操作；macOS 打开 DMG，将应用拖到“应用程序”文件夹（使用 ZIP 时先解压，再将应用移入“应用程序”）；Linux AppImage 需先赋予执行权限再运行，Debian/Ubuntu 可通过软件安装器打开 DEB，或在终端运行 sudo apt install ./Cindy-Pet-linux-amd64.deb。安装并启动后，回到 Cindy 的“桌宠”页面打开“与桌面版同步”；如需随 Cindy 启停，在桌面宠物菜单中启用“跟随 Cindy”。如果 Releases 页面没有列出你要的版本，表示它尚未公开发布；本插件不会改从 Actions 临时产物下载。

## 在 Cindy 里
打开左侧“桌宠”页面即可互动，无需安装桌面版：它会自动漫游，可以 rua（在头上来回摸）、点击回应，也能在舞台内拖动；松手后会带着惯性滑行，并在边缘和地面回弹。它还可以用你的 Cindy 模型聊天，给情绪价值和温柔提醒；支持 5 套服装，每套有 9 个动作，圣诞红绒装还可以坐圣诞雪橇。

### 聊天输入框上的透明桌宠
需要 Cindy 桌面版 0.1.204 或更高版本，并启用插件、批准桌宠权限。启用后，透明桌宠会自动挂载在本机已有对话或群聊的主输入框上沿。空白页、群聊线程、远程任务和共享访客不会挂载。每个输入区只显示一个宠物；如果有多个已批准的宠物声明符合条件，Cindy 会选择第一个有效实例。本机任务显示确认、提问或计划卡时，宠物会跟随在卡片上沿。停用插件、撤销批准或切换任务/区域后，宿主会释放该页面。

原有完整“桌宠”页面和功能均保留。输入框宠物会跟随服装、动作和 Cindy 工作状态变化，也会回应点按、输入等交互。
桌宠页面顶部的“输入框桌宠”开关会记住你的选择。关闭后，聊天输入框上的角色会隐藏，并释放对应的点击区域。

## Agent 工具
- `pet_say`：任务完成播报、鼓励、提醒休息
- `pet_action`：坐下 / 伸懒腰 / 抱黑猫 / 趴着睡 / 欢呼 / 喝热饮 / 听音乐 / 看视频 / 装点圣诞树 / 坐圣诞雪橇（需先换圣诞红绒装）
- `pet_outfit`：换装
- `pet_dock`：让桌面版桌宠趴到屏幕上/下/左/右边缘
- `pet_show`：显示或隐藏桌面版
- `pet_work_status`：Cindy 的工作状态、用量与剩余预算、项目概览、任务状态
- `pet_set_budget`：设置每日/每月 token 预算，并验算剩余估算
- `pet_project_scan`：重新扫描你选择的项目文件夹
- `pet_status`：检查桌面版与聊天中继是否在线

## 桌面版（可选，单独安装包）
透明置顶的桌面桌宠：心情/精力系统、面板（状态、心情打卡、专注计时、提醒）、趴在屏幕边上、被拎起移动、托盘图标，并提供 Windows x64、macOS Universal 和 Linux x64 安装包。
- 右键 → “跟随 Cindy”：Cindy 运行时桌宠自动出现，Cindy 退出后自动隐藏（再勾选“开机自动启动”即可全自动）。
- 桌面版设置 → 对话来源 → Cindy 模型：桌面桌宠通过你的 Cindy 模型聊天（需保持 Cindy 里的桌宠页面打开）。
- 本插件会把播报、动作、换装转发给它。

## 与其他 AI 工具一起用
桌面版自带 MCP 服务（`deskpet-mcp.cjs`）、命令行（`deskpet-cli.cjs`）以及 Claude Code / Codex / Cursor 的现成配置（`integrations` 文件夹），其他 AI 也能让桌宠播报任务结果、做动作、换装、趴边。

## 跟着 Cindy 的任务活动工作
桌宠的工作状态动画依据活动状态和 token 数量变化；动画本身不读取任务对话或命令。若批准伙伴交互权限，待处理的提问、审批和计划卡片会按下方隐私说明在本机镜像到桌面宠物。“工作台”面板显示今日/本月用量与按你自设预算估算的剩余（Cindy 不向插件开放真实剩余额度）、你亲手选择的项目文件夹概览和项目任务状态。

## 动作同步
开启“与桌面版同步”后，手动触发的动作（坐下、伸懒腰、抱猫、欢呼、坐雪橇等）、rua、睡觉/叫醒会在 Cindy 页面和桌面版（Windows / macOS / Linux）之间同时发生；远端触发的动作不会回传，不会循环。

## 隐私

**输入框宠物**
- 这是一个可互动的显示视图，不会打开聊天或调用模型。它使用挂载与布局信息、输入/工作状态以及服装和动作信号；不会读取输入框文字，也不会接收对话正文或会话 ID。聊天功能仍在下面说明的完整桌宠页面中。

**什么时候会把桌宠聊天交给模型**
- 只有你在完整桌宠页面主动发送消息，或在桌面版中选择 Cindy 模型作为聊天来源并主动发送消息时，插件才会调用 Cindy 模型。单纯打开插件、显示输入框宠物、换装、做动作或同步状态不会触发模型请求。

**发送给模型的内容（仅限上述主动聊天）**
- 桌宠的角色设定、固定回复规则和你设置的桌宠称呼。
- 桌宠自己聊天记录中最近 16 条用户与桌宠消息，不包含当前 Cindy 任务的对话正文。
- Cindy 当前工作状态、今日已用 token 数；仅在你设置每日预算时，还会包含估算的今日预算剩余百分比。

**谁会收到**
- 这些文字交给 Cindy，由 Cindy 转发给你在设置中配置的快速通道模型。
- 如果所选模型是在线服务，该模型服务商会收到这些文字。插件无法看到也无法选择服务商，服务商取决于你在 Cindy 里配置的模型。
- 如果你使用的是本地模型，文字只留在你的电脑上。

**伙伴任务中的提问、审批和计划卡片**
- 在 Cindy 提供并获准使用伙伴交互权限后，插件会读取待处理卡片的标题、提问与选项、权限请求的工具名和预览、计划内容，用于在同一台电脑的桌面宠物上显示并让你选择回应。
- 这类卡片内容通过本机 127.0.0.1 接口传给桌面版，不会放进桌宠聊天提示词，也不会由这条同步路径发送给模型或插件作者的服务器。你在桌宠上选择的答复仍通过 Cindy 的伙伴交互接口返回给发起该请求的伙伴。

**只留在本机、不发送给任何模型的内容**
- 项目扫描只在你选定文件夹后进行首次扫描，或你点击重新扫描时运行：会列举文件名、大小和修改时间，统计语言和文件数，并记录最近修改的 5 个文件路径；扫描最多读取 1,500 个、单个不超过 200 KB 的受支持文本文件来计数 TODO/FIXME，只取 README 前 400 个字符提取标题，并从 package.json 读取名称、版本和脚本名，也会读取 Git 分支与最近提交标题。原始文本只在本机内存中用于统计，不保存，也不交给模型或远程服务器；扫描摘要仅显示在本机，并可经 `127.0.0.1` 同步到本机桌面版。
- 用量账本和预算保存在插件的本地数据目录中。
- 不采集歌名、视频标题或歌手。项目扫描读取受支持文本的范围见上文；原始文件文本不会保存，也不会发送给模型或服务器。

**本机通信**
- 插件只访问你电脑上的 `127.0.0.1`（桌面版 47831、中继 47832），没有插件作者自己的服务器。


# Desk Pet Link

A chibi pet that works inside Cindy without a separate install, with dragging and toss physics in the page plus an optional desktop edition.

## Install and get started
Install and enable this package from Cindy's Plugins page, then open the "Desk Pet" page in the sidebar. The in-Cindy pet works without the separate desktop app. The transparent pet above the chat composer requires Cindy 0.1.204 or later and the pet permission requested by Cindy.

## Download and install the optional desktop edition
This plugin does not automatically download, install, or launch the separate desktop edition. To keep the pet on your system desktop and above other apps, download a published release from the [project's GitHub Releases page](https://github.com/byl132/cindy-pet/releases):

- Windows x64: Cindy-Pet-Setup-win-x64.exe
- macOS Universal: Cindy-Pet-mac-universal.dmg (recommended) or Cindy-Pet-mac-universal.zip
- Linux x64: Cindy-Pet-linux-x86_64.AppImage, or Cindy-Pet-linux-amd64.deb for Debian/Ubuntu

Install and launch it for your platform: run the Windows EXE and follow the installer; on macOS, open the DMG and drag the app to Applications (or unzip the ZIP and move the app there); on Linux, make the AppImage executable before running it, or install the DEB with the software installer or sudo apt install ./Cindy-Pet-linux-amd64.deb. Then return to Cindy, open the Desk Pet page, and enable "Sync with desktop pet". To show or hide the desktop pet with Cindy, enable "Follow Cindy" in the desktop pet menu. If the version you want is not listed on Releases, it has not been published yet; this plugin does not fetch temporary Actions artifacts.

## In Cindy
Open the "桌宠 / Desk Pet" page to use the pet without installing the desktop edition. It roams, responds to clicks and petting, and can be dragged around the stage; release it to slide with inertia and bounce off the stage edges and floor. It also chats using your Cindy model, offers emotional support and gentle reminders, switches between 5 outfits, and supports 9 actions plus a Christmas sleigh ride with the Christmas velvet outfit.

### Transparent pet above the chat composer
Requires Cindy Desktop 0.1.204 or later, with the plugin enabled and its pet permission approved. Cindy automatically mounts this transparent pet above the main composer in existing local conversations and group chats. It is not mounted on blank pages, group threads, remote tasks, or shared guest views. Each composer hosts one pet; when several approved pet declarations match, Cindy selects the first valid instance. During local approval, question, and plan cards, the pet stays above the card. Disabling the plugin, revoking approval, or switching away from the task or area releases it.

The full "Desk Pet" page remains available with all its existing features. The input-box pet follows the outfit and action state and reacts to taps, typing, and Cindy activity.
The "Composer pet" switch at the top of the Desk Pet page remembers your choice. Turning it off hides the character above the chat composer and releases its click area.

## Agent tools
- `pet_say` – announce task results, encourage, remind to rest
- `pet_action` – sit / stretch / hug the cat / lie down / cheer / drink / listen to music / watch a video / decorate the Christmas tree / ride the Santa sleigh (wear the Christmas velvet outfit first)
- `pet_outfit` – switch outfit
- `pet_dock` – make the desktop pet peek over the top / bottom / left / right screen edge
- `pet_show` – show or hide the desktop edition
- `pet_work_status` – Cindy's work state, token usage vs budget, project overview, task statuses
- `pet_set_budget` – set the daily/monthly token budget and cross-check the remaining estimate
- `pet_project_scan` – re-scan the project folder you picked
- `pet_status` – check whether the desktop edition and the chat relay are online

## Desktop edition (optional, separate installer)
A transparent always-on-top pet with a mood/energy system, panels (status, mood diary, focus timer, reminders), edge-peeking, being picked up and carried, a tray icon, and optional installers for Windows x64, macOS Universal, and Linux x64.
- Right-click → "跟随 Cindy": the pet appears when Cindy is running and hides when it quits (add "开机自动启动" for a fully automatic experience).
- Desktop settings → chat source → Cindy: the desktop pet chats through your Cindy model (keep the pet page open in Cindy).
- This plugin forwards announcements, actions and outfit changes to it.

## Works with other AI tools
The desktop edition also ships an MCP server (`deskpet-mcp.cjs`), a CLI (`deskpet-cli.cjs`) and ready-made Claude Code / Codex / Cursor configs in its `integrations` folder, so other AI agents can make the pet announce task results, act, change outfits or peek over screen edges.

## Works with Cindy's activity
The pet's work-state animation follows activity states and token counts; the animation itself does not read task conversations or commands. If you approve companion-interaction permission, pending question, approval, and plan cards are mirrored locally to the desktop pet as described below. A work-bench panel shows today's/monthly usage against a budget you set (Cindy does not expose real remaining quota to plugins), an overview of a project folder you choose, and project task statuses.

## Action sync
Manual actions (sit, stretch, hug the cat, cheer, sleigh ride...), petting and sleep/wake are mirrored between the pet page in Cindy and the desktop edition (Windows, macOS, and Linux) when sync is on. Remote-triggered actions are never echoed back.

## Privacy

**Input-box pet**
- This view is visual and interactive; it does not open a chat or make model requests. It uses mount and layout information, typing/activity states, and outfit/action cues. It does not read composer text or receive message bodies or session IDs. Chat behavior remains in the full pet page described below.

**When pet chat data is sent to a model**
- Only when you send a message in the full Cindy pet page, or send a message from the desktop edition after choosing Cindy as its chat source. Opening the plugin, showing the composer pet, changing outfits, triggering actions, or syncing status does not trigger a model request.

**What is sent to the model (only for those user-started chats)**
- The pet's role prompt, fixed behavior rules, and the pet name you configured.
- The last 16 user and pet messages from the pet's own chat history, not the current Cindy task conversation.
- Cindy's current work state and today's token usage; the estimated daily budget percentage is included only if you set a daily budget.

**Who receives it**
- The text goes to Cindy, which forwards it to the quick-channel model configured in Cindy's settings.
- If that model is an online service, its provider receives the text. The plugin cannot see or choose the provider; the provider is whichever model you configured in Cindy.
- If you use a local model, the text stays on your computer.

**Pending companion questions, approvals, and plans**
- After Cindy grants the companion-interaction permission, the plugin reads pending card titles, questions and choices, permission tool names and previews, and plan text so they can be shown on the desktop pet and you can choose a response.
- This card content is sent over the local 127.0.0.1 interface to the desktop app. The mirroring path does not add it to the pet-chat model prompt or send it to a model or the plugin author's server. A response you choose from the pet goes back to the requesting companion through Cindy's companion API.

**What stays on your computer and is not sent to any model**
- Project scanning runs only when you select a folder (which triggers the initial scan) or click Rescan. It enumerates file names, sizes, and timestamps; counts languages and files; records the 5 most recently changed paths; reads up to 1,500 supported text files of at most 200 KB each to count TODO/FIXME; reads only the first 400 characters of a README for its title; reads the name, version, and script names from package.json; and reads the Git branch and latest commit subject. Raw text is processed in local memory for these statistics, not saved or sent to a model or remote server. Only the derived summary is shown locally and may be synced to the desktop app over `127.0.0.1`.
- The usage ledger and budget are saved in the plugin's local data folder.
- Music/video titles and artist names are not collected. The project scan reads supported text only as described above; raw file text is not saved or sent to a model or server.

**Local communication**
- The plugin talks only to `127.0.0.1` on your computer (ports 47831 for the desktop edition, 47832 for the relay). It has no plugin server of its own.

