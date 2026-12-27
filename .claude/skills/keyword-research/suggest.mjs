/**
 * Google の検索候補（サジェスト）を集める。
 *
 *   node .claude/skills/keyword-research/suggest.mjs "浮気調査" [--deep]
 *
 * 「キーワード + 空白」の候補を出す。--deep を付けると、後ろに「あ」〜「わ」と
 * 「a」〜「z」を足した候補も集める（約70回問い合わせるので時間がかかる）。
 * 候補の並びは Google 側の人気順だが、検索数そのものではない。
 */
const [seed, flag] = process.argv.slice(2);
if (!seed) {
  console.error('キーワードを指定してください');
  process.exit(1);
}

const KANA = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわ';
const ALPHA = 'abcdefghijklmnopqrstuvwxyz';
const suffixes = flag === '--deep' ? ['', ...KANA, ...ALPHA] : [''];

const fetchSuggest = async (q) => {
  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=ja&gl=jp&q=${encodeURIComponent(q)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${q}`);
  return (await res.json())[1];
};

const seen = new Set();
for (const s of suffixes) {
  try {
    for (const word of await fetchSuggest(`${seed} ${s}`)) {
      if (!seen.has(word)) {
        seen.add(word);
        console.log(word);
      }
    }
  } catch (e) {
    console.error(`取得できませんでした: ${e.message}`);
  }
  // 問い合わせが続きすぎないよう少し待つ
  await new Promise((r) => setTimeout(r, 300));
}
