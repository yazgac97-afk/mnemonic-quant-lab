/** "What you must know" — annualisation, FX carry, futures, indices, options, structures, volatility, bonds, risk */
import { L } from '../../i18n/core';
import type { Sheet } from './types';

const R = String.raw;
const l = (en: string, tr: string) => L(en, tr);

export const SHEETS_FINANCE: Sheet[] = [
  {
    id: 'annual',
    tricks: [
      l('Always say which convention: simple, compound or continuous — never swap one silently.', 'Her zaman hangi konvansiyonu söyle: basit, bileşik ya da sürekli — birini sessizce diğerine çevirme.'),
      l('Day counts matter: TRY money markets use ACT/365, USD and EUR money markets ACT/360.', 'Gün sayımı önemli: TRY para piyasası ACT/365, USD ve EUR para piyasası ACT/360 kullanır.'),
      l('Compare rates only after converting them to the same convention.', 'Oranları ancak aynı konvansiyona çevirdikten sonra karşılaştır.'),
    ],
    mental: [
      { tex: R`r_{\text{eff}} \approx r + \frac{r^2}{2}`, what: l('Continuous/simple → effective, for small rates.', 'Küçük oranlarda sürekli/basit → efektif.') },
      { tex: R`r_c = \ln(1 + r_{\text{eff}})`, what: l('Effective → continuous.', 'Efektif → sürekli.') },
      { tex: R`\text{monthly} \times 12 < \text{effective}`, what: l('Compounding makes the effective rate higher.', 'Bileşiklik efektif oranı yükseltir.') },
    ],
    formulas: [
      { tex: R`r_{\text{eff}} = \left(1 + \frac{r}{m}\right)^m - 1`, what: l(R`Nominal $r$ compounded $m$ times a year.`, R`Yılda $m$ kez bileşiklenen nominal $r$.`) },
      { tex: R`r_{\text{eff}} = (1 + r_s\,\tau)^{1/\tau} - 1`, what: l(R`Simple rate $r_s$ over period $\tau$ (years), rolled over.`, R`$\tau$ (yıl) dönemlik basit oran $r_s$, yenilenerek.`) },
      { tex: R`\tau = \frac{\text{days}}{365} \text{ or } \frac{\text{days}}{360}`, what: l('Year fraction by day-count convention.', 'Gün sayımı konvansiyonuna göre yıl kesri.') },
    ],
    examples: [
      { q: l('45% simple for 90 days (ACT/365). Effective annual rate?', '90 gün için %45 basit (ACT/365). Efektif yıllık oran?'), steps: [l(R`$\tau = \frac{90}{365}$, period return $0.45 \cdot \tau = {{0.45*90/365:5}}$`, R`$\tau = \frac{90}{365}$, dönem getirisi $0{,}45 \cdot \tau = {{0.45*90/365:5}}$`), l(R`$(1 + {{0.45*90/365:5}})^{365/90} - 1$`, R`$(1 + {{0.45*90/365:5}})^{365/90} - 1$`)], answer: l(R`{{(1+0.45*90/365)^(365/90)-1:%}}%`, R`%{{(1+0.45*90/365)^(365/90)-1:%}}`) },
      { q: l('Effective 50%. Continuous rate?', 'Efektif %50. Sürekli oran?'), steps: [l(R`$\ln(1.5)$`, R`$\ln(1{,}5)$`)], answer: l(R`{{ln(1.5):%}}%`, R`%{{ln(1.5):%}}`) },
    ],
    mistakes: [
      l('Comparing a simple 3-month rate with an effective annual rate directly.', 'Basit 3 aylık oranı efektif yıllık oranla doğrudan karşılaştırmak.'),
      l('Using 360 days for a TRY rate (or 365 for USD money markets).', 'TRY oranı için 360 gün (ya da USD para piyasası için 365) kullanmak.'),
    ],
  },
  {
    id: 'fxcarry',
    tricks: [
      l('Covered interest parity: the forward is set by the two interest rates, not by a view.', 'Korumalı faiz paritesi: forward bir görüşle değil, iki faiz oranıyla belirlenir.'),
      l('USDTRY: USD is the base, TRY the quote — the TRY rate goes in the numerator.', 'USDTRY: USD baz, TRY karşıt para — TRY faizi kesrin payına yazılır.'),
      l('Swap points = forward − spot; positive when the quote currency rate is higher.', 'Swap puanı = forward − spot; karşıt paranın faizi yüksekse pozitiftir.'),
    ],
    mental: [
      { tex: R`\frac{F - S}{S} \approx (r_d - r_f)\,\tau`, what: l('Forward premium ≈ rate differential × time.', 'Forward primi ≈ faiz farkı × süre.') },
      { tex: R`\text{carry} = r_{\text{high}} - r_{\text{low}} - \text{FX move}`, what: l('What a carry trade earns.', 'Bir carry işleminin kazancı.') },
      { tex: R`\tau_{TRY} = \tfrac{d}{365},\ \tau_{USD} = \tfrac{d}{360}`, what: l('Day counts of each leg.', 'Her bacağın gün sayımı.') },
    ],
    formulas: [
      { tex: R`F = S\,\frac{1 + r_d\,\tau_d}{1 + r_f\,\tau_f}`, what: l(R`$r_d$ quote (domestic) rate, $r_f$ base (foreign) rate.`, R`$r_d$ karşıt (yerli) para faizi, $r_f$ baz (yabancı) para faizi.`) },
      { tex: R`r_d = \frac{\frac{F}{S}(1 + r_f\,\tau_f) - 1}{\tau_d}`, what: l('Implied domestic rate from the forward.', 'Forward’dan ima edilen yerli faiz.') },
      { tex: R`\text{pip value} = \text{notional} \times 0.0001`, what: l('For a 4-decimal pair.', '4 ondalıklı parite için.') },
    ],
    examples: [
      { q: l('USDTRY spot 32.50, TRY 45%, USD 5%, 90 days. Forward?', 'USDTRY spot 32,50, TRY %45, USD %5, 90 gün. Forward?'), steps: [l(R`$F = 32.5\,\frac{1 + 0.45\cdot\frac{90}{365}}{1 + 0.05\cdot\frac{90}{360}}$`, R`$F = 32{,}5\,\frac{1 + 0{,}45\cdot\frac{90}{365}}{1 + 0{,}05\cdot\frac{90}{360}}$`)], answer: l(R`{{32.5*(1+0.45*90/365)/(1+0.05*90/360):4}} (swap points {{32.5*(1+0.45*90/365)/(1+0.05*90/360)-32.5:4}})`, R`{{32.5*(1+0.45*90/365)/(1+0.05*90/360):4}} (swap puanı {{32.5*(1+0.45*90/365)/(1+0.05*90/360)-32.5:4}})`) },
      { q: l('Spot 32.50, 90-day forward 35.80, USD 5%. Implied TRY rate?', 'Spot 32,50, 90 günlük forward 35,80, USD %5. İma edilen TRY faizi?'), steps: [l(R`$\frac{35.8}{32.5}(1 + 0.05\cdot\frac{90}{360}) - 1 = {{35.8/32.5*(1+0.05*90/360)-1:5}}$`, R`$\frac{35{,}8}{32{,}5}(1 + 0{,}05\cdot\frac{90}{360}) - 1 = {{35.8/32.5*(1+0.05*90/360)-1:5}}$`), l(R`Divide by $\frac{90}{365}$`, R`$\frac{90}{365}$’e böl`)], answer: l(R`{{(35.8/32.5*(1+0.05*90/360)-1)/(90/365):%}}% (simple, ACT/365)`, R`%{{(35.8/32.5*(1+0.05*90/360)-1)/(90/365):%}} (basit, ACT/365)`) },
    ],
    mistakes: [
      l('Putting the base-currency rate in the numerator.', 'Baz para faizini paya koymak.'),
      l('Using the same day count for both legs.', 'İki bacakta aynı gün sayımını kullanmak.'),
    ],
  },
  {
    id: 'futures',
    tricks: [
      l('Fair futures = spot carried at the funding rate, minus the dividends you would have received.', 'Adil vadeli = fonlama oranıyla taşınan spot, eksi alınacak temettüler.'),
      l('Basis = futures − spot; it converges to zero at expiry.', 'Baz = vadeli − spot; vade sonunda sıfıra yakınsar.'),
      l('Implied repo from the futures price tells you the funding rate the market is paying.', 'Vadeli fiyattan ima edilen repo, piyasanın ödediği fonlama oranını söyler.'),
    ],
    mental: [
      { tex: R`F \approx S\,(1 + r\tau) - D`, what: l('Simple cost of carry with a dividend D before expiry.', 'Vade öncesi D temettülü basit taşıma maliyeti.') },
      { tex: R`\text{basis} \approx S\,r\,\tau - D`, what: l('What the basis should be.', 'Bazın ne olması gerektiği.') },
      { tex: R`F > \text{fair} \Rightarrow \text{sell } F,\ \text{buy } S`, what: l('Cash-and-carry arbitrage.', 'Nakit-taşıma arbitrajı.') },
    ],
    formulas: [
      { tex: R`F = (S - PV(D))\,(1 + r\,\tau)`, what: l('Fair futures with discrete dividends (simple rate).', 'Kesikli temettülü adil vadeli (basit oran).') },
      { tex: R`r_{\text{impl}} = \left(\frac{F + D}{S} - 1\right)\frac{1}{\tau}`, what: l('Implied repo (dividend paid at expiry, simple).', 'İma edilen repo (temettü vadede, basit).') },
      { tex: R`\text{P\&L} = (F_{\text{exit}} - F_{\text{entry}}) \times \text{multiplier} \times \text{contracts}`, what: l('Futures profit and loss.', 'Vadeli kâr/zarar.') },
    ],
    examples: [
      { q: l('Spot 100, rate 40% (ACT/365), 60 days, no dividend. Fair futures?', 'Spot 100, faiz %40 (ACT/365), 60 gün, temettü yok. Adil vadeli?'), steps: [l(R`$100\,(1 + 0.40\cdot\frac{60}{365})$`, R`$100\,(1 + 0{,}40\cdot\frac{60}{365})$`)], answer: l(R`{{100*(1+0.40*60/365):3}}`, R`{{100*(1+0.40*60/365):3}}`) },
      { q: l('Spot 100, futures 105, 60 days, no dividend. Implied repo?', 'Spot 100, vadeli 105, 60 gün, temettü yok. İma edilen repo?'), steps: [l(R`$\left(\frac{105}{100} - 1\right)\frac{365}{60}$`, R`$\left(\frac{105}{100} - 1\right)\frac{365}{60}$`)], answer: l(R`{{(105/100-1)*365/60:%}}%`, R`%{{(105/100-1)*365/60:%}}`) },
    ],
    mistakes: [
      l('Forgetting the dividend: the futures looks “cheap” but is fairly priced.', 'Temettüyü unutmak: vadeli “ucuz” görünür ama adil fiyatlıdır.'),
      l('Ignoring the contract multiplier in P&L.', 'K/Z’de kontrat çarpanını yok saymak.'),
    ],
  },
  {
    id: 'indexlab',
    tricks: [
      l('The divisor changes at every corporate action so that the index level does not jump.', 'Endeksin seviyesi sıçramasın diye bölen her şirket olayında değişir.'),
      l('A stock’s weight = its market value ÷ total market value of the index.', 'Bir hissenin ağırlığı = piyasa değeri ÷ endeksin toplam piyasa değeri.'),
      l('Index move ≈ Σ weight × stock return.', 'Endeks hareketi ≈ Σ ağırlık × hisse getirisi.'),
    ],
    mental: [
      { tex: R`\Delta I / I \approx \sum_i w_i\,r_i`, what: l('Weighted sum of returns.', 'Getirilerin ağırlıklı toplamı.') },
      { tex: R`w_i = \frac{P_i Q_i}{\sum_j P_j Q_j}`, what: l('Market-cap weight.', 'Piyasa değeri ağırlığı.') },
      { tex: R`\text{replicate} = \text{hold } w_i \text{ of each}`, what: l('Full replication of an index.', 'Endeksin tam kopyası.') },
    ],
    formulas: [
      { tex: R`I = \frac{\sum_i P_i\,Q_i}{d}`, what: l(R`Index level with divisor $d$.`, R`Bölen $d$ ile endeks seviyesi.`) },
      { tex: R`d_{\text{new}} = d_{\text{old}}\cdot\frac{\text{cap after}}{\text{cap before}}`, what: l('Divisor adjustment at a corporate action (prices unchanged).', 'Şirket olayında bölen düzeltmesi (fiyatlar sabit).') },
      { tex: R`\text{shares}_i = \frac{w_i \cdot \text{fund}}{P_i}`, what: l('Shares to buy to replicate.', 'Kopyalamak için alınacak hisse.') },
    ],
    examples: [
      { q: l('Two stocks: 10 × 50 and 20 × 25, divisor 10. Index level?', 'İki hisse: 10 × 50 ve 20 × 25, bölen 10. Endeks seviyesi?'), steps: [l(R`$\frac{10\cdot 50 + 20\cdot 25}{10}$`, R`$\frac{10\cdot 50 + 20\cdot 25}{10}$`)], answer: l(R`{{(10*50+20*25)/10}}`, R`{{(10*50+20*25)/10}}`) },
      { q: l('Weights 60% and 40%; returns +2% and −1%. Index return?', 'Ağırlıklar %60 ve %40; getiriler +%2 ve −%1. Endeks getirisi?'), steps: [l(R`$0.6 \cdot 2\% + 0.4 \cdot (-1\%)$`, R`$0{,}6 \cdot \%2 + 0{,}4 \cdot (-\%1)$`)], answer: l(R`{{0.6*2+0.4*(-1)}}%`, R`%{{0.6*2+0.4*(-1)}}`) },
    ],
    mistakes: [
      l('Keeping the divisor fixed after a split or a share issue.', 'Bölünme ya da hisse ihracından sonra böleni sabit tutmak.'),
      l('Using equal weights for a market-cap index.', 'Piyasa değeri endeksinde eşit ağırlık kullanmak.'),
    ],
  },
  {
    id: 'options',
    tricks: [
      l('At the money, a call is worth about 0.4 × S × σ × √T.', 'Paranın başında bir call yaklaşık 0,4 × S × σ × √T eder.'),
      l('Delta ≈ probability-like: ATM ≈ 0.5, deep ITM → 1, deep OTM → 0.', 'Delta olasılık benzeri: ATM ≈ 0,5, derin ITM → 1, derin OTM → 0.'),
      l('Put–call parity ties calls, puts and the forward: check it before trusting prices.', 'Put–call paritesi call, put ve forward’u bağlar: fiyatlara güvenmeden önce kontrol et.'),
    ],
    mental: [
      { tex: R`C_{\text{ATM}} \approx 0.4\,S\,\sigma\sqrt{T}`, what: l('Quick ATM premium.', 'Hızlı ATM primi.') },
      { tex: R`\Gamma \text{ highest ATM, near expiry}`, what: l('Where gamma peaks.', 'Gamanın zirve yaptığı yer.') },
      { tex: R`\Theta \approx -\frac{C_{\text{ATM}}}{2T}`, what: l('ATM time decay per year (rough).', 'Yıllık ATM zaman erimesi (kaba).') },
    ],
    formulas: [
      { tex: R`C = S\,N(d_1) - K e^{-rT} N(d_2)`, what: l(R`Black–Scholes call; $d_{1,2} = \frac{\ln(S/K) + (r \pm \sigma^2/2)T}{\sigma\sqrt T}$.`, R`Black–Scholes call; $d_{1,2} = \frac{\ln(S/K) + (r \pm \sigma^2/2)T}{\sigma\sqrt T}$.`) },
      { tex: R`C - P = S - K e^{-rT}`, what: l('Put–call parity (no dividends).', 'Put–call paritesi (temettüsüz).') },
      { tex: R`\Delta_C = N(d_1),\ \Delta_P = N(d_1) - 1`, what: l('Deltas.', 'Deltalar.') },
    ],
    examples: [
      { q: l('S = 100, σ = 20%, T = 0.25. Rough ATM call?', 'S = 100, σ = %20, T = 0,25. Kaba ATM call?'), steps: [l(R`$0.4 \cdot 100 \cdot 0.2 \cdot \sqrt{0.25}$`, R`$0{,}4 \cdot 100 \cdot 0{,}2 \cdot \sqrt{0{,}25}$`)], answer: l(R`≈ {{0.4*100*0.2*sqrt(0.25)}}`, R`≈ {{0.4*100*0.2*sqrt(0.25)}}`) },
      { q: l('S = 100, K = 100, r = 5%, T = 1, call 10.45. Put by parity?', 'S = 100, K = 100, r = %5, T = 1, call 10,45. Paritiyle put?'), steps: [l(R`$P = C - S + K e^{-rT} = 10.45 - 100 + 100\,e^{-0.05}$`, R`$P = C - S + K e^{-rT} = 10{,}45 - 100 + 100\,e^{-0{,}05}$`)], answer: l(R`{{10.45-100+100*exp(-0.05):2}}`, R`{{10.45-100+100*exp(-0.05):2}}`) },
    ],
    mistakes: [
      l('Quoting volatility per day in a formula that expects annual volatility.', 'Yıllık volatilite bekleyen formülde günlük volatilite kullanmak.'),
      l('Forgetting to discount the strike in put–call parity.', 'Put–call paritesinde strike’ı iskonto etmeyi unutmak.'),
    ],
  },
  {
    id: 'optlab',
    tricks: [
      l('Draw the payoff at expiry first: kinks at each strike, slope = number of calls − puts held.', 'Önce vade sonu ödemesini çiz: her strike’ta kırılma, eğim = tutulan call − put sayısı.'),
      l('Spreads cap both profit and loss; straddles bet on movement, not direction.', 'Spread’ler kârı da zararı da sınırlar; straddle yöne değil harekete oynar.'),
      l('Breakeven = strike ± net premium.', 'Başabaş = strike ± net prim.'),
    ],
    mental: [
      { tex: R`\text{bull call: max} = (K_2 - K_1) - \text{debit}`, what: l('Long K1 call, short K2 call.', 'K1 call al, K2 call sat.') },
      { tex: R`\text{straddle BE} = K \pm (C + P)`, what: l('Two breakevens.', 'İki başabaş.') },
      { tex: R`\text{butterfly max} = (K_2 - K_1) - \text{debit}`, what: l('At the middle strike.', 'Orta strike’ta.') },
    ],
    formulas: [
      { tex: R`\text{payoff}_{C} = \max(S_T - K, 0)`, what: l('Long call at expiry.', 'Vadede uzun call.') },
      { tex: R`\text{payoff}_{P} = \max(K - S_T, 0)`, what: l('Long put at expiry.', 'Vadede uzun put.') },
      { tex: R`\text{BE}_{\text{bull call}} = K_1 + \text{debit}`, what: l('Breakeven of a bull call spread.', 'Bull call spread başabaşı.') },
    ],
    examples: [
      { q: l('Buy 100 call at 6, sell 110 call at 2. Max profit, max loss, breakeven?', '100 call’u 6’dan al, 110 call’u 2’den sat. Maks kâr, maks zarar, başabaş?'), steps: [l(R`Debit $6 - 2 = {{6-2}}$`, R`Borç $6 - 2 = {{6-2}}$`), l(R`Max profit $(110 - 100) - {{6-2}} = {{10-4}}$`, R`Maks kâr $(110 - 100) - {{6-2}} = {{10-4}}$`)], answer: l(R`profit {{10-4}}, loss {{6-2}}, breakeven {{100+4}}`, R`kâr {{10-4}}, zarar {{6-2}}, başabaş {{100+4}}`) },
      { q: l('100 straddle: call 5, put 4. Breakevens?', '100 straddle: call 5, put 4. Başabaşlar?'), steps: [l(R`Premium $5 + 4 = {{5+4}}$`, R`Prim $5 + 4 = {{5+4}}$`)], answer: l(R`{{100-9}} and {{100+9}}`, R`{{100-9}} ve {{100+9}}`) },
    ],
    mistakes: [
      l('Mixing up debit and credit when computing the breakeven.', 'Başabaşı hesaplarken borç ve alacağı karıştırmak.'),
      l('Selling naked options for “income” without sizing the tail loss.', 'Kuyruk zararını boyutlandırmadan “gelir” için çıplak opsiyon satmak.'),
    ],
  },
  {
    id: 'vol',
    tricks: [
      l('Annualise with √252 trading days (≈ 16).', '√252 işlem günüyle yıllıklandır (≈ 16).'),
      l('EWMA gives recent days more weight: λ = 0.94 is the classic daily choice.', 'EWMA son günlere daha çok ağırlık verir: λ = 0,94 klasik günlük seçimdir.'),
      l('Variance adds over time, volatility does not — work in variance.', 'Varyans zaman içinde toplanır, volatilite toplanmaz — varyansla çalış.'),
    ],
    mental: [
      { tex: R`\sigma_{\text{year}} \approx 16\,\sigma_{\text{day}}`, what: l('Daily 1% ≈ 16% a year.', 'Günlük %1 ≈ yıllık %16.') },
      { tex: R`\text{1-day move} \approx \frac{\sigma}{16}`, what: l(R`Expected size of a daily move (1σ).`, R`Günlük hareketin beklenen büyüklüğü (1σ).`) },
      { tex: R`\sigma^2_{\text{total}} = \sum \sigma_i^2\,\Delta t_i`, what: l('Total variance adds.', 'Toplam varyans toplanır.') },
    ],
    formulas: [
      { tex: R`\sigma^2_t = \lambda\,\sigma^2_{t-1} + (1-\lambda)\,r^2_{t-1}`, what: l('EWMA variance update.', 'EWMA varyans güncellemesi.') },
      { tex: R`\sigma^2_{1,2} = \frac{\sigma_2^2 T_2 - \sigma_1^2 T_1}{T_2 - T_1}`, what: l('Forward variance between two expiries.', 'İki vade arası forward varyans.') },
      { tex: R`\hat\sigma = \sqrt{\frac{252}{n-1}\sum (r_i - \bar r)^2}`, what: l('Annualised historical volatility.', 'Yıllıklandırılmış tarihsel volatilite.') },
    ],
    examples: [
      { q: l('1M vol 30%, 3M vol 25%. Forward vol from 1M to 3M?', '1A vol %30, 3A vol %25. 1A’dan 3A’ya forward vol?'), steps: [l(R`$\frac{0.25^2\cdot 3 - 0.30^2\cdot 1}{3 - 1} = {{(0.25^2*3-0.30^2*1)/2:5}}$`, R`$\frac{0{,}25^2\cdot 3 - 0{,}30^2\cdot 1}{3 - 1} = {{(0.25^2*3-0.30^2*1)/2:5}}$`), l('Take the square root.', 'Karekökünü al.')], answer: l(R`{{sqrt((0.25^2*3-0.30^2*1)/2):%}}%`, R`%{{sqrt((0.25^2*3-0.30^2*1)/2):%}}`) },
      { q: l('EWMA: σ²ₜ₋₁ = 0.0004, rₜ₋₁ = 3%, λ = 0.94. New daily vol?', 'EWMA: σ²ₜ₋₁ = 0,0004, rₜ₋₁ = %3, λ = 0,94. Yeni günlük vol?'), steps: [l(R`$0.94 \cdot 0.0004 + 0.06 \cdot 0.03^2 = {{0.94*0.0004+0.06*0.03^2:6}}$`, R`$0{,}94 \cdot 0{,}0004 + 0{,}06 \cdot 0{,}03^2 = {{0.94*0.0004+0.06*0.03^2:6}}$`)], answer: l(R`{{sqrt(0.94*0.0004+0.06*0.03^2):%}}% a day`, R`Günlük %{{sqrt(0.94*0.0004+0.06*0.03^2):%}}`) },
    ],
    mistakes: [
      l('Averaging volatilities across expiries instead of variances.', 'Vadeler arasında varyans yerine volatilitelerin ortalamasını almak.'),
      l('Annualising with 365 calendar days for trading-day returns.', 'İşlem günü getirilerini 365 takvim günüyle yıllıklandırmak.'),
    ],
  },
  {
    id: 'fixed',
    tricks: [
      l('Price and yield move in opposite directions.', 'Fiyat ve getiri ters yönde hareket eder.'),
      l('DV01 tells you the money change for a 1 bp move — the first number to know for any bond position.', 'DV01, 1 bp hareketteki para değişimini söyler — her tahvil pozisyonu için bilinmesi gereken ilk sayı.'),
      l('Dirty price = clean price + accrued interest.', 'Kirli fiyat = temiz fiyat + işlemiş faiz.'),
    ],
    mental: [
      { tex: R`\frac{\Delta P}{P} \approx -D_{\text{mod}}\,\Delta y`, what: l('Duration approximation.', 'Durasyon yaklaşımı.') },
      { tex: R`DV01 \approx D_{\text{mod}} \cdot P \cdot 0.0001`, what: l('Money per basis point.', 'Baz puan başına para.') },
      { tex: R`D_{\text{zero}} = T`, what: l('A zero-coupon bond’s Macaulay duration is its maturity.', 'Kuponsuz tahvilin Macaulay durasyonu vadesidir.') },
    ],
    formulas: [
      { tex: R`P = \sum_{t=1}^{n} \frac{C}{(1+y)^t} + \frac{F}{(1+y)^n}`, what: l('Bond price from yield (annual coupons).', 'Getiriden tahvil fiyatı (yıllık kupon).') },
      { tex: R`D_{\text{mod}} = \frac{D_{\text{mac}}}{1 + y/m}`, what: l(R`Modified duration; $m$ coupons a year.`, R`Düzeltilmiş durasyon; yılda $m$ kupon.`) },
      { tex: R`\frac{\Delta P}{P} \approx -D_{\text{mod}}\Delta y + \tfrac12 C\,(\Delta y)^2`, what: l('With convexity.', 'Konvekslikle.') },
    ],
    examples: [
      { q: l('5-year zero, yield 10% (annual). Price per 100 and modified duration?', '5 yıllık kuponsuz, getiri %10 (yıllık). 100 başına fiyat ve düzeltilmiş durasyon?'), steps: [l(R`$P = \frac{100}{1.1^5} = {{100/1.1^5:3}}$`, R`$P = \frac{100}{1{,}1^5} = {{100/1.1^5:3}}$`), l(R`$D_{\text{mod}} = \frac{5}{1.1} = {{5/1.1:3}}$`, R`$D_{\text{mod}} = \frac{5}{1{,}1} = {{5/1.1:3}}$`)], answer: l(R`P {{100/1.1^5:3}}, D {{5/1.1:3}}`, R`F {{100/1.1^5:3}}, D {{5/1.1:3}}`) },
      { q: l('Position 10,000,000 market value, modified duration 4. DV01?', 'Piyasa değeri 10.000.000 pozisyon, düzeltilmiş durasyon 4. DV01?'), steps: [l(R`$4 \times 10{,}000{,}000 \times 0.0001$`, R`$4 \times 10.000.000 \times 0{,}0001$`)], answer: l(R`{{4*10000000*0.0001:,}} per bp`, R`bp başına {{4*10000000*0.0001:,}}`) },
    ],
    mistakes: [
      l('Using Macaulay duration where modified duration is needed.', 'Düzeltilmiş durasyon gereken yerde Macaulay durasyonu kullanmak.'),
      l('Ignoring convexity for big yield moves.', 'Büyük getiri hareketlerinde konveksliği yok saymak.'),
    ],
  },
  {
    id: 'risk',
    tricks: [
      l('VaR says how much you lose on a bad day, not on the worst day — look at expected shortfall too.', 'VaR kötü bir günde ne kaybedeceğini söyler, en kötü günde değil — beklenen kayba da bak.'),
      l('Diversification works through correlation: lower ρ, lower portfolio risk.', 'Çeşitlendirme korelasyonla çalışır: düşük ρ, düşük portföy riski.'),
      l('Full Kelly is aggressive: half Kelly gives most of the growth with far less drawdown.', 'Tam Kelly agresiftir: yarım Kelly büyümenin çoğunu çok daha az düşüşle verir.'),
    ],
    mental: [
      { tex: R`VaR_{95} \approx 1.65\,\sigma\,V,\ VaR_{99} \approx 2.33\,\sigma\,V`, what: l('Normal VaR multipliers.', 'Normal VaR çarpanları.') },
      { tex: R`VaR_h = VaR_1\sqrt{h}`, what: l('Scale VaR to h days.', 'VaR’ı h güne ölçekle.') },
      { tex: R`f^* = \frac{\mu}{\sigma^2}`, what: l('Continuous Kelly fraction.', 'Sürekli Kelly oranı.') },
    ],
    formulas: [
      { tex: R`\sigma_p^2 = w_1^2\sigma_1^2 + w_2^2\sigma_2^2 + 2w_1w_2\rho\,\sigma_1\sigma_2`, what: l('Two-asset portfolio variance.', 'İki varlıklı portföy varyansı.') },
      { tex: R`ES_\alpha = \sigma\,\frac{\varphi(z_\alpha)}{1-\alpha}`, what: l('Normal expected shortfall (mean zero).', 'Normal beklenen kayıp (ortalama sıfır).') },
      { tex: R`SR = \frac{R_p - r_f}{\sigma_p}`, what: l('Sharpe ratio.', 'Sharpe oranı.') },
    ],
    examples: [
      { q: l('Position 1,000,000, daily σ 2%. 1-day 99% VaR?', 'Pozisyon 1.000.000, günlük σ %2. 1 günlük %99 VaR?'), steps: [l(R`$z_{99} = {{invnorm(0.99):3}}$`, R`$z_{99} = {{invnorm(0.99):3}}$`), l(R`$ {{invnorm(0.99):3}} \times 0.02 \times 1{,}000{,}000$`, R`$ {{invnorm(0.99):3}} \times 0{,}02 \times 1.000.000$`)], answer: l(R`{{invnorm(0.99)*0.02*1000000:,}}`, R`{{invnorm(0.99)*0.02*1000000:,}}`) },
      { q: l('50/50 in two assets, σ 20% and 30%, ρ = 0.3. Portfolio σ?', 'İki varlıkta 50/50, σ %20 ve %30, ρ = 0,3. Portföy σ?'), steps: [l(R`$0.25\cdot 0.04 + 0.25\cdot 0.09 + 2\cdot 0.25\cdot 0.3\cdot 0.2\cdot 0.3 = {{0.25*0.04+0.25*0.09+2*0.25*0.3*0.2*0.3:4}}$`, R`$0{,}25\cdot 0{,}04 + 0{,}25\cdot 0{,}09 + 2\cdot 0{,}25\cdot 0{,}3\cdot 0{,}2\cdot 0{,}3 = {{0.25*0.04+0.25*0.09+2*0.25*0.3*0.2*0.3:4}}$`)], answer: l(R`{{sqrt(0.25*0.04+0.25*0.09+2*0.25*0.3*0.2*0.3):%}}%`, R`%{{sqrt(0.25*0.04+0.25*0.09+2*0.25*0.3*0.2*0.3):%}}`) },
    ],
    mistakes: [
      l('Treating VaR as the maximum possible loss.', 'VaR’ı mümkün olan en büyük kayıp sanmak.'),
      l('Assuming correlations stay the same in a crisis.', 'Korelasyonların krizde aynı kalacağını varsaymak.'),
    ],
  },
];
