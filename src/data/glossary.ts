/** Bilingual trading & mathematics glossary. English terms are kept as the market standard. */
import { L } from '../i18n/core';

export interface GlossaryEntry {
  term: string;
  tr: string; // Turkish rendering (often the English term is used in Turkish markets too)
  def: L;
  cat: 'rates' | 'fx' | 'derivatives' | 'risk' | 'microstructure' | 'math' | 'memory';
}

export const GLOSSARY: GlossaryEntry[] = [
  { term: 'Basis point (bp)', tr: 'Baz puan', cat: 'rates', def: L('One hundredth of a percent: 0.01% = 0.0001.', 'Yüzdenin yüzde biri: %0,01 = 0,0001.') },
  { term: 'Percentage point (pp)', tr: 'Yüzde puan', cat: 'math', def: L('Arithmetic difference between two percentages (4% → 5% is +1 pp, a 25% relative rise).', 'İki yüzde arasındaki aritmetik fark (%4 → %5 = +1 puan, %25 göreli artış).') },
  { term: 'Basis', tr: 'Baz', cat: 'derivatives', def: L('Futures price minus spot price (F − S); sometimes quoted the other way — always state the sign convention.', 'Vadeli fiyat eksi spot fiyat (F − S); bazen ters kote edilir — işaret konvansiyonunu her zaman belirtin.') },
  { term: 'Carry', tr: 'Taşıma (carry)', cat: 'fx', def: L('Return from holding a position over time: income received minus funding cost.', 'Bir pozisyonu zaman içinde tutmanın getirisi: alınan gelir eksi fonlama maliyeti.') },
  { term: 'Cost of carry', tr: 'Taşıma maliyeti', cat: 'derivatives', def: L('Financing cost minus income of holding the underlying; links futures to spot.', 'Dayanağı tutmanın fonlama maliyeti eksi geliri; vadeliyi spota bağlar.') },
  { term: 'Forward points', tr: 'Forward puanları', cat: 'fx', def: L('Forward minus spot expressed in pips.', 'Forward eksi spot, pip cinsinden.') },
  { term: 'Covered interest parity (CIP)', tr: 'Korunmalı faiz paritesi', cat: 'fx', def: L('No-arbitrage link between spot, forward and the two currencies’ interest rates.', 'Spot, forward ve iki para biriminin faizleri arasındaki arbitrajsızlık bağı.') },
  { term: 'FX swap', tr: 'Döviz swap', cat: 'fx', def: L('Simultaneous spot and forward FX transactions in opposite directions; economically a collateralised loan.', 'Ters yönlü eşzamanlı spot ve forward döviz işlemi; ekonomik olarak teminatlı borçlanma.') },
  { term: 'Cross-currency basis', tr: 'Çapraz kur bazı', cat: 'fx', def: L('Deviation of FX-implied rates from CIP, quoted as a spread on one leg of a cross-currency swap.', 'Döviz zımni faizlerin KFP’den sapması; çapraz para swap’ının bir bacağına spread olarak kote edilir.') },
  { term: 'Implied yield / implied funding', tr: 'Zımni getiri / zımni fonlama', cat: 'derivatives', def: L('Annualised return implied by a futures or forward price versus spot; state linear, compound or continuous.', 'Vadeli veya forward fiyatın spota göre ima ettiği yıllık getiri; doğrusal, bileşik veya sürekli olduğunu belirtin.') },
  { term: 'Contract multiplier', tr: 'Kontrat çarpanı', cat: 'derivatives', def: L('Currency value of one point of a futures/option price; take it from the exchange’s contract specification.', 'Vadeli/opsiyon fiyatının bir puanının parasal değeri; borsanın kontrat spesifikasyonundan alın.') },
  { term: 'Tick size', tr: 'Fiyat adımı', cat: 'microstructure', def: L('Minimum price increment of an instrument.', 'Bir aracın minimum fiyat adımı.') },
  { term: 'Tick value', tr: 'Adım değeri', cat: 'microstructure', def: L('Tick size × multiplier — the P&L of a one-tick move per contract.', 'Fiyat adımı × çarpan — kontrat başına bir adımlık hareketin K/Z’si.') },
  { term: 'Bid / ask (offer)', tr: 'Alış / satış', cat: 'microstructure', def: L('Best price a buyer will pay / a seller will accept.', 'Alıcının ödeyeceği / satıcının kabul edeceği en iyi fiyat.') },
  { term: 'Spread', tr: 'Spread (fark)', cat: 'microstructure', def: L('Ask minus bid; the market maker’s compensation for providing liquidity and bearing risk.', 'Satış eksi alış; piyasa yapıcının likidite sağlama ve risk taşıma karşılığı.') },
  { term: 'Adverse selection', tr: 'Ters seçilim', cat: 'microstructure', def: L('Losses from trading with better-informed counterparties.', 'Daha iyi bilgilendirilmiş karşı taraflarla işlemden doğan kayıplar.') },
  { term: 'Inventory risk', tr: 'Envanter riski', cat: 'microstructure', def: L('Risk of price moves against positions a market maker accumulates.', 'Piyasa yapıcının biriktirdiği pozisyonlara karşı fiyat hareketi riski.') },
  { term: 'Skew (quote skew)', tr: 'Kota kaydırma', cat: 'microstructure', def: L('Shifting both bid and ask to encourage trades that reduce inventory.', 'Envanteri azaltacak işlemleri teşvik etmek için alış ve satışı birlikte kaydırmak.') },
  { term: 'Slippage', tr: 'Kayma', cat: 'microstructure', def: L('Difference between expected and executed price.', 'Beklenen ve gerçekleşen fiyat arasındaki fark.') },
  { term: 'Delta', tr: 'Delta', cat: 'derivatives', def: L('Sensitivity of option value to the underlying price.', 'Opsiyon değerinin dayanak fiyata duyarlılığı.') },
  { term: 'Gamma', tr: 'Gama', cat: 'derivatives', def: L('Rate of change of delta with the underlying.', 'Deltanın dayanakla değişim hızı.') },
  { term: 'Vega', tr: 'Vega', cat: 'derivatives', def: L('Sensitivity of option value to implied volatility.', 'Opsiyon değerinin zımni volatiliteye duyarlılığı.') },
  { term: 'Theta', tr: 'Teta', cat: 'derivatives', def: L('Time decay of option value.', 'Opsiyon değerinin zamanla erimesi.') },
  { term: 'Implied volatility', tr: 'Zımni volatilite', cat: 'derivatives', def: L('Volatility that makes a model price equal the market price.', 'Model fiyatını piyasa fiyatına eşitleyen volatilite.') },
  { term: 'Put–call parity', tr: 'Alım–satım paritesi', cat: 'derivatives', def: L('C − P = forward value; model-free relation for European options.', 'C − P = forward değeri; Avrupa tipi opsiyonlar için modelden bağımsız ilişki.') },
  { term: 'Duration', tr: 'Durasyon', cat: 'rates', def: L('Weighted-average time of cash flows (Macaulay) or % price sensitivity to yield (modified).', 'Nakit akışlarının ağırlıklı ortalama süresi (Macaulay) veya getiriye % fiyat duyarlılığı (modifiye).') },
  { term: 'Convexity', tr: 'Konvekslik', cat: 'rates', def: L('Curvature of the price–yield relationship.', 'Fiyat–getiri ilişkisinin eğriliği.') },
  { term: 'DV01 / PV01', tr: 'DV01 / PV01', cat: 'rates', def: L('Value change for a one-basis-point move in yield.', 'Getiride bir baz puanlık hareketin değer değişimi.') },
  { term: 'Day-count convention', tr: 'Gün sayım konvansiyonu', cat: 'rates', def: L('Rule for year fractions (ACT/360, ACT/365, 30/360…). Always confirm per instrument.', 'Yıl kesri kuralı (ACT/360, ACT/365, 30/360…). Her araç için teyit edin.') },
  { term: 'Value at Risk (VaR)', tr: 'Riske Maruz Değer (RMD)', cat: 'risk', def: L('Loss threshold not exceeded with a given confidence over a horizon.', 'Belirli bir ufukta, belirli güvenle aşılmayan kayıp eşiği.') },
  { term: 'Expected Shortfall (ES)', tr: 'Beklenen Kayıp', cat: 'risk', def: L('Average loss beyond the VaR threshold.', 'RMD eşiğinin ötesindeki ortalama kayıp.') },
  { term: 'Kelly criterion', tr: 'Kelly kriteri', cat: 'risk', def: L('Bet size maximising expected log wealth.', 'Beklenen log serveti maksimize eden bahis büyüklüğü.') },
  { term: 'Margin', tr: 'Teminat', cat: 'risk', def: L('Collateral posted against a leveraged or derivative position.', 'Kaldıraçlı veya türev pozisyon karşılığı yatırılan teminat.') },
  { term: 'Expected value', tr: 'Beklenen değer', cat: 'math', def: L('Probability-weighted average outcome.', 'Olasılık ağırlıklı ortalama sonuç.') },
  { term: 'Conditional probability', tr: 'Koşullu olasılık', cat: 'math', def: L('P(A|B) = P(A∩B)/P(B).', 'P(A|B) = P(A∩B)/P(B).') },
  { term: 'Retrievability (FSRS)', tr: 'Geri çağrılabilirlik', cat: 'memory', def: L('Predicted probability you can recall a card right now.', 'Bir kartı şu anda hatırlayabilme olasılığı tahmini.') },
  { term: 'Stability (FSRS)', tr: 'Kararlılık', cat: 'memory', def: L('Days until retrievability decays to 90%.', 'Geri çağrılabilirliğin %90’a düşmesine kadar geçen gün.') },
  { term: 'Method of loci', tr: 'Loci yöntemi', cat: 'memory', def: L('Placing images along a familiar route to remember items in order.', 'Öğeleri sırayla hatırlamak için tanıdık bir güzergâha imge yerleştirmek.') },
];
