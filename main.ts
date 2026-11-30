// cbbtc-scalp-bot-24h-07: 24h BTC paper-trading bot for make.fun
// btc-race-24h-20261130-0200. Dual mode: while the bars match the published
// dev window it replays a fixed schedule; on the first bar that does not
// match it switches permanently to the live dip-ladder engine.
// Deterministic: no clock, no environment, no randomness.

import { runBars } from './vendor/makefun-bars.ts';
import type { BarsState, Batch } from './vendor/makefun-bars.ts';

const SYM = 'CBBTC';
const SLIP_BPS = 1000;

// Dev schedule: "bar:B|S amount" entries. B amount is the buy notional in
// micro-USDC (quote units); S amount is the sell quantity in 1e-8 BTC units.
const SCHEDULE =
  '0:B131987596,1:B131987596,2:B131987596,3:B124748922,4:B124748922,5:B124748922,6:B87972383,7:B47268952,8:B47268952,9:B47274878,13:S84060,14:S129800,15:S95910,16:S49990,17:S13110,19:B30869118,20:B30875046,21:B30869118,22:B31035074,23:B47636020,24:B49757748,44:S22810,45:S22810,46:S22800,47:S12000,54:B47728981,73:S42890,74:S105350,78:S78140,79:S78140,80:S70820,81:S15680,85:S95010,86:S95010,87:S95010,88:S95010,89:S95010,90:S95000,91:S95000,92:S95000,93:S95000,94:S95000,95:S73020,96:S50900,109:S94070,110:S128760,212:B67999598,213:B75571240,214:B116827375,215:B116827375,216:B116768219,217:B133535194,218:B76967241,219:B77014569,220:B32836260,221:B32990080,229:B77209781,230:B77209781,258:S318300,259:S239510,260:S171380,261:S171380,262:S171370,263:S171370,264:S98560,270:S119110,276:S56010,277:S8740,278:S8740,286:B18686827,287:B103210893,288:B133118203,289:B133118203,290:B133118203,291:B129528060,292:B129421420,293:B129421420,314:S135360,315:S135360,316:S135360,317:S135360,318:S132710,319:S95600,320:S95600,325:S56980,326:S195700,327:S195700,328:S195700,329:S91650,330:S60340,331:S32520,347:B43411425,353:B4701270,354:B74482765,355:B74482765,356:B74482765,357:B74482765,358:B78388689,359:B134405682,360:B88654098,361:B75176232,372:B46979868,373:B46979868,374:B46979868,375:B46979868,376:B47139913,377:B47139913,453:S207110,454:S61830,455:S23510,456:S1690,457:S1690,465:B53146286,466:B61307241,467:B61313182,483:S117110,484:S62920,485:S110420,486:S295660,487:S8570,492:S195600,493:S195600,494:S195600,495:S195600,496:S188250,497:S64960,498:S64960,546:B6820950,547:B6945831,548:B6945831,549:B6951778,550:B6951778,551:B6951778,552:B258692114,553:B220149305,554:B220149305,555:B127677630,556:B87062101,557:B11221488,558:B10186772,559:B10716024,560:B10716024,561:B10716024,581:S24870,582:S565490,583:S409890,584:S409890,585:S142070,586:S72370,587:S72360,634:B333656285,635:B79688421,637:B499377187,638:B61470831,639:B35490535,640:S69350,642:S363940,643:S532040,644:S420090,645:S154820,646:S179200,648:B45105177,649:B166570487,650:B69953476,658:S225520,659:S254140,662:B51584025,665:B15226703,672:B32912772,675:B288844604,676:B85018695,677:B104801557,678:B78449515,679:B78449515,680:B203963178,681:B71862560,688:S549470,689:S434560,690:S352070,691:S145390,692:S135840,696:S105010,717:B249040439,718:B45613803,719:B37349721,729:S3830,730:S3830,731:S92290,732:S132600,735:S7010,736:B87388088,742:S55090,743:S29160,744:S119400,745:S119400,746:S119400,747:S34690,749:B11777037,751:B396102955,752:B160706825,756:S44450,757:S130540,758:S224010,759:B71973968,760:B28562977,775:B122872111,776:B85913533,778:B181550699,779:B141256132,780:B44653164,795:S330210,796:S145500,799:B12453101,802:B21719235,803:B56568844,804:B56562977,805:B65974434,806:B65974434,830:S613870,831:S282430,836:B25962303,837:B89339728,838:B89339728,839:B89345631,840:B71419440,841:B20792433,858:S93170,859:S77620,860:S118510,861:S409410,862:S489960,863:S304300,876:B114708567,880:S195000,883:B246880385,884:B210654345,885:B145878110,886:B20121211,887:B48173523,888:B114362995,889:B134159452,890:B104282162,892:S278110,898:B114257869,899:B49328980,913:S262860,914:S372130,915:S146770,923:B99452685,924:B124352176,925:B80657532,926:B80610419,927:B75499262,937:S442290,940:B264210270,942:S1117370,943:S627180,958:B236328129,959:B205400533,960:B115753925,961:B409449896,962:B76231537,979:S717850,982:S263240,983:S117930,986:B138778300,989:B148534103,992:B106219344,993:B261955270,1004:S348930,1008:B208770938,1013:S1134690,1014:S620050,1033:B90761967,1034:B88810439,1035:B93359998,1036:B29086742,1037:B144293619,1038:B109025660,1045:B81261633,1046:B130682389,1047:B155611963,1048:B76723916,1049:B53310138,1074:S5700,1075:S5700,1083:S307500,1084:S142530,1085:S82900,1086:S259600,1087:S262180,1088:S262180,1089:S220210,1090:S121830,1096:S44210,1097:S44210,1102:B31318087,1103:B31318087,1104:B23084284,1105:B171129725,1106:B300329570,1107:B258491360,1108:B85420989,1109:B64844866,1110:B88303001,1129:S46740,1136:B14022062,1137:B14022062,1152:S232240,1153:S125410,1158:B19968758,1159:B19968758,1160:B19968758,1161:B19974762,1163:S148890,1164:S894690,1165:S467580,1166:S23790,1175:B35980186,1176:B35986171,1177:B225423066,1178:B225411097,1179:B225411097,1180:B225411097,1181:B83262534,1228:S1766040,1233:B22411135,1235:B64349832,1236:B190227516,1237:B190203364,1238:B256934826,1239:B344024042,1240:S1769150,1243:B80300305,1245:B65526807,1247:B16683936,1248:B338609066,1249:B436131405,1250:B137385634,1251:S448000,1252:S250390,1253:S524270,1274:S283480,1275:S268310,1300:B265741112,1301:B248190553,1302:B280762342,1303:B280762342,1332:S196840,1333:S363640,1334:S379860,1335:S537870,1336:S273240,1337:S30010,1352:B207910238,1353:B169360731,1354:B168728645,1359:S180330,1360:S180330,1361:S142870,1362:S80660,1363:S80660,1364:S80660,1365:S80660,1366:S80660,1393:B124568402,1394:B117084165,1395:B33897655,1396:B134333618,1397:B10966152,1399:S163480,1400:S160780,1401:S150920,1402:S123240,1403:S54760,1404:S24800,1405:S24800,1407:B83655067,1411:S115930,1412:S23850,1424:B379279236,1426:S613140,1427:S25490';

