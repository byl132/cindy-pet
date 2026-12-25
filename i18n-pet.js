'use strict';
// 桌宠台词与界面文字（渲染进程使用；由 preload 以 window.pet.i18nPet 暴露）。
// 键为中文原文。支持的语言与 i18n.js 一致。译文未逐句审校。
const PET = {
 "zh-CN": {
  "OUTFIT_NAMES": {
   "default": "默认针织衫",
   "hoodie": "猫耳帽卫衣",
   "gothic": "哥特洛丽塔",
   "pajama": "星星睡衣",
   "christmas": "圣诞红绒装"
  },
  "LINES": {
   "poke": [
    "……干嘛。",
    "戳我做什么？",
    "嗯？有事吗。",
    "别戳啦，会痒。",
    "黑猫说：喵。",
    "我在呢。"
   ],
   "rua": [
    "唔……再摸一下也不是不行。",
    "头发要乱啦……不过，舒服。",
    "咕……才没有很开心。",
    "嘿嘿……(小声)",
    "好舒服……继续也可以。",
    "被你摸摸，感觉今天没那么累了。"
   ],
   "drag": [
    "呀！放我下来……",
    "要被抓走了吗？",
    "轻一点啦！",
    "高处好可怕……"
   ],
   "wake": [
    "唔……我没睡着。",
    "啊，你回来了。",
    "嗯？天亮了吗……"
   ],
   "fall": [
    "落地。",
    "稳稳站住。",
    "呼，吓我一跳。"
   ],
   "chatOpen": [
    "想聊点什么？",
    "我在听。",
    "说吧，我不会笑你的。"
   ],
   "noKey": [
    "（我现在还不会说很多话——右键「设置」填上 AI 接口，就能真正聊天了。）"
   ],
   "tired": [
    "听起来你累了……先坐下来，喝口水吧。",
    "辛苦了。今天已经很努力啦。",
    "累了就休息一下，世界不会因此停转的。"
   ],
   "sad": [
    "过来，我陪着你。想说就说，不想说我就安静待着。",
    "难过的时候，不用硬撑。我在这儿。",
    "抱一下。……黑猫也给你蹭蹭。"
   ],
   "praise": [
    "你已经做得很好了，真的。",
    "我一直都看着呢，你很棒。",
    "偷偷告诉你，我为你骄傲。"
   ],
   "sleepy": [
    "这么晚了……早点睡吧，我也困了。",
    "熬夜不好哦，明天的你会感谢现在睡觉的你。"
   ],
   "fallback": [
    "嗯，我听着呢。",
    "这样啊……然后呢？",
    "我在这里陪你。",
    "嗯嗯，继续说吧。"
   ]
  },
  "CARE": {
   "water": [
    "该喝口水啦。",
    "你已经坐很久了，喝点水吧。"
   ],
   "stretch": [
    "站起来动一动吧，肩膀会谢谢你。",
    "看看远处，让眼睛休息一下～"
   ],
   "night": [
    "已经很晚了，该睡了哦。",
    "别熬太晚，我会担心的。"
   ],
   "meal": [
    "有没有好好吃饭？",
    "饿了就去吃东西，别硬撑。"
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "坐一会儿。",
     "腿有点累了……"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "嗯——(伸懒腰)",
     "哈啊……好困。"
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "黑猫不许跑，让我抱一下。",
     "喵：……(被迫营业)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "趴一下，就一下。",
     "zzz……"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "耶！",
     "太好啦！"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "小口小口……好暖。",
     "你也要喝点水哦。"
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "耳机戴好，节奏跟上。",
     "这首……还不错。"
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "爆米花准备好了。",
     "嘘……正精彩呢。"
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "坐稳啦，出发去送礼物！",      "这趟雪橇就载你一小段。"     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "在放歌呀……我也悄悄听一会儿。",
    "耳机戴好，节奏跟上。"
   ],
   "video": [
    "看视频吗？我也搬个小板凳。",
    "爆米花准备好了，一起看～"
   ]
  },
  "STATE_TEXT": {
   "idle": "空闲",
   "working": "工作中",
   "thinking": "思考中",
   "waiting-approval": "等你确认",
   "waiting-input": "等你回答",
   "done": "刚做完",
   "error": "出错了"
  },
  "TT": {
   "中文": "中文",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "这么晚还没睡……我陪你一会儿，但别太晚。",
   "早上好。今天也一起加油吧。": "早上好。今天也一起加油吧。",
   "中午啦，记得吃饭。": "中午啦，记得吃饭。",
   "下午好，要不要喝点水？": "下午好，要不要喝点水？",
   "晚上好，今天辛苦了。": "晚上好，今天辛苦了。",
   "夜深了，快去休息吧。": "夜深了，快去休息吧。",
   "换好啦：": "换好啦：",
   "。怎么样？": "。怎么样？",
   "乘雪橇要先换上圣诞红绒装哦。": "先换上圣诞红绒装，再来坐雪橇哦。",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "这套衣服还没有这个动作，换回默认针织衫试试～",
   "我出来啦。": "我出来啦。",
   "在想事情……": "在想事情……",
   "需要你确认一下哦～": "需要你确认一下哦～",
   "它在等你回答呢。": "它在等你回答呢。",
   "出错了……别急，先看看日志。": "出错了……别急，先看看日志。",
   "这一轮做完啦！": "这一轮做完啦！",
   "今天累计 ": "今天累计 ",
   " tokens。": " tokens。",
   "今天的预算用完啦……累趴了。": "今天的预算用完啦……累趴了。",
   "今天的预算只剩一点点了，省着点用～": "今天的预算只剩一点点了，省着点用～",
   "没发出去，去 Cindy 里回答吧。": "没发出去，去 Cindy 里回答吧。",
   "想问你：": "想问你：",
   "请你审阅计划：": "请你审阅计划：",
   "请你确认：": "请你确认：",
   "去 Cindy 里处理": "去 Cindy 里处理",
   "提交": "提交",
   "允许一次": "允许一次",
   "允许": "允许",
   "拒绝": "拒绝",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "点按钮会直接替你点 Cindy 里对应的按钮。",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "这条请求内容太长或类型特殊，只能在 Cindy 里允许。",
   "有一个请求在等你": "有一个请求在等你",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。",
   "还有 ": "还有 ",
   " 个请求在等你": " 个请求在等你",
   "我现在是「": "我现在是「",
   "」啦。": "」啦。",
   "正在下载…": "正在下载…",
   "去下载": "去下载",
   "跳过": "跳过",
   "下载完成，可以更新了": "下载完成，可以更新了",
   "下载失败：": "下载失败：",
   "立即更新": "立即更新",
   "安装中…": "安装中…",
   "下载完成，是否现在安装？": "下载完成，是否现在安装？",
   "安装": "安装",
   "正在打开安装程序…": "正在打开安装程序…",
   "稍后": "稍后",
   "下载": "下载",
   "下载中…": "下载中…",
   "重试下载": "重试下载",
   "有新版本可以下载了": "有新版本可以下载了"
  }
 },
 "en": {
  "OUTFIT_NAMES": {
   "default": "Knit sweater",
   "hoodie": "Cat-ear hoodie",
   "gothic": "Gothic lolita",
   "pajama": "Star pajamas",
   "christmas": "Christmas velvet outfit"
  },
  "LINES": {
   "poke": [
    "…What is it.",
    "Why are you poking me?",
    "Hm? Something up?",
    "Stop poking, it tickles.",
    "The black cat says: meow.",
    "I'm right here."
   ],
   "rua": [
    "Mm… one more pet wouldn't hurt.",
    "My hair's getting messy… but it feels nice.",
    "Gu… I'm not that happy, okay.",
    "Hehe… (softly)",
    "So nice… you can keep going.",
    "Being petted makes today feel less tiring."
   ],
   "drag": [
    "Eek! Put me down…",
    "Am I being taken away?",
    "Easy!",
    "Up here is scary…"
   ],
   "wake": [
    "Mm… I wasn't asleep.",
    "Ah, you're back.",
    "Hm? Is it morning already…"
   ],
   "fall": [
    "Landed.",
    "Steady on my feet.",
    "Phew, that scared me."
   ],
   "chatOpen": [
    "What would you like to talk about?",
    "I'm listening.",
    "Go on, I won't laugh at you."
   ],
   "noKey": [
    "(I can't say much yet. Right-click Settings and add an AI API to really chat.)"
   ],
   "tired": [
    "Sounds like you're tired… sit down and have some water.",
    "You worked hard. You've done a lot today.",
    "Rest when you're tired. The world won't stop turning because of it."
   ],
   "sad": [
    "Come here, I'm with you. Talk if you want, or I'll just stay quiet.",
    "When you're sad, you don't have to tough it out. I'm here.",
    "A hug. …The black cat rubs against you too."
   ],
   "praise": [
    "You're doing really well, truly.",
    "I've been watching, you're great.",
    "Between us, I'm proud of you."
   ],
   "sleepy": [
    "It's so late… go to sleep early, I'm sleepy too.",
    "Staying up late isn't good. Tomorrow you will thank the you who sleeps now."
   ],
   "fallback": [
    "Mm, I'm listening.",
    "I see… and then?",
    "I'm here with you.",
    "Mm-hm, keep going."
   ]
  },
  "CARE": {
   "water": [
    "Time for a sip of water.",
    "You've been sitting a long time, have some water."
   ],
   "stretch": [
    "Stand up and move, your shoulders will thank you.",
    "Look into the distance and rest your eyes~"
   ],
   "night": [
    "It's very late, time for bed.",
    "Don't stay up too late, I'll worry."
   ],
   "meal": [
    "Have you been eating properly?",
    "If you're hungry, go eat, don't push through."
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "Sitting for a while.",
     "My legs are a bit tired…"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "Mmmm—(stretches)",
     "Haah… so sleepy."
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "The black cat isn't allowed to run, let me hug it.",
     "Meow: …(reluctantly working)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "Just lying down for a bit.",
     "zzz…"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "Yay!",
     "That's great!"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "Little sips… so warm.",
     "You should drink some water too."
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "Headphones on, keeping up with the beat.",
     "This one… not bad."
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "Popcorn's ready.",
     "Shh… it's getting good."
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "All aboard—time to deliver the gifts!",      "Come along for a cozy sleigh ride."     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "Music's on… I'll quietly listen along.",
    "Headphones on, keeping up with the beat."
   ],
   "video": [
    "Watching something? I'll grab a little stool too.",
    "Popcorn's ready, let's watch together~"
   ]
  },
  "STATE_TEXT": {
   "idle": "Idle",
   "working": "Working",
   "thinking": "Thinking",
   "waiting-approval": "Needs your OK",
   "waiting-input": "Waiting for you",
   "done": "Just finished",
   "error": "Error"
  },
  "TT": {
   "中文": "English",
   "下午好，要不要喝点水？": "Good afternoon, want some water?",
   "晚上好，今天辛苦了。": "Good evening, you worked hard today.",
   "换好啦：": "Outfit changed: ",
   "。怎么样？": ". How does it look?",
   "在想事情……": "Thinking it over…",
   "需要你确认一下哦～": "I need you to confirm something~",
   "出错了……别急，先看看日志。": "Something went wrong… take your time, check the log first.",
   "这一轮做完啦！": "This round is done!",
   "今天累计 ": "Total today: ",
   " tokens。": " tokens.",
   "今天的预算只剩一点点了，省着点用～": "Only a little budget left today, use it wisely~",
   "想问你：": "asks you:",
   "请你审阅计划：": "Please review the plan:",
   "请你确认：": "Please confirm:",
   "去 Cindy 里处理": "Handle in Cindy",
   "提交": "Submit",
   "允许一次": "Allow once",
   "允许": "Allow",
   "拒绝": "Deny",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "The button clicks the matching button in Cindy for you.",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "After you click Allow, Cindy shows one more confirmation. It only takes effect once you confirm there.",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "This request is too long or unusual to allow here. Allow it in Cindy.",
   "有一个请求在等你": "A request is waiting for you",
   "还有 ": "There are ",
   " 个请求在等你": " more requests waiting for you",
   "」啦。": "\\\".",
   "正在下载…": "Downloading…",
   "去下载": "Download",
   "跳过": "Skip",
   "下载完成，可以更新了": "Download complete, ready to update",
   "下载失败：": "Download failed: ",
   "立即更新": "Update now",
   "安装中…": "Installing…",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "这么晚还没睡……我陪你一会儿，但别太晚。",
   "早上好。今天也一起加油吧。": "早上好。今天也一起加油吧。",
   "中午啦，记得吃饭。": "中午啦，记得吃饭。",
   "夜深了，快去休息吧。": "夜深了，快去休息吧。",
   "乘雪橇要先换上圣诞红绒装哦。": "Switch to the Christmas velvet outfit before riding the sleigh.",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "这套衣服还没有这个动作，换回默认针织衫试试～",
   "我出来啦。": "我出来啦。",
   "它在等你回答呢。": "它在等你回答呢。",
   "今天的预算用完啦……累趴了。": "今天的预算用完啦……累趴了。",
   "没发出去，去 Cindy 里回答吧。": "没发出去，去 Cindy 里回答吧。",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。",
   "我现在是「": "我现在是「",
   "下载完成，是否现在安装？": "Download complete. Install now?",
   "安装": "Install",
   "正在打开安装程序…": "Opening installer…",
   "稍后": "Later",
   "下载": "Download",
   "下载中…": "Downloading…",
   "重试下载": "Retry",
   "有新版本可以下载了": "A new version is ready to download"
  }
 },
 "zh-TW": {
  "OUTFIT_NAMES": {
   "default": "預設針織衫",
   "hoodie": "貓耳連帽衫",
   "gothic": "哥德蘿莉塔",
   "pajama": "星星睡衣",
   "christmas": "聖誕紅絨裝"
  },
  "LINES": {
   "poke": [
    "……幹嘛。",
    "戳我做什麼？",
    "嗯？有事嗎。",
    "別戳啦，會癢。",
    "黑貓說：喵。",
    "我在呢。"
   ],
   "rua": [
    "唔……再摸一下也不是不行。",
    "頭髮要亂啦……不過，好舒服。",
    "咕……才沒有很開心。",
    "嘿嘿……(小聲)",
    "好舒服……繼續也可以。",
    "被你摸摸，感覺今天沒那麼累了。"
   ],
   "drag": [
    "呀！放我下來……",
    "要被抓走了嗎？",
    "輕一點啦！",
    "高處好可怕……"
   ],
   "wake": [
    "唔……我沒睡著。",
    "啊，你回來啦。",
    "嗯？天亮了嗎……"
   ],
   "fall": [
    "落地。",
    "穩穩站住。",
    "呼，嚇我一跳。"
   ],
   "chatOpen": [
    "想聊點什麼？",
    "我在聽。",
    "說吧，我不會笑你的。"
   ],
   "noKey": [
    "（我現在還不太會說很多話——右鍵「設定」填上 AI 介面，就能真正聊天了。）"
   ],
   "tired": [
    "聽起來你累了……先坐下來，喝口水吧。",
    "辛苦了。今天已經很努力啦。",
    "累了就休息一下，世界不會因此停轉的。"
   ],
   "sad": [
    "過來，我陪著你。想說就說，不想說我就安靜待著。",
    "難過的時候，不用硬撐。我在這裡。",
    "抱一下。……黑貓也給你蹭蹭。"
   ],
   "praise": [
    "你已經做得很好了，真的。",
    "我一直都看著呢，你很棒。",
    "偷偷告訴你，我為你驕傲。"
   ],
   "sleepy": [
    "這麼晚了……早點睡吧，我也好睏。",
    "熬夜不好喔，明天的你會感謝現在睡覺的你。"
   ],
   "fallback": [
    "嗯，我聽著呢。",
    "這樣啊……然後呢？",
    "我在這裡陪你。",
    "嗯嗯，繼續說吧。"
   ]
  },
  "CARE": {
   "water": [
    "該喝口水囉。",
    "你已經坐很久了，喝點水吧。"
   ],
   "stretch": [
    "站起來動一動吧，肩膀會謝謝你。",
    "看看遠方，讓眼睛休息一下～"
   ],
   "night": [
    "已經很晚了，該睡囉。",
    "別熬太晚，我會擔心的。"
   ],
   "meal": [
    "有沒有好好吃飯？",
    "餓了就去吃東西，別硬撐。"
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "坐一會兒。",
     "腿有點累了……"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "嗯——(伸懶腰)",
     "哈啊……好睏。"
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "黑貓不許跑，讓我抱一下。",
     "喵：……(被迫營業)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "趴一下，就一下。",
     "zzz……"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "耶！",
     "太好囉！"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "小口小口……好溫暖。",
     "你也要喝點水喔。"
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "耳機戴好，節奏跟上。",
     "這首……還不錯。"
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "爆米花準備好了。",
     "噓……正精彩呢。"
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "坐穩囉，出發去送禮物！",      "這趟雪橇就載你一小段。"     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "在放歌呀……我也悄悄聽一會兒。",
    "耳機戴好，節奏跟上。"
   ],
   "video": [
    "看影片嗎？我也搬個小板凳。",
    "爆米花準備好了，一起看～"
   ]
  },
  "STATE_TEXT": {
   "idle": "閒置",
   "working": "工作中",
   "thinking": "思考中",
   "waiting-approval": "等你確認",
   "waiting-input": "等你回答",
   "done": "剛做完",
   "error": "出錯了"
  },
  "TT": {
   "中文": "中文",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "這麼晚還沒睡……我陪你一下子，但別太晚。",
   "早上好。今天也一起加油吧。": "早安。今天也一起加油吧。",
   "中午啦，记得吃饭。": "中午囉，記得吃飯。",
   "下午好，要不要喝点水？": "下午好，要不要喝點水？",
   "晚上好，今天辛苦了。": "晚上好，今天辛苦了。",
   "夜深了，快去休息吧。": "夜深了，快去休息吧。",
   "换好啦：": "換好囉：",
   "。怎么样？": "。怎麼樣？",
   "乘雪橇要先换上圣诞红绒装哦。": "先換上聖誕紅絨裝，再來坐雪橇喔。",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "這套衣服還沒有這個動作，換回預設針織衫試試～",
   "我出来啦。": "我出來囉。",
   "在想事情……": "在想事情……",
   "需要你确认一下哦～": "需要你確認一下喔～",
   "它在等你回答呢。": "它在等你回答呢。",
   "出错了……别急，先看看日志。": "出錯了……別急，先看看日誌。",
   "这一轮做完啦！": "這一輪做完囉！",
   "今天累计 ": "今天累計 ",
   " tokens。": " tokens。",
   "今天的预算用完啦……累趴了。": "今天的預算用完囉……累趴了。",
   "今天的预算只剩一点点了，省着点用～": "今天的預算只剩一點點了，省著點用～",
   "没发出去，去 Cindy 里回答吧。": "沒發出去，去 Cindy 裡回答吧。",
   "想问你：": "想問你：",
   "请你审阅计划：": "請你審閱計畫：",
   "请你确认：": "請你確認：",
   "去 Cindy 里处理": "去 Cindy 裡處理",
   "提交": "提交",
   "允许一次": "允許一次",
   "允许": "允許",
   "拒绝": "拒絕",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "點按鈕會直接替你點 Cindy 裡對應的按鈕。",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "點「允許」後 Cindy 會再跳出一個確認框，在那裡確認才會生效。",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "這條請求內容太長或類型特殊，只能在 Cindy 裡允許。",
   "有一个请求在等你": "有一個請求在等你",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "實驗功能：這個系統上的「讀取並點擊 Cindy 介面」沒有經過實機驗證，點不到時請回 Cindy 裡處理。",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "這條請求不在 Cindy 目前的畫面（可能切換了專案 / 對話或最小化了）。點按鈕會先帶你回去。",
   "还有 ": "還有 ",
   " 个请求在等你": " 個請求在等你",
   "我现在是「": "我現在是「",
   "」啦。": "」囉。",
   "正在下载…": "正在下載…",
   "去下载": "去下載",
   "跳过": "跳過",
   "下载完成，可以更新了": "下載完成，可以更新了",
   "下载失败：": "下載失敗：",
   "立即更新": "立即更新",
   "安装中…": "安裝中…",
   "下载完成，是否现在安装？": "下載完成，是否現在安裝？",
   "安装": "安裝",
   "正在打开安装程序…": "正在開啟安裝程式…",
   "稍后": "稍後",
   "下载": "下載",
   "下载中…": "下載中…",
   "重试下载": "重試下載",
   "有新版本可以下载了": "有新版本可以下載了"
  }
 },
 "ja": {
  "OUTFIT_NAMES": {
   "default": "デフォルトのニットセーター",
   "hoodie": "猫耳帽子パーカー",
   "gothic": "ゴシックロリータ",
   "pajama": "星柄パジャマ",
   "christmas": "クリスマスのベルベット服"
  },
  "LINES": {
   "poke": [
    "……なに。",
    "私をつつかないで？",
    "ん？何かあった？",
    "つつかないでよ、くすぐったい。",
    "黒猫がにゃーって言ってる。",
    "ここにいるよ。"
   ],
   "rua": [
    "うぅ……もう一回なでてもいいけど。",
    "髪が乱れちゃう……でも、気持ちいい。",
    "むぅ……別に嬉しくなんてないから。",
    "えへへ……(小声)",
    "気持ちよくて……続けてもいいよ。",
    "なでてもらったら、今日はそんなに疲れてない気がする。"
   ],
   "drag": [
    "わっ！下ろして……",
    "連れていかれちゃうの？",
    "もうちょっと優しくして！",
    "高いところは怖いよ……"
   ],
   "wake": [
    "うぅ……寝てないよ。",
    "あ、帰ってきたんだ。",
    "ん？もう朝……？"
   ],
   "fall": [
    "着地。",
    "しっかり立ったよ。",
    "ふぅ、びっくりした。"
   ],
   "chatOpen": [
    "何か話したいことある？",
    "聞いてるよ。",
    "言ってみて、笑ったりしないから。"
   ],
   "noKey": [
    "（まだたくさんは話せないの。右クリックの「設定」でAIのAPIを入力すると、本当にチャットできるようになるよ。）"
   ],
   "tired": [
    "お疲れみたいだね……座って、お水でも飲もう。",
    "おつかれさま。今日はもう十分がんばったよ。",
    "疲れたら少し休んでね。世界はそれで止まったりしないから。"
   ],
   "sad": [
    "こっちにおいで、そばにいるから。話したければ話して、話したくなければ静かにしてるよ。",
    "つらいときは無理しなくていいよ。ここにいるからね。",
    "ぎゅっ。……黒猫もすりすりしてあげる。"
   ],
   "praise": [
    "もう十分よくできてるよ、本当に。",
    "ずっと見てたよ、すごいじゃない。",
    "こっそり言うけど、あなたのこと誇りに思ってるよ。"
   ],
   "sleepy": [
    "こんなに遅いね……早く寝よう、私も眠くなってきた。",
    "夜ふかしは良くないよ。明日の自分が、今寝てる自分に感謝するから。"
   ],
   "fallback": [
    "うん、聞いてるよ。",
    "そうなんだ……それで？",
    "ここでそばにいるからね。",
    "うんうん、続けて。"
   ]
  },
  "CARE": {
   "water": [
    "お水を飲む時間だよ。",
    "もうずっと座ってたでしょ、お水飲んで。"
   ],
   "stretch": [
    "立ち上がって少し体を動かしてみて、肩が喜ぶよ。",
    "遠くを見て、目を休ませてね～"
   ],
   "night": [
    "もうすごく遅いよ、そろそろ寝ようね。",
    "夜ふかししすぎないで、心配になっちゃう。"
   ],
   "meal": [
    "ちゃんとごはん食べてる？",
    "お腹がすいたら何か食べてね、無理しないで。"
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "少し座ってよっか。",
     "脚がちょっと疲れてきた……"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "んーっ……(伸びをする)",
     "ふぁ……眠いなぁ。"
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "黒猫は逃げちゃダメ、ちょっと抱っこさせて。",
     "にゃ：……(仕方なく営業中)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "ちょっとだけ、うつ伏せになるね。",
     "zzz……"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "やった！",
     "やったー！"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "ちびちび……あったかい。",
     "あなたも水分とってね。"
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "イヤホンをつけて、リズムに乗ろう。",
     "この曲……なかなかいいね。"
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "ポップコーンの準備できたよ。",
     "しーっ……いいところなんだから。"
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "しっかりつかまって、プレゼントを届けに行こう！",      "そりに乗って一緒に出かけよう。"     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "音楽かけてるの？私もこっそり少し聴こうかな。",
    "イヤホンをつけて、リズムに乗ろう。"
   ],
   "video": [
    "動画見るの？私も小さい椅子を持ってくるね。",
    "ポップコーンの準備できたよ、一緒に見よう～"
   ]
  },
  "STATE_TEXT": {
   "idle": "待機中",
   "working": "作業中",
   "thinking": "考え中",
   "waiting-approval": "確認待ち",
   "waiting-input": "回答待ち",
   "done": "完了直後",
   "error": "エラー発生"
  },
  "TT": {
   "中文": "日本語",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "こんな遅くまで起きてるの……少しだけ付き合うけど、遅くなりすぎないでね。",
   "早上好。今天也一起加油吧。": "おはよう。今日も一緒にがんばろう。",
   "中午啦，记得吃饭。": "お昼だよ、ごはん忘れないでね。",
   "下午好，要不要喝点水？": "こんにちは、お水でも飲む？",
   "晚上好，今天辛苦了。": "こんばんは、今日もお疲れさま。",
   "夜深了，快去休息吧。": "夜ふかししないで、そろそろ休んでね。",
   "换好啦：": "着替えたよ：",
   "。怎么样？": "。どうかな？",
   "乘雪橇要先换上圣诞红绒装哦。": "そりに乗る前に、クリスマスのベルベット衣装に着替えてね。",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "この衣装にはまだこのアクションがないの。デフォルトのニットセーターに戻して試してみて～",
   "我出来啦。": "出てきたよ。",
   "在想事情……": "考え中……",
   "需要你确认一下哦～": "確認が必要だよ～",
   "它在等你回答呢。": "回答を待ってるみたいだよ。",
   "出错了……别急，先看看日志。": "エラーが出ちゃった……焦らないで、まずログを確認してね。",
   "这一轮做完啦！": "このラウンド完了だよ！",
   "今天累计 ": "本日の累計 ",
   " tokens。": " トークン。",
   "今天的预算用完啦……累趴了。": "今日の予算を使い切っちゃった……もうへとへと。",
   "今天的预算只剩一点点了，省着点用～": "今日の予算がほんの少ししか残っていないよ。節約して使ってね～",
   "没发出去，去 Cindy 里回答吧。": "送信できなかったよ。Cindy で回答してね。",
   "想问你：": "聞きたいことがあるの：",
   "请你审阅计划：": "計画を確認してね：",
   "请你确认：": "確認してね：",
   "去 Cindy 里处理": "Cindy で対応する",
   "提交": "送信",
   "允许一次": "今回だけ許可",
   "允许": "許可",
   "拒绝": "拒否",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "ボタンを押すと、Cindy 側の対応するボタンを代わりに押します。",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "「許可」を押すと Cindy で確認ダイアログが出るので、そこで確認すると有効になります。",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "この依頼は内容が長すぎるか特殊な種類のため、Cindy 側でしか許可できません。",
   "有一个请求在等你": "依頼が1件、回答を待っています",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "実験的機能：このシステムでの「Cindy 画面の読み取りとクリック」は実機で検証されていません。クリックできない場合は Cindy で対応してください。",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "この依頼は Cindy の現在の画面にありません（プロジェクトや会話を切り替えた、または最小化した可能性があります）。ボタンを押すと、まず該当画面に戻ります。",
   "还有 ": "他に ",
   " 个请求在等你": " 件の依頼が回答を待っています",
   "我现在是「": "今から「",
   "」啦。": "」になるね。",
   "正在下载…": "ダウンロード中…",
   "去下载": "ダウンロードへ",
   "跳过": "スキップ",
   "下载完成，可以更新了": "ダウンロード完了、アップデートできます",
   "下载失败：": "ダウンロードに失敗しました：",
   "立即更新": "今すぐアップデート",
   "安装中…": "インストール中…",
   "下载完成，是否现在安装？": "ダウンロード完了。今すぐインストールしますか？",
   "安装": "インストール",
   "正在打开安装程序…": "インストーラーを開いています…",
   "稍后": "あとで",
   "下载": "ダウンロード",
   "下载中…": "ダウンロード中…",
   "重试下载": "再試行",
   "有新版本可以下载了": "新しいバージョンをダウンロードできます"
  }
 },
 "ko": {
  "OUTFIT_NAMES": {
   "default": "기본 니트 스웨터",
   "hoodie": "고양이 귀 모자 후디",
   "gothic": "고딕 로리타",
   "pajama": "별 잠옷",
   "christmas": "크리스마스 벨벳 의상"
  },
  "LINES": {
   "poke": [
    "……뭐예요.",
    "왜 찔러요?",
    "음? 무슨 일이에요?",
    "찌르지 마요, 간지러워요.",
    "검은 고양이가 말해요: 야옹.",
    "저 여기 있어요."
   ],
   "rua": [
    "음……한 번 더 쓰다듬어도 나쁘진 않아요.",
    "머리 헝클어지잖아요……그래도 기분 좋아요.",
    "크흠……별로 기쁘지 않거든요.",
    "헤헤……(작게)",
    "좋아요……계속해도 돼요.",
    "쓰다듬어 주니까 오늘 덜 피곤한 기분이에요."
   ],
   "drag": [
    "꺄! 내려 줘요……",
    "잡혀가는 건가요?",
    "살살 해요!",
    "높은 곳은 무서워요……"
   ],
   "wake": [
    "음……안 자고 있었어요.",
    "아, 돌아왔네요.",
    "음? 날 밝았어요……"
   ],
   "fall": [
    "착지.",
    "안정적으로 섰어요.",
    "휴, 깜짝 놀랐어요."
   ],
   "chatOpen": [
    "무슨 얘기 하고 싶어요?",
    "듣고 있어요.",
    "말해 봐요, 웃지 않을게요."
   ],
   "noKey": [
    "(아직 말을 많이 할 수는 없어요——우클릭 ‘설정’에서 AI 인터페이스를 입력하면 진짜로 대화할 수 있어요.)"
   ],
   "tired": [
    "많이 지쳐 보여요……일단 앉아서 물 한 모금 마셔요.",
    "고생 많았어요. 오늘 이미 충분히 열심히 했어요.",
    "지치면 좀 쉬어요. 그렇다고 세상이 멈추진 않아요."
   ],
   "sad": [
    "이리 와요, 옆에 있을게요. 말하고 싶으면 말하고, 아니면 조용히 있을게요.",
    "힘들 땐 억지로 버티지 않아도 돼요. 저 여기 있어요.",
    "안아 줄게요. ……검은 고양이도 비벼 줄게요."
   ],
   "praise": [
    "정말 잘하고 있어요.",
    "계속 지켜보고 있었어요. 잘했어요.",
    "몰래 말해 주는데, 당신이 자랑스러워요."
   ],
   "sleepy": [
    "이렇게 늦었네요……일찍 자요, 저도 졸려요.",
    "밤샘은 좋지 않아요. 내일의 당신이 지금 자는 당신에게 고마워할 거예요."
   ],
   "fallback": [
    "음, 듣고 있어요.",
    "그렇구나……그래서요?",
    "여기서 같이 있을게요.",
    "음음, 계속 말해요."
   ]
  },
  "CARE": {
   "water": [
    "물 마실 시간이에요.",
    "오래 앉아 있었잖아요, 물 좀 마셔요."
   ],
   "stretch": [
    "일어나서 좀 움직여요. 어깨가 고마워할 거예요.",
    "먼 곳을 보면서 눈을 쉬게 해요～"
   ],
   "night": [
    "벌써 많이 늦었어요. 이제 자야 해요.",
    "너무 늦게까지 깨어 있지 마요, 걱정돼요."
   ],
   "meal": [
    "밥은 잘 챙겨 먹었어요?",
    "배고프면 뭐라도 먹어요, 억지로 버티지 말고요."
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "잠깐 앉아 있을게요.",
     "다리가 좀 피곤하네요……"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "음——(기지개)",
     "하아……졸려요."
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "검은 고양이는 도망가면 안 돼요. 잠깐 안을게요.",
     "야옹: ……(억지로 협조 중)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "잠깐만 엎드릴게요, 딱 잠깐만요.",
     "zzz……"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "예!",
     "좋아요!"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "홀짝홀짝……따뜻해요.",
     "당신도 물 좀 마셔요."
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "이어폰 끼고 박자 맞춰 봐요.",
     "이 곡……꽤 괜찮네요."
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "팝콘 준비됐어요.",
     "쉿……지금 제일 재밌는 부분이에요."
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "꼭 잡아요, 선물 배달하러 출발해요!",      "썰매 타고 함께 떠나요."     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "음악 틀었네요……저도 몰래 조금 들어 볼게요.",
    "이어폰 끼고 박자 맞춰 봐요."
   ],
   "video": [
    "영상 볼래요? 저도 작은 의자 가져올게요.",
    "팝콘 준비됐어요, 같이 봐요～"
   ]
  },
  "STATE_TEXT": {
   "idle": "대기 중",
   "working": "작업 중",
   "thinking": "생각 중",
   "waiting-approval": "확인 대기 중",
   "waiting-input": "답변 대기 중",
   "done": "방금 완료",
   "error": "오류 발생"
  },
  "TT": {
   "中文": "한국어",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "이 시간까지 안 자고 있어요……잠깐 같이 있어 줄게요. 그래도 너무 늦지는 마요.",
   "早上好。今天也一起加油吧。": "좋은 아침이에요. 오늘도 같이 힘내요.",
   "中午啦，记得吃饭。": "점심시간이에요. 밥 꼭 챙겨 먹어요.",
   "下午好，要不要喝点水？": "좋은 오후예요. 물 좀 마실래요?",
   "晚上好，今天辛苦了。": "좋은 저녁이에요. 오늘도 고생 많았어요.",
   "夜深了，快去休息吧。": "밤이 깊었어요. 얼른 쉬러 가요.",
   "换好啦：": "갈아입었어요: ",
   "。怎么样？": ". 어때요?",
   "乘雪橇要先换上圣诞红绒装哦。": "썰매를 타기 전에 크리스마스 벨벳 의상으로 갈아입어요.",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "이 옷에는 아직 이 동작이 없어요. 기본 니트 스웨터로 바꿔서 해 보세요～",
   "我出来啦。": "나왔어요.",
   "在想事情……": "생각하는 중이에요……",
   "需要你确认一下哦～": "확인이 필요해요～",
   "它在等你回答呢。": "답변을 기다리고 있어요.",
   "出错了……别急，先看看日志。": "오류가 났어요……서두르지 말고 먼저 로그를 확인해 봐요.",
   "这一轮做完啦！": "이번 작업 끝났어요!",
   "今天累计 ": "오늘 누적 ",
   " tokens。": " tokens.",
   "今天的预算用完啦……累趴了。": "오늘 예산을 다 썼어요……지쳐버렸어요.",
   "今天的预算只剩一点点了，省着点用～": "오늘 예산이 조금밖에 안 남았어요. 아껴 써요～",
   "没发出去，去 Cindy 里回答吧。": "전송하지 못했어요. Cindy에서 답해 주세요.",
   "想问你：": "물어볼 게 있어요: ",
   "请你审阅计划：": "계획을 검토해 주세요: ",
   "请你确认：": "확인해 주세요: ",
   "去 Cindy 里处理": "Cindy에서 처리하기",
   "提交": "제출",
   "允许一次": "한 번 허용",
   "允许": "허용",
   "拒绝": "거부",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "버튼을 누르면 Cindy에서 해당 버튼을 대신 눌러 드려요.",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "“허용”을 누르면 Cindy에서 확인창이 한 번 더 떠요. 거기서 확인해야 적용돼요.",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "이 요청은 내용이 너무 길거나 유형이 특수해서 Cindy에서만 허용할 수 있어요.",
   "有一个请求在等你": "요청 하나가 기다리고 있어요",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "실험 기능: 이 시스템에서 “Cindy 화면 읽기 및 클릭”은 실기기 검증을 거치지 않았어요. 클릭이 안 되면 Cindy에서 직접 처리해 주세요.",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "이 요청은 현재 Cindy 화면에 없어요(프로젝트/대화를 바꿨거나 최소화했을 수 있어요). 버튼을 누르면 먼저 그곳으로 이동할게요.",
   "还有 ": "아직 ",
   " 个请求在等你": " 개의 요청이 기다리고 있어요",
   "我现在是「": "지금은 「",
   "」啦。": "」이에요.",
   "正在下载…": "다운로드 중…",
   "去下载": "다운로드하러 가기",
   "跳过": "건너뛰기",
   "下载完成，可以更新了": "다운로드 완료, 업데이트할 수 있어요",
   "下载失败：": "다운로드 실패: ",
   "立即更新": "지금 업데이트",
   "安装中…": "설치 중…",
   "下载完成，是否现在安装？": "다운로드가 완료됐어요. 지금 설치할까요?",
   "安装": "설치",
   "正在打开安装程序…": "설치 프로그램을 여는 중…",
   "稍后": "나중에",
   "下载": "다운로드",
   "下载中…": "다운로드 중…",
   "重试下载": "다시 시도",
   "有新版本可以下载了": "새 버전을 내려받을 수 있어요"
  }
 },
 "es": {
  "OUTFIT_NAMES": {
   "default": "Suéter de punto por defecto",
   "hoodie": "Sudadera con orejas de gato",
   "gothic": "Lolita gótica",
   "pajama": "Pijama de estrellas",
   "christmas": "Conjunto navideño de terciopelo"
  },
  "LINES": {
   "poke": [
    "……¿Qué pasa?",
    "¿Por qué me pinchas?",
    "¿Eh? ¿Necesitas algo?",
    "Oye, para, que me hace cosquillas.",
    "El gato negro dice: miau.",
    "Aquí estoy."
   ],
   "rua": [
    "Mmm… vale, otra caricia no me vendría mal.",
    "Me vas a despeinar… pero se siente bien.",
    "Mmm… no es que esté contenta, ¿eh?",
    "Jeje… (en voz baja)",
    "Qué gusto… puedes seguir si quieres.",
    "Que me acaricies hace que hoy me canse menos."
   ],
   "drag": [
    "¡Eh! Suéltame…",
    "¿Me vas a llevar a algún lado?",
    "¡Con cuidado!",
    "Qué miedo tan grande estar tan alto…"
   ],
   "wake": [
    "Mmm… no me había dormido.",
    "Ah, has vuelto.",
    "¿Eh? ¿Ya es de día…?"
   ],
   "fall": [
    "Aterrizaje.",
    "Firme, de pie.",
    "Uf, qué susto."
   ],
   "chatOpen": [
    "¿Quieres hablar de algo?",
    "Te escucho.",
    "Dime, no me voy a reír de ti."
   ],
   "noKey": [
    "(Todavía no sé hablar mucho; configura la interfaz de IA en «Ajustes» con clic derecho y podremos charlar de verdad.)"
   ],
   "tired": [
    "Parece que estás cansado… siéntate un momento y bebe agua.",
    "Buen trabajo. Hoy ya te has esforzado mucho.",
    "Si estás cansado, descansa un poco; el mundo no se va a parar por eso."
   ],
   "sad": [
    "Ven, estoy contigo. Si quieres contarme algo, cuéntamelo; si no, me quedo en silencio a tu lado.",
    "Cuando estés triste, no hace falta que aguantes. Aquí estoy.",
    "Un abrazo. …El gato negro también te da un empujoncito."
   ],
   "praise": [
    "De verdad, ya lo estás haciendo muy bien.",
    "Siempre te estoy mirando, eres genial.",
    "Te lo digo en secreto: estoy orgullosa de ti."
   ],
   "sleepy": [
    "Es muy tarde… mejor duerme pronto, que yo también tengo sueño.",
    "Trasnochar no es bueno; el tú de mañana te lo agradecerá si duermes ahora."
   ],
   "fallback": [
    "Mm, te escucho.",
    "¿Ah, sí?… ¿y luego?",
    "Aquí estoy para acompañarte.",
    "Mm-hm, sigue contando."
   ]
  },
  "CARE": {
   "water": [
    "Toca beber agua.",
    "Llevas mucho rato sentado, bebe un poco de agua."
   ],
   "stretch": [
    "Levántate y muévete un poco, tus hombros te lo agradecerán.",
    "Mira a lo lejos un momento y descansa la vista~"
   ],
   "night": [
    "Ya es muy tarde, toca dormir.",
    "No te quedes hasta tan tarde, me preocupo."
   ],
   "meal": [
    "¿Has comido bien?",
    "Si tienes hambre, come algo; no te aguantes."
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "Me siento un ratito.",
     "Las piernas están un poco cansadas…"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "Mmm—(estirándome)",
     "Ah… qué sueño."
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "Gato negro, no te escapes; déjame abrazarte un momento.",
     "Miau: ……(a la fuerza)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "Me tumbo un ratito, solo un ratito.",
     "zzz……"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "¡Sí!",
     "¡Qué bien!"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "Sorbito a sorbito… qué calentito.",
     "Tú también tienes que beber agua, ¿eh?"
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "Auriculares puestos, a seguir el ritmo.",
     "Esta canción… no está mal."
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "Las palomitas ya están listas.",
     "Shh… ¡justo lo bueno!"
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "¡Agárrate, vamos a repartir regalos!",      "Ven a dar una vuelta en trineo."     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "¿Estás poniendo música? Yo también la escucho un ratito, en silencio.",
    "Auriculares puestos, a seguir el ritmo."
   ],
   "video": [
    "¿Vemos un video? Yo también traigo un taburete.",
    "Las palomitas ya están listas, ¡a verlo juntos~!"
   ]
  },
  "STATE_TEXT": {
   "idle": "Libre",
   "working": "Trabajando",
   "thinking": "Pensando",
   "waiting-approval": "Esperando tu confirmación",
   "waiting-input": "Esperando tu respuesta",
   "done": "Recién terminado",
   "error": "Hubo un error"
  },
  "TT": {
   "中文": "Español",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "Todavía despierto a estas horas… Te acompaño un rato, pero no te quedes hasta muy tarde.",
   "早上好。今天也一起加油吧。": "Buenos días. Hoy también, ¡a darle!",
   "中午啦，记得吃饭。": "Ya es mediodía, no te olvides de comer.",
   "下午好，要不要喝点水？": "Buenas tardes, ¿quieres beber un poco de agua?",
   "晚上好，今天辛苦了。": "Buenas noches, hoy te has esforzado mucho.",
   "夜深了，快去休息吧。": "Es tarde, ve a descansar.",
   "换好啦：": "Listo, me cambié: ",
   "。怎么样？": ". ¿Qué tal?",
   "乘雪橇要先换上圣诞红绒装哦。": "Ponte el conjunto navideño antes de subir al trineo.",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "Este conjunto aún no tiene esta acción; prueba a volver al suéter por defecto~",
   "我出来啦。": "¡Ya salí!",
   "在想事情……": "Pensando en algo…",
   "需要你确认一下哦～": "Necesito que lo confirmes~",
   "它在等你回答呢。": "Está esperando tu respuesta.",
   "出错了……别急，先看看日志。": "Algo salió mal… no te preocupes, primero revisa el registro.",
   "这一轮做完啦！": "¡Esta ronda ya terminó!",
   "今天累计 ": "Total de hoy: ",
   " tokens。": " tokens.",
   "今天的预算用完啦……累趴了。": "Se acabó el presupuesto de hoy… me has dejado agotada.",
   "今天的预算只剩一点点了，省着点用～": "Solo queda un poquito del presupuesto de hoy, ¡gástalo con cuidado~!",
   "没发出去，去 Cindy 里回答吧。": "No se envió. Responde en Cindy.",
   "想问你：": "Quiero preguntarte:",
   "请你审阅计划：": "Revisa el plan, por favor:",
   "请你确认：": "Confirma, por favor:",
   "去 Cindy 里处理": "Gestiónalo en Cindy",
   "提交": "Enviar",
   "允许一次": "Permitir una vez",
   "允许": "Permitir",
   "拒绝": "Rechazar",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "Al pulsar el botón, se pulsará por ti el botón correspondiente en Cindy.",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "Tras pulsar «Permitir», Cindy mostrará otra ventana de confirmación; solo se aplicará si confirmas allí.",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "El contenido de esta solicitud es demasiado largo o de un tipo especial, así que solo se puede permitir en Cindy.",
   "有一个请求在等你": "Hay una solicitud esperando tu respuesta",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "Función experimental: «leer y pulsar la interfaz de Cindy» no se ha probado en un equipo real en este sistema. Si no funciona, gestiónalo en Cindy.",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "Esta solicitud no está en la pantalla actual de Cindy (quizá cambiaste de proyecto o de chat, o minimizaste la ventana). Al pulsar el botón, primero te llevaré de vuelta.",
   "还有 ": "Quedan ",
   " 个请求在等你": " solicitudes esperando tu respuesta",
   "我现在是「": "Ahora soy «",
   "」啦。": "».",
   "正在下载…": "Descargando…",
   "去下载": "Descargar",
   "跳过": "Omitir",
   "下载完成，可以更新了": "Descarga completa, ya puedes actualizar",
   "下载失败：": "Error en la descarga: ",
   "立即更新": "Actualizar ahora",
   "安装中…": "Instalando…",
   "下载完成，是否现在安装？": "¡Descarga completa! ¿Instalar ahora?",
   "安装": "Instalar",
   "正在打开安装程序…": "Abriendo el instalador…",
   "稍后": "Más tarde",
   "下载": "Descargar",
   "下载中…": "Descargando…",
   "重试下载": "Reintentar",
   "有新版本可以下载了": "Hay una nueva versión para descargar"
  }
 },
 "fr": {
  "OUTFIT_NAMES": {
   "default": "Pull en maille par défaut",
   "hoodie": "Sweat à capuche oreilles de chat",
   "gothic": "Lolita gothique",
   "pajama": "Pyjama étoilé",
   "christmas": "Tenue de velours de Noël"
  },
  "LINES": {
   "poke": [
    "...Quoi.",
    "Pourquoi tu me touches ?",
    "Hm ? Tu veux quelque chose ?",
    "Arrête de me chatouiller, ça chatouille !",
    "Le chat noir dit : miaou.",
    "Je suis là."
   ],
   "rua": [
    "Mmh... tu peux encore me caresser, c'est pas grave.",
    "Mes cheveux vont être tout ébouriffés... Mais c'est agréable.",
    "Gnn... C'est pas que je suis très contente.",
    "Hihi... (à voix basse)",
    "Ça fait du bien... Tu peux continuer.",
    "Tes caresses me font sentir que la journée est moins fatigante."
   ],
   "drag": [
    "Hé ! Repose-moi...",
    "Je vais être kidnappée ?",
    "Doucement !",
    "C'est effrayant, là-haut..."
   ],
   "wake": [
    "Mmh... je dormais pas.",
    "Ah, tu es de retour.",
    "Hm ? Il fait déjà jour... ?"
   ],
   "fall": [
    "Atterrissage.",
    "Stable.",
    "Ouf, tu m'as fait peur !"
   ],
   "chatOpen": [
    "De quoi tu veux parler ?",
    "Je t'écoute.",
    "Vas-y, je ne me moquerai pas."
   ],
   "noKey": [
    "(Je ne sais pas encore beaucoup parler. Fais un clic droit sur « Paramètres » et renseigne l'interface IA, et on pourra vraiment discuter.)"
   ],
   "tired": [
    "Tu as l'air fatigué... Assieds-toi et bois un peu d'eau.",
    "Bien joué. Tu t'es déjà donné beaucoup de mal aujourd'hui.",
    "Repose-toi un peu, le monde ne s'arrêtera pas de tourner pour autant."
   ],
   "sad": [
    "Viens, je suis là. Dis-moi ce que tu veux, ou reste silencieux, je serai tranquille à côté.",
    "Quand ça va mal, pas besoin de tenir bon. Je suis là.",
    "Câlin. ... Le chat noir vient aussi se frotter à toi."
   ],
   "praise": [
    "Tu as déjà très bien fait, vraiment.",
    "Je regarde depuis le début, tu es super.",
    "Je te le dis en secret : je suis fière de toi."
   ],
   "sleepy": [
    "Il est déjà tard... Va dormir, moi aussi j'ai sommeil.",
    "Veiller tard n'est pas bon. Demain, tu remercieras celui de ce soir qui est allé se coucher."
   ],
   "fallback": [
    "Hm, je t'écoute.",
    "Ah bon... Et ensuite ?",
    "Je reste là avec toi.",
    "Mmh, continue."
   ]
  },
  "CARE": {
   "water": [
    "Il est temps de boire un peu d'eau.",
    "Tu es assis depuis longtemps, bois un peu d'eau."
   ],
   "stretch": [
    "Lève-toi et bouge un peu, tes épaules te remercieront.",
    "Regarde au loin, repose tes yeux~"
   ],
   "night": [
    "Il est déjà très tard, il faut dormir !",
    "Ne veille pas trop tard, je vais m'inquiéter."
   ],
   "meal": [
    "Tu as bien mangé ?",
    "Si tu as faim, va manger, ne te force pas."
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "Assise un moment.",
     "Mes jambes sont un peu fatiguées..."
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "Mmm... (s'étire)",
     "Haa... j'ai tellement sommeil."
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "Pas question de t'enfuir, chat noir, laisse-moi te serrer.",
     "Miaou : ... (contraint de travailler)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "Allongée un instant, juste un instant.",
     "zzz..."
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "Youpi !",
     "Super !"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "Petite gorgée... ça réchauffe.",
     "Toi aussi, bois un peu d'eau !"
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "Mets tes écouteurs, suis le rythme.",
     "Celle-ci... pas mal du tout."
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "Le pop-corn est prêt.",
     "Chut... ça devient passionnant."
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "Accroche-toi, partons livrer les cadeaux !",      "Viens faire un petit tour en traîneau."     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "Tu écoutes de la musique ? Moi aussi, je vais écouter un peu en secret.",
    "Mets tes écouteurs, suis le rythme."
   ],
   "video": [
    "Tu regardes une vidéo ? Je vais apporter un petit tabouret.",
    "Le pop-corn est prêt, regardons ensemble~"
   ]
  },
  "STATE_TEXT": {
   "idle": "Inactif",
   "working": "Au travail",
   "thinking": "Réflexion",
   "waiting-approval": "Attend ta confirmation",
   "waiting-input": "Attend ta réponse",
   "done": "Vient de finir",
   "error": "Erreur"
  },
  "TT": {
   "中文": "Chinois",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "Toujours debout à cette heure-ci... Je reste un peu avec toi, mais ne veille pas trop tard.",
   "早上好。今天也一起加油吧。": "Bonjour. On s'y met ensemble aujourd'hui ?",
   "中午啦，记得吃饭。": "Il est midi, n'oublie pas de manger !",
   "下午好，要不要喝点水？": "Bon après-midi, tu veux boire un peu d'eau ?",
   "晚上好，今天辛苦了。": "Bonsoir, tu as bien travaillé aujourd'hui.",
   "夜深了，快去休息吧。": "Il est tard, va te reposer !",
   "换好啦：": "Tenue changée : ",
   "。怎么样？": ". Alors, ça te plaît ?",
   "乘雪橇要先换上圣诞红绒装哦。": "Enfile d’abord la tenue de Noël avant de monter dans le traîneau.",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "Cette tenue n'a pas encore cette action, essaie de repasser au pull par défaut~",
   "我出来啦。": "Me revoilà !",
   "在想事情……": "Je réfléchis...",
   "需要你确认一下哦～": "Il faut que tu confirmes, hein~",
   "它在等你回答呢。": "Il attend ta réponse.",
   "出错了……别急，先看看日志。": "Une erreur... Pas de panique, regarde d'abord les journaux.",
   "这一轮做完啦！": "Ce tour est terminé !",
   "今天累计 ": "Total d'aujourd'hui : ",
   " tokens。": " tokens.",
   "今天的预算用完啦……累趴了。": "Le budget d'aujourd'hui est épuisé... je suis crevée.",
   "今天的预算只剩一点点了，省着点用～": "Il ne reste plus grand-chose du budget d'aujourd'hui, ménage-le~",
   "没发出去，去 Cindy 里回答吧。": "Envoi impossible, réponds dans Cindy.",
   "想问你：": "Je voudrais te demander : ",
   "请你审阅计划：": "Peux-tu relire le plan : ",
   "请你确认：": "Peux-tu confirmer : ",
   "去 Cindy 里处理": "Traiter dans Cindy",
   "提交": "Soumettre",
   "允许一次": "Autoriser une fois",
   "允许": "Autoriser",
   "拒绝": "Refuser",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "Cliquer sur un bouton appuie directement sur le bouton correspondant dans Cindy à ta place.",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "Après « Autoriser », Cindy affiche une boîte de confirmation : c'est là qu'il faut confirmer pour que ça prenne effet.",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "Cette demande est trop longue ou d'un type particulier : elle ne peut être autorisée que dans Cindy.",
   "有一个请求在等你": "Une demande t'attend",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "Fonction expérimentale : la « lecture et clic sur l'interface Cindy » n'a pas été vérifiée sur un vrai appareil. Si rien ne se clique, traite-le dans Cindy.",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "Cette demande n'est pas à l'écran de Cindy (peut-être as-tu changé de projet ou de conversation, ou réduit la fenêtre). Cliquer sur le bouton te ramènera d'abord là-bas.",
   "还有 ": "Encore ",
   " 个请求在等你": " demande(s) t'attendent",
   "我现在是「": "Je suis maintenant « ",
   "」啦。": " ».",
   "正在下载…": "Téléchargement...",
   "去下载": "Télécharger",
   "跳过": "Ignorer",
   "下载完成，可以更新了": "Téléchargement terminé, mise à jour prête",
   "下载失败：": "Échec du téléchargement : ",
   "立即更新": "Mettre à jour maintenant",
   "安装中…": "Installation...",
   "下载完成，是否现在安装？": "Téléchargement terminé. Installer maintenant ?",
   "安装": "Installer",
   "正在打开安装程序…": "Ouverture de l'installeur…",
   "稍后": "Plus tard",
   "下载": "Télécharger",
   "下载中…": "Téléchargement…",
   "重试下载": "Réessayer",
   "有新版本可以下载了": "Une nouvelle version est prête à être téléchargée"
  }
 },
 "de": {
  "OUTFIT_NAMES": {
   "default": "Standard-Strickpullover",
   "hoodie": "Katzenohr-Mützenhoodie",
   "gothic": "Gothic-Lolita",
   "pajama": "Sternen-Schlafanzug",
   "christmas": "Weihnachtsoutfit aus Samt"
  },
  "LINES": {
   "poke": [
    "……Was denn.",
    "Warum stupst du mich an?",
    "Hm? Gibt's was?",
    "Hör auf zu stupsen, das kitzelt.",
    "Die schwarze Katze sagt: Miau.",
    "Ich bin ja da."
   ],
   "rua": [
    "Mmh … noch mal streicheln wäre auch okay.",
    "Meine Haare werden ganz wirr … aber es fühlt sich gut an.",
    "Gurr … Ich freu mich gar nicht so sehr.",
    "Hehe … (leise)",
    "So schön … du kannst ruhig weitermachen.",
    "Von dir gestreichelt fühl ich mich heute gar nicht mehr so müde."
   ],
   "drag": [
    "Hey! Lass mich runter …",
    "Werde ich jetzt entführt?",
    "Nicht so fest!",
    "Hoch oben ist es so gruselig …"
   ],
   "wake": [
    "Mmh … Ich hab nicht geschlafen.",
    "Ah, du bist zurück.",
    "Hm? Ist es schon hell …?"
   ],
   "fall": [
    "Gelandet.",
    "Sicher auf den Beinen.",
    "Puh, du hast mich erschreckt."
   ],
   "chatOpen": [
    "Worüber willst du reden?",
    "Ich hör zu.",
    "Sag schon, ich lach dich nicht aus."
   ],
   "noKey": [
    "(Ich kann noch nicht viel sagen – trag per Rechtsklick unter „Einstellungen“ eine KI-Schnittstelle ein, dann können wir richtig chatten.)"
   ],
   "tired": [
    "Du klingst müde … Setz dich erst mal hin und trink was.",
    "Du hast dich angestrengt. Heute hast du schon richtig viel geschafft.",
    "Wenn du müde bist, ruh dich aus. Die Welt hört deswegen nicht auf, sich zu drehen."
   ],
   "sad": [
    "Komm her, ich bin bei dir. Sag, was du willst, oder ich bleib einfach still bei dir.",
    "Wenn's dir schlecht geht, musst du dich nicht zusammenreißen. Ich bin hier.",
    "Komm, drück dich. … Die schwarze Katze schmiegt sich auch an dich."
   ],
   "praise": [
    "Du machst das wirklich schon richtig gut.",
    "Ich schau dir schon die ganze Zeit zu, du bist toll.",
    "Ich verrat dir was: Ich bin stolz auf dich."
   ],
   "sleepy": [
    "So spät schon … Geh bald schlafen, ich bin auch müde.",
    "Nachtwachen ist nicht gut, dein Morgen-Ich wird dir dankbar sein, dass du jetzt schläfst."
   ],
   "fallback": [
    "Mhm, ich hör zu.",
    "Ach so … und dann?",
    "Ich bin hier bei dir.",
    "Mhm, erzähl ruhig weiter."
   ]
  },
  "CARE": {
   "water": [
    "Zeit für einen Schluck Wasser.",
    "Du sitzt schon richtig lange, trink mal was."
   ],
   "stretch": [
    "Steh mal auf und beweg dich, deine Schultern werden's dir danken.",
    "Schau in die Ferne, lass die Augen ein bisschen ruhen~"
   ],
   "night": [
    "Es ist schon sehr spät, du solltest schlafen gehen.",
    "Bleib nicht so lange auf, ich mach mir sonst Sorgen."
   ],
   "meal": [
    "Hast du auch richtig gegessen?",
    "Wenn du Hunger hast, iss was, quäl dich nicht."
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "Ich sitz eine Weile.",
     "Meine Beine sind etwas müde …"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "Mmh——(streckt sich)",
     "Haaa … so müde."
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "Die schwarze Katze darf nicht weglaufen, ich will sie kurz knuddeln.",
     "Miau: … (gezwungen mitgemacht)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "Nur kurz hinlegen, nur ganz kurz.",
     "zzz …"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "Juhu!",
     "Super!"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "Schluck für Schluck … so warm.",
     "Du solltest auch was trinken, ja?"
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "Kopfhörer auf, Rhythmus mitgehen.",
     "Der Song … ist gar nicht schlecht."
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "Das Popcorn ist fertig.",
     "Psst … es wird gerade spannend."
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "Gut festhalten, wir bringen die Geschenke!",      "Komm mit auf eine kleine Schlittenfahrt."     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "Du spielst Musik ab … ich hör heimlich ein bisschen mit.",
    "Kopfhörer auf, Rhythmus mitgehen."
   ],
   "video": [
    "Schaust du ein Video? Ich hol mir auch einen kleinen Hocker.",
    "Das Popcorn ist bereit, schauen wir zusammen~"
   ]
  },
  "STATE_TEXT": {
   "idle": "Frei",
   "working": "Arbeitet",
   "thinking": "Denkt nach",
   "waiting-approval": "Wartet auf Bestätigung",
   "waiting-input": "Wartet auf Antwort",
   "done": "Gerade fertig",
   "error": "Fehler"
  },
  "TT": {
   "中文": "Deutsch",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "Noch so spät wach … Ich bleib ein bisschen bei dir, aber nicht mehr so lange.",
   "早上好。今天也一起加油吧。": "Guten Morgen. Lass uns heute wieder gemeinsam Gas geben.",
   "中午啦，记得吃饭。": "Mittag schon, denk ans Essen.",
   "下午好，要不要喝点水？": "Guten Nachmittag, magst du was trinken?",
   "晚上好，今天辛苦了。": "Guten Abend, du hast heute hart gearbeitet.",
   "夜深了，快去休息吧。": "Es ist spät, ab ins Bett mit dir.",
   "换好啦：": "Umgezogen: ",
   "。怎么样？": ". Wie findest du es?",
   "乘雪橇要先换上圣诞红绒装哦。": "Zieh dir vor der Schlittenfahrt das Weihnachtsoutfit an.",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "Für dieses Outfit gibt's diese Aktion noch nicht, zieh doch den Standard-Strickpullover wieder an~",
   "我出来啦。": "Ich bin da!",
   "在想事情……": "Denkt nach …",
   "需要你确认一下哦～": "Ich brauche mal deine Bestätigung~",
   "它在等你回答呢。": "Es wartet auf deine Antwort.",
   "出错了……别急，先看看日志。": "Da ist was schiefgelaufen … keine Panik, schau erst mal ins Protokoll.",
   "这一轮做完啦！": "Diese Runde ist fertig!",
   "今天累计 ": "Heute insgesamt ",
   " tokens。": " Tokens.",
   "今天的预算用完啦……累趴了。": "Das Budget für heute ist aufgebraucht … ich bin total platt.",
   "今天的预算只剩一点点了，省着点用～": "Das Budget für heute ist fast weg, geh sparsam damit um~",
   "没发出去，去 Cindy 里回答吧。": "Nicht gesendet, antworte in Cindy.",
   "想问你：": "Ich will dich was fragen:",
   "请你审阅计划：": "Bitte prüf den Plan:",
   "请你确认：": "Bitte bestätige:",
   "去 Cindy 里处理": "In Cindy erledigen",
   "提交": "Absenden",
   "允许一次": "Einmal erlauben",
   "允许": "Erlauben",
   "拒绝": "Ablehnen",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "Ein Klick auf die Schaltfläche drückt für dich den entsprechenden Button in Cindy.",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "Nach „Erlauben“ zeigt Cindy noch ein Bestätigungsfenster. Erst dort bestätigt, wird es wirksam.",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "Diese Anfrage ist zu lang oder von besonderem Typ, sie kann nur in Cindy erlaubt werden.",
   "有一个请求在等你": "Eine Anfrage wartet auf dich",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "Experimentelle Funktion: „Cindy-Oberfläche lesen und klicken“ wurde auf diesem System nicht am echten Gerät getestet. Falls der Klick nicht funktioniert, bitte in Cindy erledigen.",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "Diese Anfrage ist nicht im aktuellen Cindy-Bildschirm (vielleicht wurde Projekt/Gespräch gewechselt oder minimiert). Ein Klick bringt dich zuerst dorthin zurück.",
   "还有 ": "Noch ",
   " 个请求在等你": " Anfragen warten auf dich",
   "我现在是「": "Ich bin jetzt als „",
   "」啦。": "“.",
   "正在下载…": "Wird heruntergeladen …",
   "去下载": "Herunterladen",
   "跳过": "Überspringen",
   "下载完成，可以更新了": "Download abgeschlossen, Update bereit",
   "下载失败：": "Download fehlgeschlagen: ",
   "立即更新": "Jetzt aktualisieren",
   "安装中…": "Wird installiert …",
   "下载完成，是否现在安装？": "Download abgeschlossen. Jetzt installieren?",
   "安装": "Installieren",
   "正在打开安装程序…": "Installationsprogramm wird geöffnet…",
   "稍后": "Später",
   "下载": "Herunterladen",
   "下载中…": "Wird heruntergeladen…",
   "重试下载": "Erneut versuchen",
   "有新版本可以下载了": "Eine neue Version steht zum Download bereit"
  }
 },
 "pt-PT": {
  "OUTFIT_NAMES": {
   "default": "Camisola de malha predefinida",
   "hoodie": "Sweatshirt com capuz de orelhas de gato",
   "gothic": "Lolita gótica",
   "pajama": "Pijama de estrelas",
   "christmas": "Roupa de veludo de Natal"
  },
  "LINES": {
   "poke": [
    "...Que foi.",
    "Porque me estás a cutucar?",
    "Hm? Precisas de alguma coisa?",
    "Para de cutucar, faz-me cócegas.",
    "O gato preto diz: miau.",
    "Estou aqui."
   ],
   "rua": [
    "Hum... também não me importo que me acaricies outra vez.",
    "Vais bagunçar-me o cabelo... mas, pronto, é agradável.",
    "Hum... não é que esteja muito contente.",
    "Hehe... (em voz baixa)",
    "Que bom... podes continuar.",
    "Com as tuas carícias, sinto que hoje já não estou tão cansada."
   ],
   "drag": [
    "Ai! Põe-me no chão...",
    "Vão levar-me?",
    "Mais devagar!",
    "Estar tão alto assusta..."
   ],
   "wake": [
    "Hum... não estava a dormir.",
    "Ah, voltaste.",
    "Hm? Já amanheceu...?"
   ],
   "fall": [
    "Aterrei.",
    "De pé, firme.",
    "Uf, assustaste-me."
   ],
   "chatOpen": [
    "Queres falar sobre alguma coisa?",
    "Estou a ouvir.",
    "Diz lá, não me vou rir de ti."
   ],
   "noKey": [
    "(Ainda não sei falar muito. Carrega com o botão direito em «Definições» e preenche a interface de IA para podermos conversar a sério.)"
   ],
   "tired": [
    "Parece que estás cansado... senta-te primeiro e bebe um pouco de água.",
    "Trabalhaste muito. Já te esforçaste bastante hoje.",
    "Se estás cansado, descansa um pouco. O mundo não vai parar por isso."
   ],
   "sad": [
    "Vem cá, fico contigo. Se quiseres falar, fala; se não quiseres, fico calada ao teu lado.",
    "Quando estás triste, não precisas de aguentar sozinho. Estou aqui.",
    "Um abraço. ...O gato preto também te faz festas."
   ],
   "praise": [
    "Já fizeste muito bem, a sério.",
    "Estou sempre a ver, és incrível.",
    "Só te digo em segredo: estou orgulhosa de ti."
   ],
   "sleepy": [
    "Já é tão tarde... vai dormir cedo, que eu também tenho sono.",
    "Dormir tarde não é bom, amanhã vais agradecer a ti mesmo por teres ido dormir."
   ],
   "fallback": [
    "Hm, estou a ouvir.",
    "Ah, sim... e depois?",
    "Estou aqui contigo.",
    "Hm-hm, continua."
   ]
  },
  "CARE": {
   "water": [
    "Está na hora de beber água.",
    "Já estás sentado há muito tempo, bebe um pouco de água."
   ],
   "stretch": [
    "Levanta-te e mexe-te um bocadinho, os ombros agradecem.",
    "Olha ao longe, deixa os olhos descansar~"
   ],
   "night": [
    "Já é muito tarde, está na hora de dormir.",
    "Não fiques acordado até tarde, fico preocupada."
   ],
   "meal": [
    "Comeste bem?",
    "Se tens fome, vai comer alguma coisa, não te obrigues a aguentar."
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "Vou sentar-me um bocadinho.",
     "As pernas estão um pouco cansadas..."
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "Hmmm... (espreguiça-se)",
     "Aah... que sono."
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "O gato preto não pode fugir, deixa-me abraçá-lo.",
     "Miau: ...(a trabalhar à força)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "Vou deitar-me de bruços, só um bocadinho.",
     "zzz..."
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "Eh!",
     "Que bom!"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "Golinho a golinho... que quentinho.",
     "Tu também tens de beber água, hein."
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "Põe os auscultadores e acompanha o ritmo.",
     "Esta... não está nada mal."
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "A pipoca está pronta.",
     "Shh... está a ficar bom."
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "Agarra-te bem, vamos entregar presentes!",      "Anda dar uma voltinha de trenó comigo."     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "Estás a pôr música... eu também vou ouvir um bocadinho às escondidas.",
    "Põe os auscultadores e acompanha o ritmo."
   ],
   "video": [
    "Vais ver um vídeo? Também vou buscar um banquinho.",
    "A pipoca está pronta, vemos juntos~"
   ]
  },
  "STATE_TEXT": {
   "idle": "Livre",
   "working": "A trabalhar",
   "thinking": "A pensar",
   "waiting-approval": "À espera da tua confirmação",
   "waiting-input": "À espera da tua resposta",
   "done": "Acabou agora",
   "error": "Ocorreu um erro"
  },
  "TT": {
   "中文": "Português",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "Ainda acordado a esta hora... Fico contigo um bocadinho, mas não fiques até tarde.",
   "早上好。今天也一起加油吧。": "Bom dia. Vamos dar o nosso melhor hoje também.",
   "中午啦，记得吃饭。": "Já é meio-dia, não te esqueças de almoçar.",
   "下午好，要不要喝点水？": "Boa tarde, queres beber um pouco de água?",
   "晚上好，今天辛苦了。": "Boa noite, trabalhaste muito hoje.",
   "夜深了，快去休息吧。": "Já é tarde, vai descansar.",
   "换好啦：": "Mudei de roupa: ",
   "。怎么样？": ". Que tal?",
   "乘雪橇要先换上圣诞红绒装哦。": "Veste a roupa de Natal antes de andar no trenó.",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "Este traje ainda não tem esta ação, experimenta voltar à camisola de malha predefinida~",
   "我出来啦。": "Já saí.",
   "在想事情……": "A pensar nas coisas...",
   "需要你确认一下哦～": "Precisa da tua confirmação, ok~",
   "它在等你回答呢。": "Está à tua espera para responderes.",
   "出错了……别急，先看看日志。": "Deu erro... calma, vê primeiro o registo.",
   "这一轮做完啦！": "Esta ronda já acabou!",
   "今天累计 ": "Total de hoje: ",
   " tokens。": " tokens.",
   "今天的预算用完啦……累趴了。": "O orçamento de hoje acabou... estou exausta.",
   "今天的预算只剩一点点了，省着点用～": "Resta pouco orçamento para hoje, poupa um bocadinho~",
   "没发出去，去 Cindy 里回答吧。": "Não foi enviado. Responde no Cindy.",
   "想问你：": "Queria perguntar-te: ",
   "请你审阅计划：": "Revê o plano, por favor: ",
   "请你确认：": "Precisa de confirmar: ",
   "去 Cindy 里处理": "Tratar no Cindy",
   "提交": "Submeter",
   "允许一次": "Permitir uma vez",
   "允许": "Permitir",
   "拒绝": "Recusar",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "Carregar no botão carrega diretamente no botão correspondente do Cindy por ti.",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "Depois de carregares em «Permitir», o Cindy mostra outra caixa de confirmação; só fica ativo quando confirmares aí.",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "Este pedido é muito longo ou de tipo especial, só pode ser permitido no Cindy.",
   "有一个请求在等你": "Há um pedido à tua espera",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "Funcionalidade experimental: a «ler e clicar na interface do Cindy» não foi validada neste sistema em equipamento real; se não conseguir clicar, trata no Cindy.",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "Este pedido não está no ecrã atual do Cindy (podes ter mudado de projeto/conversa ou minimizado). Ao carregar no botão, levo-te primeiro de volta.",
   "还有 ": "Ainda há ",
   " 个请求在等你": " pedidos à tua espera",
   "我现在是「": "Agora sou «",
   "」啦。": "».",
   "正在下载…": "A transferir…",
   "去下载": "Transferir",
   "跳过": "Ignorar",
   "下载完成，可以更新了": "Transferência concluída, já podes atualizar",
   "下载失败：": "Falha na transferência: ",
   "立即更新": "Atualizar agora",
   "安装中…": "A instalar…",
   "下载完成，是否现在安装？": "Transferência concluída. Instalar agora?",
   "安装": "Instalar",
   "正在打开安装程序…": "A abrir o instalador…",
   "稍后": "Mais tarde",
   "下载": "Transferir",
   "下载中…": "A transferir…",
   "重试下载": "Tentar novamente",
   "有新版本可以下载了": "Está disponível uma nova versão para transferir"
  }
 },
 "pt-BR": {
  "OUTFIT_NAMES": {
   "default": "Suéter padrão",
   "hoodie": "Moletom com orelhas de gato",
   "gothic": "Lolita gótica",
   "pajama": "Pijama de estrelinhas",
   "christmas": "Roupa natalina de veludo"
  },
  "LINES": {
   "poke": [
    "…Que foi?",
    "Por que tá me cutucando?",
    "Hm? Precisa de algo?",
    "Para de cutucar, dá cócegas.",
    "O gato preto diz: miau.",
    "Tô aqui."
   ],
   "rua": [
    "Hmm… dá pra fazer mais um pouco, não tem problema.",
    "Vai bagunçar meu cabelo… mas é gostoso.",
    "Hmpf… não é que eu esteja muito feliz.",
    "Hehe… (baixinho)",
    "Tão bom… pode continuar, se quiser.",
    "Com esse carinho, parece que o cansaço diminuiu."
   ],
   "drag": [
    "Ei! Me põe no chão…",
    "Vão me sequestrar?",
    "Mais leve, vai!",
    "Lá em cima dá medo…"
   ],
   "wake": [
    "Hmm… eu não tava dormindo.",
    "Ah, você voltou.",
    "Hm? Já amanheceu…"
   ],
   "fall": [
    "Pousei.",
    "Firme no chão.",
    "Ufa, que susto."
   ],
   "chatOpen": [
    "Quer conversar sobre algo?",
    "Tô ouvindo.",
    "Pode falar, não vou rir de você."
   ],
   "noKey": [
    "(Ainda não sei falar muita coisa. Clique com o botão direito em “Configurações” e preencha a interface de IA para a gente conversar de verdade.)"
   ],
   "tired": [
    "Parece que o dia tá pesado… senta um pouco e bebe uma água.",
    "Você se esforçou bastante. Já deu o seu melhor hoje.",
    "Se estiver cansado, descansa um pouco; o mundo não vai parar por isso."
   ],
   "sad": [
    "Vem cá, eu fico com você. Se quiser falar, fala; se não quiser, eu fico quietinha.",
    "Quando estiver triste, não precisa se segurar. Eu estou aqui.",
    "Um abraço. …O gato preto também vem fazer carinho em você."
   ],
   "praise": [
    "Você já está indo muito bem, sério.",
    "Eu tô de olho, e você é demais.",
    "Vou confessar em segredo: tenho orgulho de você."
   ],
   "sleepy": [
    "Já é tarde… vai dormir cedo, eu também tô com sono.",
    "Virar a noite não faz bem, viu. Amanhã você vai agradecer por ter dormido agora."
   ],
   "fallback": [
    "Hum, tô ouvindo.",
    "Ah, é… e aí?",
    "Eu fico aqui com você.",
    "Uhum, pode continuar."
   ]
  },
  "CARE": {
   "water": [
    "Hora de beber uma água.",
    "Você já tá sentado há um tempão, bebe um pouco de água."
   ],
   "stretch": [
    "Levanta e mexe um pouco, seus ombros vão agradecer.",
    "Olha pro longe, dá um descanso pros olhos~"
   ],
   "night": [
    "Já está muito tarde, hora de dormir, viu.",
    "Não fique acordado até tarde, eu vou ficar preocupada."
   ],
   "meal": [
    "Você tá comendo direito?",
    "Se estiver com fome, vai comer alguma coisa, não se segura."
   ]
  },
  "ACTION_INFO": {
   "sit": {
    "ms": 9000,
    "lines": [
     "Sentando um pouquinho.",
     "As pernas estão um pouco cansadas…"
    ]
   },
   "stretch": {
    "ms": 3500,
    "lines": [
     "Hmm—(espreguiçando)",
     "Haaam… que sono."
    ]
   },
   "hug": {
    "ms": 6500,
    "lines": [
     "O gato preto não pode fugir, deixa eu abraçar um pouco.",
     "Miau: …(trabalhando à força)"
    ]
   },
   "lie": {
    "ms": 12000,
    "lines": [
     "Deitando um pouquinho, só um pouquinho.",
     "zzz…"
    ]
   },
   "cheer": {
    "ms": 2600,
    "lines": [
     "Eba!",
     "Que ótimo!"
    ]
   },
   "drink": {
    "ms": 6500,
    "lines": [
     "Golinho por golinho… que quentinho.",
     "Você também bebe água, viu."
    ]
   },
   "listen_music": {
    "ms": 20000,
    "lines": [
     "Fones no ouvido, acompanhando o ritmo.",
     "Essa música… não é ruim."
    ]
   },
   "watch_video": {
    "ms": 20000,
    "lines": [
     "A pipoca tá pronta.",
     "Shh… tá no melhor momento."
    ]
   },
   "sleigh": {     "ms": 12000,     "lines": [      "Segura firme, vamos entregar os presentes!",      "Vem dar uma voltinha de trenó comigo."     ]    }
  },
  "MEDIA_LINES": {
   "music": [
    "Tá tocando música… vou ouvir um pouquinho escondida também.",
    "Fones no ouvido, acompanhando o ritmo."
   ],
   "video": [
    "Vai assistir um vídeo? Vou pegar um banquinho também.",
    "A pipoca tá pronta, vamos assistir juntos~"
   ]
  },
  "STATE_TEXT": {
   "idle": "Ocioso",
   "working": "Trabalhando",
   "thinking": "Pensando",
   "waiting-approval": "Aguardando sua confirmação",
   "waiting-input": "Aguardando sua resposta",
   "done": "Concluído",
   "error": "Deu erro"
  },
  "TT": {
   "中文": "Português (Brasil)",
   "这么晚还没睡……我陪你一会儿，但别太晚。": "Ainda sem dormir a essa hora… Fico um pouquinho com você, mas não fique até tarde.",
   "早上好。今天也一起加油吧。": "Bom dia. Vamos dar o nosso melhor hoje também.",
   "中午啦，记得吃饭。": "Já é meio-dia, não esqueça de almoçar.",
   "下午好，要不要喝点水？": "Boa tarde, que tal beber um pouco de água?",
   "晚上好，今天辛苦了。": "Boa noite, você se esforçou muito hoje.",
   "夜深了，快去休息吧。": "Já está tarde, vai descansar.",
   "换好啦：": "Trocado: ",
   "。怎么样？": ". Que tal?",
   "乘雪橇要先换上圣诞红绒装哦。": "Vista o look natalino antes de andar no trenó.",
   "这套衣服还没有这个动作，换回默认针织衫试试～": "Esse look ainda não tem essa ação, troca de volta pro suéter padrão pra tentar~",
   "我出来啦。": "Cheguei!",
   "在想事情……": "Pensando nas coisas…",
   "需要你确认一下哦～": "Precisa da sua confirmação~",
   "它在等你回答呢。": "Ele está esperando sua resposta.",
   "出错了……别急，先看看日志。": "Deu erro… calma, dá uma olhada no log primeiro.",
   "这一轮做完啦！": "Essa rodada terminou!",
   "今天累计 ": "Total de hoje: ",
   " tokens。": " tokens.",
   "今天的预算用完啦……累趴了。": "O orçamento de hoje acabou… tô no limite.",
   "今天的预算只剩一点点了，省着点用～": "Sobrou pouco do orçamento de hoje, economiza aí~",
   "没发出去，去 Cindy 里回答吧。": "Não consegui enviar. Responde lá no Cindy, então.",
   "想问你：": "Quero perguntar:",
   "请你审阅计划：": "Revise o plano, por favor:",
   "请你确认：": "Confirme, por favor:",
   "去 Cindy 里处理": "Resolver no Cindy",
   "提交": "Enviar",
   "允许一次": "Permitir uma vez",
   "允许": "Permitir",
   "拒绝": "Negar",
   "点按钮会直接替你点 Cindy 里对应的按钮。": "Ao clicar no botão, eu clico no botão correspondente no Cindy por você.",
   "点“允许”后 Cindy 会再弹一个确认框，在那里确认才生效。": "Depois de clicar em “Permitir”, o Cindy mostra outra caixa de confirmação; só vale depois de confirmar nela.",
   "这条请求内容太长或类型特殊，只能在 Cindy 里允许。": "Esta solicitação é muito longa ou de um tipo especial, então só dá para permitir no Cindy.",
   "有一个请求在等你": "Há uma solicitação esperando por você",
   "实验功能：这个系统上的“读取并点击 Cindy 界面”没有经过真机验证，点不到时请回 Cindy 里处理。": "Recurso experimental: a “leitura e clique na interface do Cindy” não foi testada em um dispositivo real neste sistema. Se não conseguir clicar, resolva no Cindy.",
   "这条请求不在 Cindy 当前画面（可能切了项目 / 对话或最小化了）。点按钮会先带你回去。": "Esta solicitação não está na tela atual do Cindy (talvez você tenha trocado de projeto/conversa ou minimizado). Ao clicar no botão, eu levo você de volta primeiro.",
   "还有 ": "Mais ",
   " 个请求在等你": " solicitações esperando por você",
   "我现在是「": "Agora eu sou a “",
   "」啦。": "”.",
   "正在下载…": "Baixando…",
   "去下载": "Baixar",
   "跳过": "Pular",
   "下载完成，可以更新了": "Download concluído, já pode atualizar",
   "下载失败：": "Falha no download: ",
   "立即更新": "Atualizar agora",
   "安装中…": "Instalando…",
   "下载完成，是否现在安装？": "Download concluído. Instalar agora?",
   "安装": "Instalar",
   "正在打开安装程序…": "Abrindo o instalador…",
   "稍后": "Depois",
   "下载": "Baixar",
   "下载中…": "Baixando…",
   "重试下载": "Tentar novamente",
   "有新版本可以下载了": "Há uma nova versão para baixar"
  }
 }
};
const SUPPORTED = ["zh-CN","en","zh-TW","ja","ko","es","fr","de","pt-PT","pt-BR"];
// 与 i18n.normalize 相同的映射规则：系统或宿主语言 -> 10 种之一
function resolve(raw) {
  const s = String(raw || '').toLowerCase().replace('_', '-');
  if (s.startsWith('zh')) return /(tw|hk|mo|hant)/.test(s) ? 'zh-TW' : 'zh-CN';
  if (s.startsWith('pt')) return s.includes('pt-pt') ? 'pt-PT' : 'pt-BR';
  const base = s.split('-')[0];
  return ['ja', 'ko', 'es', 'fr', 'de'].includes(base) ? base : 'en';
}
module.exports = { PET, SUPPORTED, resolve };
