// 多语言卡片识别自测：按钮名称使用 Cindy 各语言的界面文案（来自 card-labels.js），验证提问卡和命令确认卡都能认出。
const assert = require('assert');
const { parseCards } = require('../ui-cards.js');
const B = (d, n) => ({ d, t: 'Button', n }), T = (d, n) => ({ d, t: 'Text', n });

// 英文提问卡
const enQuestion = [
  T(20, 'Quick question'), B(19, 'Minimize question prompt'),
  T(19, 'Which plan should I use?'),
  B(19, 'Plan A Try this 1'), T(21, 'Plan A'), T(21, 'Try this'), T(20, '1'),
  B(19, 'Type something else… 2'), B(19, 'Start voice input'), B(19, 'Skip'),
];
const enQ = parseCards(enQuestion);
assert.equal(enQ.length, 1, 'English question card detected');
assert.equal(enQ[0].kind, 'question');

// 英文命令确认卡
const enPermission = [
  T(9, 'Confirm permission'), T(10, 'Run shell command: npm test'),
  B(10, 'Deny Esc'), T(11, 'Deny'), T(11, 'Esc'),
  B(10, 'Allow once Enter'), T(11, 'Allow once'), T(11, 'Enter'),
  B(10, 'Always allow'),
];
const enP = parseCards(enPermission);
assert.equal(enP.length, 1, 'English permission card detected');
assert.equal(enP[0].kind, 'permission');
assert.ok(enP[0].allowLabel.startsWith('Allow once'));

// 日语确认卡（允许一次 / 拒否）
const jaPermission = [
  T(9, 'ツール権限の確認'), T(10, 'ネットワークに接続します'),
  B(10, '拒否 Esc'), T(11, '拒否'), T(11, 'Esc'),
  B(10, '一度だけ許可 Enter'), T(11, '一度だけ許可'), T(11, 'Enter'),
];
const jaP = parseCards(jaPermission);
assert.equal(jaP.length, 1, 'Japanese permission card detected');

// 德语提问卡（Frage minimieren / Überspringen）
const deQuestion = [
  T(20, 'Kurze Frage'), B(19, 'Frage minimieren'),
  T(19, 'Welchen Plan soll ich nehmen?'),
  B(19, 'Plan A Probieren 1'), T(21, 'Plan A'), T(21, 'Probieren'), T(20, '1'),
  B(19, 'Etwas anderes eingeben… 2'), B(19, 'Spracheingabe starten'), B(19, 'Überspringen'),
];
assert.equal(parseCards(deQuestion).length, 1, 'German question card detected');

// 中文仍然可以识别
const zhPermission = [
  T(9, '确认权限'), T(10, '执行命令：npm test'),
  B(10, '拒绝 Esc'), T(11, '拒绝'), T(11, 'Esc'),
  B(10, '允许一次 Enter'), T(11, '允许一次'), T(11, 'Enter'),
];
assert.equal(parseCards(zhPermission).length, 1, 'Chinese permission card still detected');

console.log('多语言卡片识别自测通过');