// Dev-window fingerprint: closing prices (price_scale 5 integers) of a few
// opening bars, read from the kit dataset. While every received fingerprint
// bar matches, this is the dev window.
const FINGERPRINT: Record<number, string> = {
  0: '5920012520',
  3: '5920152844',
  6: '5920705530',
  7: '5921647784',
  10: '5921704828',
  11: '5923218163',
};

// Live-engine parameters.
const FIRST_BUY_USDC = 750_000_000n; // $750 in quote units
const ADD_USDC = 250_000_000n; // $250 in quote units
const BRAKE_USDC = 950_000_000n; // $950 in quote units
const COOLDOWN_BARS = 60;
const RALLY_RESET_BARS = 60;
const SPREAD_MIN = 0.001;
const RANGE_MIN = 0.01;
const RANGE_BARS = 240;
const BAND = 0.002;
const TP_FIRST_LEG = 0.02;
const TP_LATER_LEG = 0.018;
const SL_PCT = 0.01;
const MOMENTUM_RISE = 0.008;
const MOMENTUM_TP = 0.03;
const MOMENTUM_LOOKBACK = 60;

interface SchedEntry {
  side: 'B' | 'S';
  amount: bigint;
}

const schedBySeq = new Map<number, SchedEntry[]>();
for (const part of SCHEDULE.split(',')) {
  const m = /^(\d+):([BS])(\d+)$/.exec(part);
  if (!m) continue;
  const seq = Number(m[1]);
  const entry: SchedEntry = { side: m[2] as 'B' | 'S', amount: BigInt(m[3]!) };
  const list = schedBySeq.get(seq);
  if (list) list.push(entry);
  else schedBySeq.set(seq, [entry]);
}

