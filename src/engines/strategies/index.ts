/**
 * Strategy library + personal recommendations.
 * Every game has 3 strategies (basic → intermediate → advanced). Sessions played while a strategy is in
 * focus are tagged (store.withStrategy), so its effect is measured from the player's own data.
 */
import { L, Lf, type L as LT } from '../../i18n/core';
import type { SessionRecord } from '../../core/store';
import { MEMORY_STRATEGIES } from './memory';
import { GAME_STRATEGIES } from './games';
import { strategyKey } from './keys';
import type { Strategy, Tier } from './types';

export { strategyKey } from './keys';
export type { Strategy, Tier } from './types';

export const STRATEGIES: Record<string, Strategy[]> = { ...MEMORY_STRATEGIES, ...GAME_STRATEGIES };
export const TIER_NAME: Record<Tier, LT> = { 1: L('Basic', 'Temel'), 2: L('Intermediate', 'Orta'), 3: L('Advanced', 'İleri') };

export const strategiesFor = (key: string): Strategy[] => STRATEGIES[key] ?? [];
export const findStrategy = (key: string, id: string | undefined) => strategiesFor(key).find((s) => s.id === id);

export type StrategyStatus = 'learning' | 'mastered';
export interface StrategyState { focus?: string; status?: Record<string, StrategyStatus> }

const acc = (s: SessionRecord) => (s.items.length ? s.items.filter((i) => i.correct).length / s.items.length : 0);
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const pct = (x: number) => Math.round(x * 100);

export function sessionsFor(key: string, sessions: SessionRecord[]): SessionRecord[] {
  return sessions.filter((s) => s.status !== 'active' && s.items.length > 0 && strategyKey(s.module, s.game) === key).sort((a, b) => a.startedAt - b.startedAt);
}

export interface StrategyStat { n: number; acc: number; baseline: number; baselineN: number }
/** Accuracy of sessions played with this strategy in focus vs sessions with no strategy in focus. */
export function strategyStat(key: string, id: string, sessions: SessionRecord[]): StrategyStat {
  const all = sessionsFor(key, sessions);
  const w = all.filter((s) => s.extra?.strategy === id).map(acc);
  const b = all.filter((s) => !s.extra?.strategy).map(acc);
  return { n: w.length, acc: mean(w), baseline: mean(b), baselineN: b.length };
}

/** First strategy that is not mastered, lowest tier first. */
export function nextStrategy(key: string, st: StrategyState = {}): Strategy | undefined {
  return strategiesFor(key).find((s) => st.status?.[s.id] !== 'mastered');
}

/** Automatic mastery rule: ≥ 5 sessions with the strategy in focus at ≥ 85 % accuracy. */
export const masteryReady = (stat: StrategyStat) => stat.n >= 5 && stat.acc >= 0.85;

// ---- pattern detectors on the player's own items
function sequencePattern(ss: SessionRecord[]): LT | null {
  let first = 0, firstN = 0, last = 0, lastN = 0, mid = 0, midN = 0;
  for (const s of ss) for (const it of s.items) {
    if (it.category !== 'sequence' || !it.answer) continue;
    const a = it.answer.replace(/\s/g, ''), g = (it.given ?? '').replace(/\s/g, '');
    const n = a.length; if (n < 6) continue;
    for (let i = 0; i < n; i++) {
      const ok = g[i] === a[i] ? 1 : 0;
      if (i < n / 3) { first += ok; firstN++; } else if (i >= (2 * n) / 3) { last += ok; lastN++; } else { mid += ok; midN++; }
    }
  }
  if (firstN < 12) return null;
  const f = first / firstN, m = mid / Math.max(1, midN), e = last / Math.max(1, lastN);
  if (e < f - 0.15 && e <= m) return Lf('Your errors pile up at the end of the sequence (start {0}%, end {1}%): close chunks earlier and rehearse from the start after every chunk.', 'Hatalarınız dizinin sonunda birikiyor (baş %{0}, son %{1}): grupları daha erken kapatın ve her gruptan sonra baştan tekrar edin.', pct(f), pct(e));
  if (m < f - 0.15 && m < e) return Lf('The middle of the sequence is weakest (start {0}%, middle {1}%, end {2}%): the start and the end are naturally easier — give the middle its own places on a route.', 'Dizinin ortası en zayıf (baş %{0}, orta %{1}, son %{2}): baş ve son doğal olarak daha kolaydır — ortaya rotada kendi yerlerini verin.', pct(f), pct(m), pct(e));
  return null;
}

