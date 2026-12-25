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