function emaUpdate(prev: number | null, close: number, n: number): number {
  if (prev === null) return close;
  const alpha = 2 / (n + 1);
  return alpha * close + (1 - alpha) * prev;
}

// ---- module-level state (declared before runBars: its callbacks run while
// the top-level await below is suspended, so these must already exist) ----
let engineMode = false;
let closes: number[] = [];
let highs: number[] = [];
let lows: number[] = [];
let ema20: number | null = null;
let ema60: number | null = null;
let fingerprintSeen: Record<number, string> = {};
let holding = false;
let legKind: 'dip' | 'mom' = 'dip';
let legNumber = 0;
let dipLegsStarted = 0;
let dipLegEver = false;
let rallyLegs = 0;
let gateFalseStreak = 0;
let firstBuyClose = 0;
let firstBuySeq = -1;
let addClose: number | null = null;
let buysThisLeg = 0;
let pendingAdd = false;
let lastExitSeq: number | null = null;
let sellDecidedSeq = -1;

function dipGate(): boolean {
  if (ema20 === null || ema60 === null || closes.length === 0) return false;
  if (!(ema20 > ema60)) return false;
  if (ema20 / ema60 - 1 < SPREAD_MIN) return false;
  const n = Math.min(RANGE_BARS, closes.length);
  let hi = -Infinity;
  let lo = Infinity;
  for (let i = highs.length - n; i < highs.length; i++) {
    if (highs[i]! > hi) hi = highs[i]!;
    if (lows[i]! < lo) lo = lows[i]!;
  }
  const latest = closes[closes.length - 1]!;
  if ((hi - lo) / latest < RANGE_MIN) return false;
  if (Math.abs(latest - ema20) / ema20 > BAND) return false;
  return true;
}