function bookPattern(ss: SessionRecord[]): LT | null {
  const items = ss.flatMap((s) => s.items).filter((i) => i.category === 'data');
  if (items.length < 12) return null;
  const rate = (re: RegExp) => { const xs = items.filter((i) => re.test(i.prompt.toLowerCase())); return { n: xs.length, a: xs.length ? xs.filter((i) => i.correct).length / xs.length : 1 }; };
  const size = rate(/size|qty|miktar|adet/), price = rate(/price|fiyat|bid$|ask$|mid|orta|spread|makas/);
  const bid = rate(/bid|alış/), ask = rate(/ask|satış/);
  if (size.n >= 6 && price.n >= 6 && size.a < price.a - 0.15) return Lf('Sizes are your weak spot ({0}% vs prices {1}%): store sizes as one number string per side (strategy “Sizes as two number strings”).', 'Zayıf noktanız miktarlar (%{0}, fiyatlar %{1}): miktarları taraf başına tek sayı dizisi olarak tutun (“Miktarları iki sayı dizisi olarak tut” stratejisi).', pct(size.a), pct(price.a));
  if (bid.n >= 6 && ask.n >= 6 && Math.abs(bid.a - ask.a) > 0.15) return Lf('One side is weaker (bid {0}%, ask {1}%): say the side first every time you encode a number.', 'Bir taraf daha zayıf (alış %{0}, satış %{1}): her sayıyı kodlarken önce tarafı söyleyin.', pct(bid.a), pct(ask.a));
  return null;
}

function levelPattern(ss: SessionRecord[]): LT | null {
  const by = new Map<number, number[]>();
  // memory items carry the list length as difficulty, so the session level is used there
  for (const s of ss.slice(-10)) for (const it of s.items) { const d = s.module === 'memory' ? s.levels?.[0] : it.difficulty; if (!d || d > 20) continue; by.set(d, [...(by.get(d) ?? []), it.correct ? 1 : 0]); }
  const lv = [...by.entries()].filter(([, v]) => v.length >= 5).sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < lv.length; i++) {
    const prev = mean(lv[i - 1][1]), cur = mean(lv[i][1]);
    if (prev >= 0.8 && cur < 0.6) return Lf('Accuracy drops between level {0} ({1}%) and level {2} ({3}%): that step is your current edge — practise level {0}–{2} with the intermediate strategy.', 'Doğruluk seviye {0} (%{1}) ile seviye {2} (%{3}) arasında düşüyor: şu anki sınırınız bu adım — seviye {0}–{2} arasında orta stratejiyle çalışın.', lv[i - 1][0], pct(prev), lv[i][0], pct(cur));
  }
  return null;
}

