'use strict';
// Cindy 界面按钮/文字的识别词表（提问卡、命令确认卡）。来源：Cindy 客户端各语言的界面文案。
// 按界面树里的“名称”判断：精确匹配（收起按钮）或前缀匹配（允许/拒绝/跳过等会带快捷键或计数的按钮）。
// 括号外的别名是 Cindy 某些语言包里出现过的缩略写法，一并识别。
const minimize = [
  '收起问题卡片', '收起問題卡片', '收问卡', '收問卡',                                   // zh-CN / zh-TW（含缩略）
  'Minimize question prompt', 'Minimizar pedido de resposta', 'Minimizar pergunta',  // en / pt-PT / pt-BR
  'Minimizar pregunta', 'Réduire la question', 'Frage minimieren',                   // es / fr / de
  '質問カードを折りたたむ', '질문 카드 접기',                                          // ja / ko
];
const customAnswer = [
  '输入其他回答', '輸入其他回答', '另书他答', '另書他答',
  'Type something else', 'Escreva outra coisa', 'Digite outra coisa', 'Escribe algo más',
  'Saisir autre chose', 'Etwas anderes eingeben', '別の回答を入力', '다른 답변 입력',
];
const voiceStart = [
  '开始语音输入', '開始語音輸入', '始语音输入', '始語音輸入',
  'Start voice input', 'Iniciar introdução por voz', 'Iniciar entrada por voz', 'Iniciar entrada de voz',
  'Démarrer la saisie vocale', 'Spracheingabe starten', '音声入力を開始', '음성 입력 시작',
];
const skip = [
  '跳过', '跳過', '略', '略過',
  'Skip', 'Ignorar', 'Pular', 'Omitir', 'Passer', 'Überspringen', 'スキップ', '건너뛰기',
];
const deny = [
  '拒绝', '拒絕', '拒', 'Deny', 'Recusar', 'Negar', 'Denegar', 'Refuser', 'Ablehnen', '拒否', '거부',
];
const allowOnce = [
  '允许一次', '允許一次', '许一次', '許一次',
  'Allow once', 'Permitir uma vez', 'Permitir una vez', 'Autoriser une fois', 'Einmal erlauben',
  '一度だけ許可', '한 번 허용',
];

const startsAny = (name, list) => typeof name === 'string' && list.some((p) => name.startsWith(p));
// 命令卡里的说明文字：排除按钮本身的文字（精确匹配），避免把按钮当成正文
const buttonWords = new Set([...deny, ...allowOnce, 'Esc', 'Enter']);

module.exports = {
  minimize, customAnswer, voiceStart, skip, deny, allowOnce,
  isMinimize: (n) => minimize.includes(n),
  startsAny,
  isButtonWord: (n) => buttonWords.has(n),
};