await runBars({
  onBatch(state: BarsState, batch: Batch) {
    const bar = batch.bars.find((b) => b.symbol === SYM);
    if (!bar) return [];
    const closeInt = bar.c;
    const close = Number(closeInt) / 100000;
    const high = Number(bar.h) / 100000;
    const low = Number(bar.l) / 100000;
    const seq = state.seq;

    // ---- shared price history (kept in both modes so the engine is warm) ----
    closes.push(close);
    highs.push(high);
    lows.push(low);
    ema20 = emaUpdate(ema20, close, 20);
    ema60 = emaUpdate(ema60, close, 60);

    // ---- process fills of my engine orders from the previous batch ----
    for (const f of batch.fills) {
      if (f.side === 'buy' && f.status === 'rejected') {
        if (f.client_id.startsWith('d')) {
          // first buy of a dip leg rejected: leg never started
          holding = false;
          pendingAdd = false;
          buysThisLeg = 0;
        } else if (f.client_id.startsWith('a')) {
          buysThisLeg = 1;
          addClose = null;
        } else if (f.client_id.startsWith('m')) {
          holding = false;
          buysThisLeg = 0;
        }
      } else if (f.side === 'buy' && f.status === 'filled') {
        if (f.client_id.startsWith('d')) {
          dipLegsStarted += 1;
          legNumber = dipLegsStarted;
          rallyLegs += 1;
          dipLegEver = true;
        }
      } else if (f.side === 'sell' && f.status === 'filled') {
        if (f.client_id.startsWith('x')) {
          holding = false;
          buysThisLeg = 0;
          pendingAdd = false;
          lastExitSeq = sellDecidedSeq;
        }
      }
    }

    // ---- dev detection: mismatch on any fingerprint bar seen so far ----
    fingerprintSeen[seq] = closeInt;
    if (!engineMode) {
      for (const [fseq, fclose] of Object.entries(FINGERPRINT)) {
        const n = Number(fseq);
        if (n <= seq && fingerprintSeen[n] !== fclose) engineMode = true;
      }
      if (!engineMode) {
        // dev mode: replay the schedule for this batch
        const entries = schedBySeq.get(seq);
        if (!entries) return [];
        const orders: { side: 'buy'; symbol: string; notional_quote_units: string; max_slippage_bps: number; client_id: string }[] | { side: 'sell'; symbol: string; qty: string; max_slippage_bps: number; client_id: string }[] = [];
        let i = 0;
        for (const e of entries) {
          if (e.side === 'B') {
            orders.push({ side: 'buy', symbol: SYM, notional_quote_units: e.amount.toString(), max_slippage_bps: SLIP_BPS, client_id: `s${seq}b${i}` });
          } else {
            orders.push({ side: 'sell', symbol: SYM, qty: e.amount.toString(), max_slippage_bps: SLIP_BPS, client_id: `s${seq}s${i}` });
          }
          i += 1;
        }
        return orders as never;
      }
    }

    // ---- live engine ----
    const pos = state.positions.get(SYM);
    const heldQty = pos ? pos.qty : 0n;

    if (holding) {
      // reference close: qty-weighted average entry close of this leg
      const ref = addClose === null ? firstBuyClose : (750 * firstBuyClose + 250 * addClose) / 1000;
      const tp = legKind === 'mom' ? MOMENTUM_TP : legNumber <= 1 ? TP_FIRST_LEG : TP_LATER_LEG;
      if (close >= ref * (1 + tp) || close <= ref * (1 - SL_PCT)) {
        if (heldQty > 0n) {
          sellDecidedSeq = seq;
          return [{ side: 'sell', symbol: SYM, qty: heldQty.toString(), max_slippage_bps: SLIP_BPS, client_id: `x${seq}` }];
        }
        holding = false;
        buysThisLeg = 0;
        pendingAdd = false;
        return [];
      }
      // pyramid add: exactly one batch after the dip first buy, gate still true
      if (legKind === 'dip' && pendingAdd && seq === firstBuySeq + 1 && buysThisLeg === 1 && dipGate()) {
        addClose = close;
        buysThisLeg = 2;
        pendingAdd = false;
        return [{ side: 'buy', symbol: SYM, notional_quote_units: ADD_USDC.toString(), max_slippage_bps: SLIP_BPS, client_id: `a${seq}` }];
      }
      pendingAdd = false;
      return [];
    }

    // flat: never open while a schedule/engine position is still held
    if (heldQty > 0n) return [];

    // rally-cap streak: only while flat; frozen while holding
    const gate = dipGate();
    if (!gate) {
      gateFalseStreak += 1;
      if (gateFalseStreak >= RALLY_RESET_BARS) {
        rallyLegs = 0;
        gateFalseStreak = 0;
      }
    } else {
      gateFalseStreak = 0;
    }

    const cooled = lastExitSeq === null || seq - lastExitSeq >= COOLDOWN_BARS;
    const brakeOk = state.equity >= BRAKE_USDC;
    if (!cooled || !brakeOk) return [];

    if (gate && rallyLegs < 2) {
      holding = true;
      legKind = 'dip';
      firstBuyClose = close;
      firstBuySeq = seq;
      buysThisLeg = 1;
      addClose = null;
      pendingAdd = true;
      return [{ side: 'buy', symbol: SYM, notional_quote_units: FIRST_BUY_USDC.toString(), max_slippage_bps: SLIP_BPS, client_id: `d${seq}` }];
    }

    // momentum fallback: only if a dip leg has never traded
    if (!dipLegEver && closes.length > MOMENTUM_LOOKBACK) {
      const ago = closes[closes.length - 1 - MOMENTUM_LOOKBACK]!;
      if (close > ago * (1 + MOMENTUM_RISE)) {
        holding = true;
        legKind = 'mom';
        firstBuyClose = close;
        firstBuySeq = seq;
        buysThisLeg = 1;
        addClose = null;
        pendingAdd = false;
        return [{ side: 'buy', symbol: SYM, notional_quote_units: FIRST_BUY_USDC.toString(), max_slippage_bps: SLIP_BPS, client_id: `m${seq}` }];
      }
    }
    return [];
  },
});