/** Personal recommendations for one game, from the player's own sessions (most useful first, ≤ 6). */
export function recommend(key: string, sessions: SessionRecord[], st: StrategyState = {}, now = Date.now()): LT[] {
  const list = strategiesFor(key);
  if (!list.length) return [];
  const ss = sessionsFor(key, sessions);
  const out: LT[] = [];
  const nx = nextStrategy(key, st);
  const focus = findStrategy(key, st.focus);
  if (!ss.length) {
    out.push({ en: `New game: start with the basic strategy “${list[0].name.en}” — read its steps, then play a few rounds at low levels; the level rises by itself.`, tr: `Yeni oyun: temel strateji “${list[0].name.tr}” ile başlayın — adımlarını okuyun, sonra düşük seviyede birkaç tur oynayın; seviye kendiliğinden yükselir.` });
    return out;
  }
  const recent = ss.slice(-5).map(acc), before = ss.slice(-10, -5).map(acc);
  const r = mean(recent);
  if (!focus && nx) out.push({ en: `Choose a focus strategy — suggested: “${nx.name.en}” (${TIER_NAME[nx.tier].en.toLowerCase()}). Focused practice on one method is what makes it automatic.`, tr: `Bir odak stratejisi seçin — öneri: “${nx.name.tr}” (${TIER_NAME[nx.tier].tr.toLowerCase()}). Tek bir yönteme odaklı çalışmak onu otomatik hale getirir.` });
  if (focus) {
    const stat = strategyStat(key, focus.id, sessions);
    if (stat.n >= 3 && Number.isFinite(stat.baseline) && stat.baselineN >= 3) {
      const d = stat.acc - stat.baseline;
      out.push(d >= 0.05
        ? { en: `“${focus.name.en}” is working: ${pct(stat.acc)}% with it vs ${pct(stat.baseline)}% without (${stat.n} sessions).`, tr: `“${focus.name.tr}” işe yarıyor: onunla %${pct(stat.acc)}, onsuz %${pct(stat.baseline)} (${stat.n} oturum).` }
        : d <= -0.05
          ? { en: `With “${focus.name.en}” you are at ${pct(stat.acc)}% vs ${pct(stat.baseline)}% before — normal while a new method settles; keep it for 5–10 sessions before judging.`, tr: `“${focus.name.tr}” ile %${pct(stat.acc)}, öncesinde %${pct(stat.baseline)} — yeni bir yöntem otururken normaldir; karar vermeden önce 5–10 oturum sürdürün.` }
          : { en: `“${focus.name.en}”: ${pct(stat.acc)}% over ${stat.n} sessions, about the same as without it.`, tr: `“${focus.name.tr}”: ${stat.n} oturumda %${pct(stat.acc)}, onsuz haliyle aşağı yukarı aynı.` });
    }
    if (masteryReady(stat) && st.status?.[focus.id] !== 'mastered') {
      const after = strategiesFor(key).find((s) => s.tier > focus.tier && st.status?.[s.id] !== 'mastered');
      out.push({ en: `You meet the mastery rule for “${focus.name.en}” (≥ 5 sessions at ≥ 85%). Mark it mastered${after ? ` and move on to “${after.name.en}”` : ''}.`, tr: `“${focus.name.tr}” için ustalık kuralını sağlıyorsunuz (≥ 5 oturum, ≥ %85). Ustalaştım olarak işaretleyin${after ? ` ve “${after.name.tr}” stratejisine geçin` : ''}.` });
    }
  }
  if (Number.isFinite(r)) {
    if (r < 0.6) out.push({ en: `Recent accuracy is ${pct(r)}%: go back to the basic strategy and let the automatic level settle lower for a while — accuracy first, speed later.`, tr: `Son doğruluk %${pct(r)}: temel stratejiye dönün ve otomatik seviyenin bir süre daha aşağıda oturmasına izin verin — önce doğruluk, sonra hız.` });
    else if (r >= 0.9 && focus && focus.tier < 3) {
      const up = strategiesFor(key).find((s) => s.tier === focus.tier + 1);
      if (up) out.push({ en: `Recent accuracy ${pct(r)}%: ready for the ${TIER_NAME[up.tier].en.toLowerCase()} strategy “${up.name.en}”.`, tr: `Son doğruluk %${pct(r)}: ${TIER_NAME[up.tier].tr.toLowerCase()} strateji “${up.name.tr}” için hazırsınız.` });
    }
  }
  if (before.length >= 3 && recent.length >= 3) {
    const d = mean(recent) - mean(before);
    if (d >= 0.08) out.push(Lf('Trend up: last 5 sessions {0}% vs the 5 before {1}%.', 'Yükseliş: son 5 oturum %{0}, önceki 5 %{1}.', pct(mean(recent)), pct(mean(before))));
    else if (d <= -0.08) out.push(Lf('Trend down: last 5 sessions {0}% vs the 5 before {1}% — shorter sessions, and review the strategy cards before playing.', 'Düşüş: son 5 oturum %{0}, önceki 5 %{1} — daha kısa oturumlar ve oynamadan önce strateji kartlarını tekrar edin.', pct(mean(recent)), pct(mean(before))));
  }
  const pat = sequencePattern(ss.slice(-8)) ?? (key === 'orderbook' || key === 'watchlist' ? bookPattern(ss.slice(-8)) : null) ?? levelPattern(ss);
  if (pat) out.push(pat);
  const days = (now - ss[ss.length - 1].startedAt) / 86_400_000;
  if (days >= 4) out.push(Lf('Last played {0} days ago: review the strategy cards in Due Reviews, then a short session — spaced practice is what makes skills last.', 'Son oyun {0} gün önce: Vadesi Gelen Tekrarlar’da strateji kartlarını gözden geçirin, sonra kısa bir oturum — kalıcılığı aralıklı pratik sağlar.', Math.floor(days)));
  return out.slice(0, 6);
}

/** SRS card for a strategy (deck “strategies”, de-duplicated by source). */
export function strategyCard(key: string, s: Strategy, gameName: LT): { front: LT; back: LT; source: string } {
  const steps = (lang: 'en' | 'tr') => s.steps.map((x, i) => `${i + 1}. ${x[lang]}`).join('\n');
  return {
    source: `strat:${key}:${s.id}`,
    front: { en: `${gameName.en} — strategy “${s.name.en}”: how does it work?`, tr: `${gameName.tr} — “${s.name.tr}” stratejisi: nasıl uygulanır?` },
    back: { en: `${s.idea.en}\n${steps('en')}\nExample: ${s.example.en}\nAvoid: ${s.pitfall.en}`, tr: `${s.idea.tr}\n${steps('tr')}\nÖrnek: ${s.example.tr}\nKaçının: ${s.pitfall.tr}` },
  };
}
