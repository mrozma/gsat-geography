// 合併 data/part*.json → data/cards.js，並檢查資料格式。
// 用法：node tools/build.js
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'data');

const chapters = [
  {id: 'skills', name: '地理技能', group: '地理技能', alias: ['GIS', '地圖', '遙測', '時區']},
  {id: 'landform', name: '地形', group: '自然地理', alias: ['板塊', '河流', '海岸', '冰河']},
  {id: 'climate', name: '氣候', group: '自然地理', alias: ['天氣', '柯本', '季風']},
  {id: 'hydro', name: '水文・土壤・生物', group: '自然地理', alias: ['水文', '土壤', '生物', '洋流', '植被']},
  {id: 'population', name: '人口', group: '人文地理', alias: []},
  {id: 'settlement', name: '聚落與都市', group: '人文地理', alias: ['聚落', '都市', '城市']},
  {id: 'industry', name: '產業', group: '人文地理', alias: ['農業', '工業', '服務業']},
  {id: 'global', name: '全球化與文化', group: '人文地理', alias: ['全球化', '文化', '永續']},
  {id: 'taiwan', name: '臺灣', group: '區域地理', alias: ['台灣']},
  {id: 'china', name: '中國', group: '區域地理', alias: []},
  {id: 'asia', name: '東南亞與南亞', group: '區域地理', alias: ['東南亞', '南亞', '印度']},
  {id: 'mena', name: '西亞北非與漠南非洲', group: '區域地理', alias: ['西亞', '北非', '非洲', '中東']},
  {id: 'europe', name: '歐洲與俄羅斯', group: '區域地理', alias: ['歐洲', '俄羅斯']},
  {id: 'americas', name: '北美與拉丁美洲', group: '區域地理', alias: ['北美', '美國', '拉丁美洲', '南美', '中南美']},
  {id: 'oceania', name: '大洋洲與兩極', group: '區域地理', alias: ['大洋洲', '澳洲', '紐西蘭', '南極', '北極', '兩極']},
];
const chIds = new Set(chapters.map(c => c.id));

const cards = [], questions = [], errors = [];
const parts = fs.readdirSync(dir).filter(f => /^part\d+\.json$/.test(f)).sort();
for (const f of parts) {
  const d = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  cards.push(...d.cards); questions.push(...d.questions);
}

const ids = new Set();
const dup = id => { if (ids.has(id)) errors.push('重複 id ' + id); ids.add(id); };
for (const c of cards) {
  dup(c.id);
  if (!chIds.has(c.ch)) errors.push(`${c.id} 章節錯誤 ${c.ch}`);
  if (!c.q || !c.a) errors.push(`${c.id} 缺正面或背面`);
}
const mcPos = [0, 0, 0, 0];
for (const q of questions) {
  dup(q.id);
  if (!chIds.has(q.ch)) errors.push(`${q.id} 章節錯誤 ${q.ch}`);
  if (!q.stem) errors.push(`${q.id} 缺題幹`);
  if (q.type === 'mc') {
    if (!Array.isArray(q.options) || q.options.length !== 4) errors.push(`${q.id} 選項不是 4 個`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3) errors.push(`${q.id} answer 超出範圍`);
    else mcPos[q.answer]++;
    if (new Set(q.options).size !== q.options.length) errors.push(`${q.id} 選項重複`);
  } else if (q.type === 'tf') {
    if (typeof q.answer !== 'boolean') errors.push(`${q.id} tf answer 非布林`);
  } else if (q.type === 'fill') {
    if (!Array.isArray(q.answer) || !q.answer.length) errors.push(`${q.id} fill answer 應為陣列`);
    if (!/_{2,}|（\s*）|\(\s*\)/.test(q.stem)) errors.push(`${q.id} fill 題幹缺空格`);
  } else if (q.type === 'match') {
    if (!Array.isArray(q.pairs) || q.pairs.length < 3) errors.push(`${q.id} match 配對不足`);
    else if (new Set(q.pairs.map(p => p[1])).size !== q.pairs.length) errors.push(`${q.id} match 右側重複`);
  } else errors.push(`${q.id} 未知題型 ${q.type}`);
}

console.log('章節統計（卡片/題目）：');
for (const c of chapters) {
  console.log(`  ${c.name.padEnd(10, '　')} ${cards.filter(x => x.ch === c.id).length} / ${questions.filter(x => x.ch === c.id).length}`);
}
console.log(`合計 ${cards.length} 張卡、${questions.length} 題；選擇題答案分布 A-D：${mcPos.join(' ')}`);
if (errors.length) { console.error('錯誤：\n' + errors.join('\n')); process.exit(1); }

const out = '// 自動產生：node tools/build.js（請勿手動編輯，改 data/part*.json）\nwindow.DATA = ' +
  JSON.stringify({chapters, cards, questions}) + ';\n';
fs.writeFileSync(path.join(dir, 'cards.js'), out);
console.log('已寫入 data/cards.js');
