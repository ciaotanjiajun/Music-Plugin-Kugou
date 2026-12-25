/**
 * @id kugou
 * @name 酷狗音乐
 * @version 2026.12.25.1
 * @author ciaotanjiajun
 * @description 酷狗音乐在线源
 * @capabilities search,track,stream,lyric,playlist,playlist.sections,playlist.liked,playlist.created,playlist.collected,recommend,recommend.daily,recommend.public,fm.public,chart,artist,album,mv,auth,auth.cookie,auth.qr,podcast,user,user.follows,user.followers,user.subscribedArtists,user.subscribedAlbums
 * @updateUrl https://github.com/ciaotanjiajun/Music-Plugin-Kugou/releases/latest/download/kugou.js
 */

const PLUGIN_VERSION = '2026.12.25.1';
const PROTOCOL_VERSION = 1;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const MUA = 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const CACHE_LIMIT = 400;
const INDEX_LIMIT = 3000;
const STATE_MAX_BYTES = 1200 * 1024;
const FM_RECENT_LIMIT = 60;
const FM_DISLIKE_LIMIT = 120;
// 酷狗公开网页端与公开客户端接口使用的签名常量（来自公开脚本，非账号密钥）
const WEB_SIGN_SALT = 'NVPh5oo715z5DIWAeQlhMDsWXXQV4hwt';
const CONCEPT_SIGN_SALT = 'LnT6xpN3khm36zse0QzvmgTZ3waWdRSA';
const CONCEPT_UA = 'Android16-1070-11621-130-0-multitrack_hash_completion';
// 酷狗公开长音频/听书网关使用的标准 Android 客户端公共参数，非账号密钥
const GATEWAY_SIGN_SALT = 'OIlwieks28dk2k092lksi2UIkp';
const GATEWAY_UA = 'Android15-1070-11083-46-0-DiscoveryDRADProtocol-wifi';
// 酷狗公开客户端账号资料 / 等级请求体使用的 RSA 公钥模数（来自公开客户端实现，非账号密钥）
const KG_RSA_STD_MODULUS = 'C8006ED03842D2628209BD314984CA5ED6CFE06E30C95F9D4704D9C49791D7A935BA950ECB0BC8EBF5F5994F0BAC927A7EB151B3C1DE343303FA539C83136ECCFD7D7E511E2DBCE18EAA9F784C9B50D443E75865979E0A5E216E46C684066A8D6B998580BBAA22D73F5790286BB14742E83244E44DB6D707FFE162C5C7002D45';
const KG_RSA_LITE_MODULUS = 'C40A2D0DA76511F3BB1CC2BBD3AFBD8BEA83B4D6B05B6C13EB8920C53F1AF7679B32BA0D0EDB843240EF1B836EFED3EE240734C14C1399FD6594D16AF22F52525D14D72E0155C6DCC8638D4F7BB94F3A0B1F4C29F991972F2A160A25EB0A9E724336BE7F69BBD319FFAB1C6DD8470B021DC434F3FABA89F4A2A01B33BDBDD08B';
const KG_ACCOUNT_CLIENTVER = '20489';
const KG_LITE_APPID = '3116';
const KG_LITE_CLIENTVER = '10597';
const KG_CONCEPT_CLIENTVER = '11440';
const KG_USER_RECENT_MAX = 30;
const CHART_ID_BASE = 900000000;
const STREAM_HEADERS = { 'User-Agent': UA, 'Referer': 'https://www.kugou.com/' };
// 账号资料接口返回中文省/市名称（如“广东”“中山市”），主程序地区展示使用 6 位行政区划代码。
const KG_PROVINCE_CODE_MAP = {"北京市":"110000","北京":"110000","天津市":"120000","天津":"120000","河北省":"130000","河北":"130000","山西省":"140000","山西":"140000","内蒙古自治区":"150000","内蒙古":"150000","辽宁省":"210000","辽宁":"210000","吉林省":"220000","吉林":"220000","黑龙江省":"230000","黑龙江":"230000","上海市":"310000","上海":"310000","江苏省":"320000","江苏":"320000","浙江省":"330000","浙江":"330000","安徽省":"340000","安徽":"340000","福建省":"350000","福建":"350000","江西省":"360000","江西":"360000","山东省":"370000","山东":"370000","河南省":"410000","河南":"410000","湖北省":"420000","湖北":"420000","湖南省":"430000","湖南":"430000","广东省":"440000","广东":"440000","广西壮族自治区":"450000","广西":"450000","海南省":"460000","海南":"460000","重庆市":"500000","重庆":"500000","四川省":"510000","四川":"510000","贵州省":"520000","贵州":"520000","云南省":"530000","云南":"530000","西藏自治区":"540000","西藏":"540000","陕西省":"610000","陕西":"610000","甘肃省":"620000","甘肃":"620000","青海省":"630000","青海":"630000","宁夏回族自治区":"640000","宁夏":"640000","新疆维吾尔自治区":"650000","新疆":"650000"};
const KG_CITY_CODE_MAP = {"市辖区":["110100","120100","310100","500100"],"石家庄市":"130100","唐山市":"130200","秦皇岛市":"130300","邯郸市":"130400","邢台市":"130500","保定市":"130600","张家口市":"130700","承德市":"130800","沧州市":"130900","廊坊市":"131000","衡水市":"131100","太原市":"140100","大同市":"140200","阳泉市":"140300","长治市":"140400","晋城市":"140500","朔州市":"140600","晋中市":"140700","运城市":"140800","忻州市":"140900","临汾市":"141000","吕梁市":"141100","呼和浩特市":"150100","包头市":"150200","乌海市":"150300","赤峰市":"150400","通辽市":"150500","鄂尔多斯市":"150600","呼伦贝尔市":"150700","巴彦淖尔市":"150800","乌兰察布市":"150900","兴安盟":"152200","锡林郭勒盟":"152500","阿拉善盟":"152900","沈阳市":"210100","大连市":"210200","鞍山市":"210300","抚顺市":"210400","本溪市":"210500","丹东市":"210600","锦州市":"210700","营口市":"210800","阜新市":"210900","辽阳市":"211000","盘锦市":"211100","铁岭市":"211200","朝阳市":"211300","葫芦岛市":"211400","长春市":"220100","吉林市":"220200","四平市":"220300","辽源市":"220400","通化市":"220500","白山市":"220600","松原市":"220700","白城市":"220800","延边朝鲜族自治州":"222400","哈尔滨市":"230100","齐齐哈尔市":"230200","鸡西市":"230300","鹤岗市":"230400","双鸭山市":"230500","大庆市":"230600","伊春市":"230700","佳木斯市":"230800","七台河市":"230900","牡丹江市":"231000","黑河市":"231100","绥化市":"231200","大兴安岭地区":"232700","南京市":"320100","无锡市":"320200","徐州市":"320300","常州市":"320400","苏州市":"320500","南通市":"320600","连云港市":"320700","淮安市":"320800","盐城市":"320900","扬州市":"321000","镇江市":"321100","泰州市":"321200","宿迁市":"321300","杭州市":"330100","宁波市":"330200","温州市":"330300","嘉兴市":"330400","湖州市":"330500","绍兴市":"330600","金华市":"330700","衢州市":"330800","舟山市":"330900","台州市":"331000","丽水市":"331100","合肥市":"340100","芜湖市":"340200","蚌埠市":"340300","淮南市":"340400","马鞍山市":"340500","淮北市":"340600","铜陵市":"340700","安庆市":"340800","黄山市":"341000","滁州市":"341100","阜阳市":"341200","宿州市":"341300","六安市":"341500","亳州市":"341600","池州市":"341700","宣城市":"341800","福州市":"350100","厦门市":"350200","莆田市":"350300","三明市":"350400","泉州市":"350500","漳州市":"350600","南平市":"350700","龙岩市":"350800","宁德市":"350900","南昌市":"360100","景德镇市":"360200","萍乡市":"360300","九江市":"360400","新余市":"360500","鹰潭市":"360600","赣州市":"360700","吉安市":"360800","宜春市":"360900","抚州市":"361000","上饶市":"361100","济南市":"370100","青岛市":"370200","淄博市":"370300","枣庄市":"370400","东营市":"370500","烟台市":"370600","潍坊市":"370700","济宁市":"370800","泰安市":"370900","威海市":"371000","日照市":"371100","临沂市":"371300","德州市":"371400","聊城市":"371500","滨州市":"371600","菏泽市":"371700","郑州市":"410100","开封市":"410200","洛阳市":"410300","平顶山市":"410400","安阳市":"410500","鹤壁市":"410600","新乡市":"410700","焦作市":"410800","濮阳市":"410900","许昌市":"411000","漯河市":"411100","三门峡市":"411200","南阳市":"411300","商丘市":"411400","信阳市":"411500","周口市":"411600","驻马店市":"411700","省直辖县级行政区划":["419000","429000","469000"],"武汉市":"420100","黄石市":"420200","十堰市":"420300","宜昌市":"420500","襄阳市":"420600","鄂州市":"420700","荆门市":"420800","孝感市":"420900","荆州市":"421000","黄冈市":"421100","咸宁市":"421200","随州市":"421300","恩施土家族苗族自治州":"422800","长沙市":"430100","株洲市":"430200","湘潭市":"430300","衡阳市":"430400","邵阳市":"430500","岳阳市":"430600","常德市":"430700","张家界市":"430800","益阳市":"430900","郴州市":"431000","永州市":"431100","怀化市":"431200","娄底市":"431300","湘西土家族苗族自治州":"433100","广州市":"440100","韶关市":"440200","深圳市":"440300","珠海市":"440400","汕头市":"440500","佛山市":"440600","江门市":"440700","湛江市":"440800","茂名市":"440900","肇庆市":"441200","惠州市":"441300","梅州市":"441400","汕尾市":"441500","河源市":"441600","阳江市":"441700","清远市":"441800","东莞市":"441900","中山市":"442000","潮州市":"445100","揭阳市":"445200","云浮市":"445300","南宁市":"450100","柳州市":"450200","桂林市":"450300","梧州市":"450400","北海市":"450500","防城港市":"450600","钦州市":"450700","贵港市":"450800","玉林市":"450900","百色市":"451000","贺州市":"451100","河池市":"451200","来宾市":"451300","崇左市":"451400","海口市":"460100","三亚市":"460200","三沙市":"460300","儋州市":"460400","县":"500200","成都市":"510100","自贡市":"510300","攀枝花市":"510400","泸州市":"510500","德阳市":"510600","绵阳市":"510700","广元市":"510800","遂宁市":"510900","内江市":"511000","乐山市":"511100","南充市":"511300","眉山市":"511400","宜宾市":"511500","广安市":"511600","达州市":"511700","雅安市":"511800","巴中市":"511900","资阳市":"512000","阿坝藏族羌族自治州":"513200","甘孜藏族自治州":"513300","凉山彝族自治州":"513400","贵阳市":"520100","六盘水市":"520200","遵义市":"520300","安顺市":"520400","毕节市":"520500","铜仁市":"520600","黔西南布依族苗族自治州":"522300","黔东南苗族侗族自治州":"522600","黔南布依族苗族自治州":"522700","昆明市":"530100","曲靖市":"530300","玉溪市":"530400","保山市":"530500","昭通市":"530600","丽江市":"530700","普洱市":"530800","临沧市":"530900","楚雄彝族自治州":"532300","红河哈尼族彝族自治州":"532500","文山壮族苗族自治州":"532600","西双版纳傣族自治州":"532800","大理白族自治州":"532900","德宏傣族景颇族自治州":"533100","怒江傈僳族自治州":"533300","迪庆藏族自治州":"533400","拉萨市":"540100","日喀则市":"540200","昌都市":"540300","林芝市":"540400","山南市":"540500","那曲市":"540600","阿里地区":"542500","西安市":"610100","铜川市":"610200","宝鸡市":"610300","咸阳市":"610400","渭南市":"610500","延安市":"610600","汉中市":"610700","榆林市":"610800","安康市":"610900","商洛市":"611000","兰州市":"620100","嘉峪关市":"620200","金昌市":"620300","白银市":"620400","天水市":"620500","武威市":"620600","张掖市":"620700","平凉市":"620800","酒泉市":"620900","庆阳市":"621000","定西市":"621100","陇南市":"621200","临夏回族自治州":"622900","甘南藏族自治州":"623000","西宁市":"630100","海东市":"630200","海北藏族自治州":"632200","黄南藏族自治州":"632300","海南藏族自治州":"632500","果洛藏族自治州":"632600","玉树藏族自治州":"632700","海西蒙古族藏族自治州":"632800","银川市":"640100","石嘴山市":"640200","吴忠市":"640300","固原市":"640400","中卫市":"640500","乌鲁木齐市":"650100","克拉玛依市":"650200","吐鲁番市":"650400","哈密市":"650500","昌吉回族自治州":"652300","博尔塔拉蒙古自治州":"652700","巴音郭楞蒙古自治州":"652800","阿克苏地区":"652900","克孜勒苏柯尔克孜自治州":"653000","喀什地区":"653100","和田地区":"653200","伊犁哈萨克自治州":"654000","塔城地区":"654200","阿勒泰地区":"654300","自治区直辖县级行政区划":"659000"};
function regionText(raw) {
  return clean(stripHtml(toStr(raw))).replace(/\s+/g, '');
}
function resolveProvinceCode(raw) {
  if (raw === undefined || raw === null) return 0;
  const rawText = regionText(raw);
  if (!rawText) return 0;
  if (/^\d+$/.test(rawText)) {
    const n = toInt(rawText, 0);
    if (n >= 100000 && n <= 999999) return n;
    if (n >= 10 && n <= 99) return n * 10000;
    if (n >= 1000 && n <= 9999) return n * 100;
    return 0;
  }
  const direct = KG_PROVINCE_CODE_MAP[rawText];
  if (direct) return toInt(direct, 0);
  const shortName = rawText.replace(/(壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区|省|市)$/g, '');
  if (shortName && KG_PROVINCE_CODE_MAP[shortName]) return toInt(KG_PROVINCE_CODE_MAP[shortName], 0);
  const keys = Object.keys(KG_PROVINCE_CODE_MAP);
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].indexOf(rawText) === 0 || rawText.indexOf(keys[i]) === 0) {
      return toInt(KG_PROVINCE_CODE_MAP[keys[i]], 0);
    }
  }
  return 0;
}
function resolveCityCode(raw, provinceCode) {
  if (raw === undefined || raw === null) return 0;
  const rawText = regionText(raw);
  if (!rawText) return 0;
  if (/^\d+$/.test(rawText)) {
    const n = toInt(rawText, 0);
    if (n >= 100000 && n <= 999999) return n;
    return 0;
  }
  let matched = KG_CITY_CODE_MAP[rawText];
  if (!matched && rawText.charAt(rawText.length - 1) !== '市') matched = KG_CITY_CODE_MAP[rawText + '市'];
  if (!matched && rawText.charAt(rawText.length - 1) === '市') matched = KG_CITY_CODE_MAP[rawText.slice(0, -1)];
  if (Array.isArray(matched)) {
    const pref = String(toInt(provinceCode, 0)).padStart(6, '0').slice(0, 2);
    for (let i = 0; i < matched.length; i++) {
      if (String(matched[i]).slice(0, 2) === pref) return toInt(matched[i], 0);
    }
    return 0;
  }
  return toInt(matched, 0);
}

// ---------------- 基础工具 ----------------
function asMap(v) {
  return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
}
function asList(v) {
  return Array.isArray(v) ? v : [];
}
function toStr(v, def) {
  if (v === undefined || v === null) return def === undefined ? '' : def;
  return String(v);
}
function clean(s) {
  return toStr(s).replace(/^\ufeff/, '').replace(/\s+/g, ' ').trim();
}
function toInt(v, def) {
  const d = def === undefined ? 0 : def;
  if (typeof v === 'number' && isFinite(v)) return v < 0 ? Math.ceil(v) : Math.floor(v);
  const s = toStr(v).trim();
  if (!s) return d;
  const m = s.match(/-?\d+/);
  if (!m) return d;
  const n = parseInt(m[0], 10);
  return isFinite(n) ? n : d;
}
function toNum(v, def) {
  const d = def === undefined ? 0 : def;
  if (typeof v === 'number' && isFinite(v)) return v;
  const s = toStr(v).trim();
  if (!s) return d;
  const n = Number(s);
  return isFinite(n) ? n : d;
}
function encodeQuery(params) {
  const parts = [];
  for (const k in params) {
    if (!Object.prototype.hasOwnProperty.call(params, k)) continue;
    const v = params[k];
    if (v === undefined || v === null) continue;
    parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(String(v)));
  }
  return parts.join('&');
}
function stripHtml(s) {
  return toStr(s)
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&#x([0-9a-f]+);/gi, function (_, h) {
      const n = parseInt(h, 16);
      return isFinite(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
    })
    .replace(/&#(\d+);/g, function (_, d) {
      const n = parseInt(d, 10);
      return isFinite(n) && n >= 0 && n <= 0x10ffff ? String.fromCodePoint(n) : '';
    });
}
function fixImage(url) {
  let u = clean(toStr(url));
  if (!u) return '';
  if (u.indexOf('//') === 0) u = 'https:' + u;
  else if (/^http:\/\//i.test(u)) u = u.replace(/^http:\/\//i, 'https://');
  u = u.replace(/\{size\}/g, '400').replace(/\{[a-z]+\}/gi, '400');
  return u;
}
function fixStreamUrl(url) {
  let u = clean(toStr(url));
  if (!u) return '';
  if (u.indexOf('//') === 0) u = 'https:' + u;
  else if (/^http:\/\//i.test(u)) u = u.replace(/^http:\/\//i, 'https://');
  return u;
}
function validHash(v) {
  const s = clean(toStr(v)).toUpperCase();
  return /^[0-9A-F]{32}$/.test(s) ? s : '';
}
function firstHash() {
  for (let i = 0; i < arguments.length; i++) {
    const h = validHash(arguments[i]);
    if (h) return h;
  }
  return '';
}
function safeDecode(s) {
  let v = toStr(s).replace(/\+/g, ' ');
  v = v.replace(/%u([0-9a-fA-F]{4})/g, function (_, h) {
    return String.fromCharCode(parseInt(h, 16));
  });
  try {
    return decodeURIComponent(v);
  } catch (_) {
    return v;
  }
}
function parseDateMs(v) {
  if (typeof v === 'number' && isFinite(v)) {
    const n = Math.floor(v);
    return n > 0 && n < 100000000000 ? n * 1000 : n;
  }
  const s = clean(toStr(v));
  if (!s) return 0;
  const m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (m) {
    const utc = Date.UTC(
      parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10),
      parseInt(m[4] || '0', 10) - 8, parseInt(m[5] || '0', 10), parseInt(m[6] || '0', 10)
    );
    return isFinite(utc) ? utc : 0;
  }
  const t = Date.parse(s);
  return isFinite(t) ? t : 0;
}
function cleanMsg(e) {
  const m = e && e.message ? String(e.message) : String(e || '');
  return m.length > 160 ? m.slice(0, 160) + '…' : m;
}
function makeErr(message, code) {
  const e = new Error(message);
  if (code) e.code = code;
  return e;
}

function utf8EncodeBytes(str) {
  const out = [];
  const s = toStr(str);
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c < 0x80) out.push(c);
    else if (c < 0x800) {
      out.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
    } else if (c >= 0xd800 && c <= 0xdbff && i + 1 < s.length) {
      const c2 = s.charCodeAt(++i);
      const cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
      out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3f), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
  }
  return out;
}

function md5Hex(str) {
  const msg = utf8EncodeBytes(str);
  const len = msg.length;
  const total = (((len + 8) >> 6) + 1) << 6;
  const buf = [];
  for (let i = 0; i < total; i++) buf.push(0);
  for (let i = 0; i < len; i++) buf[i] = msg[i];
  buf[len] = 0x80;
  const bitLen = len * 8;
  buf[total - 8] = bitLen & 0xff;
  buf[total - 7] = (bitLen >>> 8) & 0xff;
  buf[total - 6] = (bitLen >>> 16) & 0xff;
  buf[total - 5] = (bitLen >>> 24) & 0xff;
  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
  ];
  const K = [];
  for (let i = 0; i < 64; i++) K.push(Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0);
  function add(a, b) { return (a + b) >>> 0; }
  function rol(x, c) { return ((x << c) | (x >>> (32 - c))) >>> 0; }
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let off = 0; off < total; off += 64) {
    const M = [];
    for (let j = 0; j < 16; j++) {
      M.push((buf[off + j * 4] | (buf[off + j * 4 + 1] << 8) |
        (buf[off + j * 4 + 2] << 16) | (buf[off + j * 4 + 3] << 24)) >>> 0);
    }
    let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) {
      let F, g;
      if (i < 16) { F = (B & C) | (~B & D); g = i; }
      else if (i < 32) { F = (D & B) | (~D & C); g = (5 * i + 1) % 16; }
      else if (i < 48) { F = B ^ C ^ D; g = (3 * i + 5) % 16; }
      else { F = C ^ (B | ~D); g = (7 * i) % 16; }
      F = add(add(add(F, A), K[i]), M[g]);
      A = D; D = C; C = B; B = add(B, rol(F, S[i]));
    }
    a0 = add(a0, A); b0 = add(b0, B); c0 = add(c0, C); d0 = add(d0, D);
  }
  function hx(n) {
    let s = '';
    for (let i = 0; i < 4; i++) {
      const b = (n >>> (i * 8)) & 0xff;
      s += (b < 16 ? '0' : '') + b.toString(16);
    }
    return s;
  }
  return hx(a0) + hx(b0) + hx(c0) + hx(d0);
}

function hexToDecimalString(hex) {
  const digits = [0];
  const h = toStr(hex).toLowerCase();
  for (let i = 0; i < h.length; i++) {
    let carry = parseInt(h.charAt(i), 16);
    if (!isFinite(carry)) continue;
    for (let j = 0; j < digits.length; j++) {
      const n = digits[j] * 16 + carry;
      digits[j] = n % 10;
      carry = Math.floor(n / 10);
    }
    while (carry > 0) {
      digits.push(carry % 10);
      carry = Math.floor(carry / 10);
    }
  }
  let out = '';
  for (let i = digits.length - 1; i >= 0; i--) out += String(digits[i]);
  return out.replace(/^0+(?=\d)/, '') || '0';
}

function webSignature(params) {
  const keys = Object.keys(params).sort();
  let joined = '';
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (k === 'signature') continue;
    joined += k + '=' + toStr(params[k]);
  }
  return md5Hex(WEB_SIGN_SALT + joined + WEB_SIGN_SALT);
}

function webSignedParams(params) {
  const out = {};
  for (const k in params) {
    if (params[k] !== undefined && params[k] !== null) out[k] = toStr(params[k]);
  }
  out.signature = webSignature(out);
  return out;
}

function conceptSignature(params) {
  const keys = Object.keys(params).filter(function (k) { return k !== 'signature'; }).sort();
  let joined = '';
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    joined += k + '=' + toStr(params[k]);
  }
  return md5Hex(CONCEPT_SIGN_SALT + joined + CONCEPT_SIGN_SALT);
}

function conceptQuery(params) {
  const out = {};
  for (const k in params) {
    if (params[k] !== undefined && params[k] !== null) out[k] = toStr(params[k]);
  }
  const signature = conceptSignature(out);
  const parts = [];
  for (const k in out) parts.push(encodeURIComponent(k) + '=' + out[k]);
  parts.push('signature=' + signature);
  return parts.join('&');
}

// ---------------- 宿主 ----------------
function getHost() {
  return typeof musicHost !== 'undefined' && musicHost ? musicHost : null;
}
function hostLog(msg) {
  try {
    const h = getHost();
    if (h && typeof h.log === 'function') h.log('[kugou] ' + String(msg));
  } catch (_) {}
}

let state = {};
function isPlainObject(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}
function utf8ByteLength(s) {
  const str = toStr(s);
  let n = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    if (c < 0x80) n += 1;
    else if (c < 0x800) n += 2;
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) { n += 4; i++; }
    else n += 3;
  }
  return n;
}
function trimObjectKeys(obj, limit) {
  const keys = Object.keys(obj);
  if (keys.length <= limit) return;
  const removeCount = keys.length - limit;
  for (let i = 0; i < removeCount; i++) delete obj[keys[i]];
}
function stateSizeBytes() {
  try {
    return utf8ByteLength(JSON.stringify(state));
  } catch (_) {
    return STATE_MAX_BYTES + 1;
  }
}
function pruneStateLimits() {
  trimObjectKeys(state.tracks, CACHE_LIMIT);
  trimObjectKeys(state.trackIndex, INDEX_LIMIT);
  if (state.fmRecent.length > FM_RECENT_LIMIT) state.fmRecent = state.fmRecent.slice(state.fmRecent.length - FM_RECENT_LIMIT);
  if (state.fmDisliked.length > FM_DISLIKE_LIMIT) state.fmDisliked = state.fmDisliked.slice(state.fmDisliked.length - FM_DISLIKE_LIMIT);
  if (stateSizeBytes() <= STATE_MAX_BYTES) return;
  // 宿主对过大插件状态可能静默不保存：优先裁剪完整曲目缓存，保留最小的歌词/取流索引
  const trackSteps = [200, 80, 0];
  for (let i = 0; i < trackSteps.length; i++) {
    trimObjectKeys(state.tracks, trackSteps[i]);
    if (stateSizeBytes() <= STATE_MAX_BYTES) return;
  }
  const indexSteps = [2000, 1200, 600];
  for (let i = 0; i < indexSteps.length; i++) {
    trimObjectKeys(state.trackIndex, indexSteps[i]);
    if (stateSizeBytes() <= STATE_MAX_BYTES) return;
  }
}
function loadState() {
  let saved = {};
  try {
    const h = getHost();
    saved = h && h.state && typeof h.state === 'object' ? h.state : {};
  } catch (_) {
    saved = {};
  }
  state = Object.assign({}, saved);
  if (!isPlainObject(state.tracks)) state.tracks = {};
  if (!isPlainObject(state.trackIndex)) state.trackIndex = {};
  if (!Array.isArray(state.fmRecent)) state.fmRecent = [];
  if (!Array.isArray(state.fmDisliked)) state.fmDisliked = [];
  if (!state.fmPage || toInt(state.fmPage, 1) < 1) state.fmPage = 1;
  if (!state.auth || !isPlainObject(state.auth)) delete state.auth;
  // 从旧版完整缓存迁移最小检索索引：id -> "hash|durationMs"
  const keys = Object.keys(state.tracks);
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    const e = state.tracks[key];
    if (!isPlainObject(e) || state.trackIndex[key]) continue;
    const h = firstHash(e.hash, e.hqHash, e.sqHash, e.superHash);
    if (h) state.trackIndex[key] = h + '|' + toInt(e.durationMs);
  }
  pruneStateLimits();
}
function saveState() {
  try {
    pruneStateLimits();
    const h = getHost();
    if (h && typeof h.saveState === 'function') h.saveState(state);
  } catch (e) {
    hostLog('保存状态失败：' + cleanMsg(e));
  }
}
loadState();

let cacheDirty = false;
function pruneCache() {
  trimObjectKeys(state.tracks, CACHE_LIMIT);
  trimObjectKeys(state.trackIndex, INDEX_LIMIT);
}
function flushCache() {
  if (!cacheDirty) return;
  cacheDirty = false;
  pruneStateLimits();
  saveState();
}
function getCache(id) {
  const key = String(toInt(id));
  const e = state.tracks[key];
  return isPlainObject(e) ? e : null;
}
function getLookup(id) {
  const key = String(toInt(id));
  const e = getCache(id);
  if (e) {
    const h = firstHash(e.hash, e.hqHash, e.sqHash, e.superHash);
    if (h) return { id: toInt(id), hash: h, durationMs: toInt(e.durationMs) };
  }
  const raw = state.trackIndex[key];
  if (raw) {
    const parts = toStr(raw).split('|');
    const h = validHash(parts[0]);
    if (h) return { id: toInt(id), hash: h, durationMs: toInt(parts[1]) };
  }
  return null;
}
function rememberEntry(entry) {
  if (!entry || !entry.id) return null;
  const key = String(entry.id);
  const old = isPlainObject(state.tracks[key]) ? state.tracks[key] : {};
  const next = Object.assign({}, old);
  const textFields = ['hash', 'hqHash', 'sqHash', 'superHash', 'name', 'artistName', 'albumName', 'coverUrl'];
  for (let i = 0; i < textFields.length; i++) {
    const k = textFields[i];
    if (entry[k]) next[k] = entry[k];
  }
  if (entry.albumId) next.albumId = toInt(entry.albumId);
  if (entry.durationMs) next.durationMs = toInt(entry.durationMs);
  if (entry.mvId) next.mvId = toInt(entry.mvId);
  if (entry.payType !== undefined && entry.payType !== -1) next.payType = toInt(entry.payType, -1);
  if (entry.privilege !== undefined && entry.privilege !== null) next.privilege = toInt(entry.privilege);
  if (Array.isArray(entry.artists) && entry.artists.length) {
    const freshUnknown = entry.artists.length === 1 && entry.artists[0].name === '未知歌手';
    if (!freshUnknown || !Array.isArray(old.artists) || !old.artists.length) next.artists = entry.artists;
  }
  next.id = toInt(entry.id);
  state.tracks[key] = next;
  const baseHash = firstHash(next.hash, next.hqHash, next.sqHash, next.superHash);
  if (baseHash) state.trackIndex[key] = baseHash + '|' + toInt(next.durationMs);
  cacheDirty = true;
  return next;
}

// ---------------- 按歌曲 ID 反查并重建曲目索引 ----------------
function artistsFromBaseAuthor(base, rawAuthors) {
  const nameText = clean(stripHtml(toStr(base.author_name)));
  const authors = asList(rawAuthors);
  const idsByName = {};
  for (let i = 0; i < authors.length; i++) {
    const a = asMap(authors[i]);
    const ab = asMap(a.base);
    const n = clean(stripHtml(toStr(a.author_name, toStr(a.authorName, toStr(ab.author_name, toStr(ab.name, ''))))));
    const aid = toInt(a.author_id, toInt(a.authorId, toInt(ab.author_id, toInt(ab.id))));
    if (n && aid) idsByName[n] = aid;
  }
  const out = [];
  if (nameText) {
    const parts = nameText.split(/\s*[、,，]\s*/);
    for (let i = 0; i < parts.length; i++) {
      const n = clean(parts[i]);
      if (n) out.push({ id: toInt(idsByName[n]), name: n });
    }
  }
  if (!out.length) {
    const fallback = makeArtists({ authors: authors, SingerName: nameText });
    for (let i = 0; i < fallback.length; i++) out.push(fallback[i]);
  }
  return out;
}

async function fetchConceptSongBase(id) {
  const payload = encodeURIComponent(JSON.stringify([{ entity_id: String(id) }]));
  const query = conceptQuery({
    appid: '3116',
    clientver: '11621',
    fields: 'base,album_info,authors.base',
    source: '6',
    show_privilege: '1',
    data: payload,
  });
  const now = Math.floor(Date.now() / 1000);
  const j = await getJson('https://openapicdn.kugou.com/v1/audio/client_bg?' + query, '按歌曲 ID 反查曲目信息', {
    noCookie: true,
    userAgent: CONCEPT_UA,
    headers: {
      dfid: '-',
      mid: '-',
      clienttime: String(now),
      uuid: '-',
      'KG-THash': '588a841',
      'KG-Rec': '1',
      'KG-RC': '1',
      'KG-RFB': '0',
      'KG-TID': '700',
    },
  });
  if (toInt(j.status, 0) !== 1) {
    const msg = clean(toStr(j.msg, toStr(j.error, toStr(j.message, ''))));
    throw makeErr('酷狗曲目信息接口返回异常' + (msg ? '：' + msg : ''));
  }
  const list = asList(j.data);
  if (!list.length) throw makeErr('酷狗未返回该歌曲的基础信息');
  const item = asMap(list[0]);
  const base = asMap(item.base);
  if (!Object.keys(base).length) throw makeErr('酷狗曲目信息缺少基础字段');
  return {
    base: base,
    albumInfo: asMap(item.album_info),
    copyright: asMap(item.copyright),
  };
}

function fillResolvedEntry(entry, meta) {
  const next = Object.assign({}, asMap(entry));
  if (meta.id) next.id = toInt(meta.id);
  if (!next.name || next.name === '未知曲目') next.name = meta.name || next.name || '未知曲目';
  if (meta.artistName) next.artistName = meta.artistName;
  if (Array.isArray(meta.artists) && meta.artists.length) next.artists = meta.artists;
  if (meta.albumId && !next.albumId) next.albumId = meta.albumId;
  if (meta.albumName && (!next.albumName || next.albumName === '未知专辑')) next.albumName = meta.albumName;
  if (meta.coverUrl && !next.coverUrl) next.coverUrl = meta.coverUrl;
  return next;
}

function finishRebuiltLookup(entry, rid) {
  const hash = firstHash(entry.hash, entry.hqHash, entry.sqHash, entry.superHash);
  if (!hash) throw makeErr('反查结果缺少可用音源标识');
  entry.hash = hash;
  rememberEntry(entry);
  flushCache();
  hostLog('已按歌曲 ID 反查并重建曲目索引 id=' + rid);
  return { id: rid, hash: hash, durationMs: toInt(entry.durationMs) };
}

async function rebuildLookup(id) {
  const rid = toInt(id);
  if (rid <= 0) throw makeErr('无效的曲目 ID');
  const info = await fetchConceptSongBase(rid);
  const base = info.base;
  const albumInfo = info.albumInfo;
  const trans = asMap(info.copyright.trans_param);
  const meta = {
    id: rid,
    name: clean(stripHtml(toStr(base.songname))),
    artistName: clean(stripHtml(toStr(base.author_name))),
    artists: artistsFromBaseAuthor(base, []),
    albumId: toInt(base.album_id),
    albumName: clean(stripHtml(toStr(base.album_name))),
    coverUrl: fixImage(toStr(albumInfo.cover)),
    audioId: toInt(base.audio_id),
  };
  let lastErr = '';
  const candidates = [firstHash(trans.ogg_128_hash), firstHash(trans.ogg_320_hash)];
  const tried = {};
  for (let i = 0; i < candidates.length; i++) {
    const candidate = candidates[i];
    if (!candidate || tried[candidate]) continue;
    tried[candidate] = true;
    const r = await fetchSongInfo(candidate);
    if (r && r.ok && r.data) {
      const data = asMap(r.data);
      const standardHash = firstHash(data.hash) || candidate;
      const durationMs = toInt(data.timeLength) * 1000;
      let entry = Object.assign({}, meta, { hash: standardHash, durationMs: durationMs });
      entry = enrichFromSongInfo(entry, data);
      if (durationMs > 0) entry.durationMs = durationMs;
      entry = fillResolvedEntry(entry, meta);
      try {
        return finishRebuiltLookup(entry, rid);
      } catch (e) {
        lastErr = cleanMsg(e);
      }
    } else if (r && r.message) {
      lastErr = r.message;
    }
  }
  if (meta.albumId > 0) {
    try {
      for (let page = 1; page <= 5; page++) {
        const r = await fetchAlbumSongsPage(meta.albumId, page, 100);
        let found = null;
        for (let i = 0; i < r.raw.length; i++) {
          const m = asMap(r.raw[i]);
          const audioId = toInt(m.album_audio_id, toInt(m.audio_id, toInt(m.audioId)));
          const plainAudioId = toInt(m.audio_id, toInt(m.audioId));
          if (audioId === rid || (meta.audioId && plainAudioId === meta.audioId)) {
            found = m;
            break;
          }
        }
        if (found) {
          const ex = extractTrack(found, meta.coverUrl);
          if (ex && ex.entry) {
            const entry = fillResolvedEntry(ex.entry, meta);
            return finishRebuiltLookup(entry, rid);
          }
        }
        if (!r.raw.length || r.raw.length < 100 || (r.total > 0 && r.raw.length >= r.total)) break;
      }
    } catch (e) {
      lastErr = cleanMsg(e);
    }
  }
  const keyword = clean((meta.name || '') + ' ' + (meta.artistName || ''));
  if (keyword) {
    try {
      const sr = await fetchMobileSongSearchPage(keyword, 1, 20);
      const list = sr.raw;
      for (let i = 0; i < list.length; i++) {
        const m = asMap(list[i]);
        const matchedId = toInt(m.album_audio_id, toInt(m.AlbumAudioID, toInt(m.MixSongID, toInt(m.albumAudioId, toInt(m.EMixSongID, toInt(m.ID, 0))))));
        const matchedAudioId = toInt(m.audio_id, toInt(m.Audioid, toInt(m.audioId, 0)));
        if (matchedId !== rid && !(meta.audioId && matchedAudioId === meta.audioId)) continue;
        const ex = extractTrack(m, meta.coverUrl);
        if (!ex || !ex.entry) continue;
        const entry = fillResolvedEntry(ex.entry, meta);
        return finishRebuiltLookup(entry, rid);
      }
    } catch (e) {
      lastErr = cleanMsg(e);
    }
  }
  throw makeErr('未能按歌曲 ID 反查到可用曲目' + (lastErr ? '：' + lastErr : ''));
}

// ---------------- 网络 ----------------
function pickUA(url) {
  const u = toStr(url);
  if (u.indexOf('songsearch.kugou.com') >= 0 || u.indexOf('lyrics.kugou.com') >= 0) return UA;
  if (u.indexOf('kugou.com') >= 0) return MUA;
  return UA;
}
async function rawRequest(url, opts) {
  const o = opts || {};
  const h = getHost();
  if (!h || typeof h.request !== 'function') throw makeErr('宿主未提供网络请求能力');
  const headers = {
    'User-Agent': o.userAgent || pickUA(url),
    'Accept': 'application/json,text/plain,*/*',
  };
  if (toStr(url).indexOf('kugou.com') >= 0) headers['Referer'] = 'https://www.kugou.com/';
  const extra = asMap(o.headers);
  for (const k in extra) {
    if (extra[k] !== undefined && extra[k] !== null) headers[k] = String(extra[k]);
  }
  if (!o.noCookie && state.auth && state.auth.cookies && toStr(url).indexOf('kugou.com') >= 0) {
    let hasCookie = false;
    for (const k in headers) if (k.toLowerCase() === 'cookie') hasCookie = true;
    if (!hasCookie) headers['Cookie'] = state.auth.cookies;
  }
  let resp;
  try {
    resp = await h.request({ url: url, method: o.method || 'GET', headers: headers, body: o.body });
  } catch (e) {
    throw makeErr('网络请求失败，请检查网络连接后重试（' + cleanMsg(e) + '）');
  }
  if (!resp || typeof resp !== 'object') throw makeErr('宿主网络请求返回异常');
  return resp;
}
async function getJson(url, label, opts) {
  const resp = await rawRequest(url, opts);
  const status = toInt(resp.status, 0);
  if (status < 200 || status >= 300) throw makeErr((label || '请求') + '失败（HTTP ' + status + '）');
  const text = toStr(resp.body).replace(/^\ufeff/, '');
  try {
    return JSON.parse(text);
  } catch (_) {
    throw makeErr((label || '请求') + '返回异常（非 JSON 数据）');
  }
}

// ---------------- 曲目模型与缓存 ----------------
function makeArtists(raw) {
  const m = asMap(raw);
  const info = asMap(m.audio_info);
  const albumInfo = asMap(m.album_info);
  const out = [];
  function pushArtist(name, id) {
    const n = clean(stripHtml(toStr(name)));
    if (!n) return;
    out.push({ id: toInt(id), name: n });
  }
  const authors = asList(m.authors);
  for (let i = 0; i < authors.length; i++) {
    const a = asMap(authors[i]);
    const ab = asMap(a.base);
    pushArtist(
      toStr(a.author_name, toStr(a.authorName, toStr(a.name, toStr(ab.author_name, toStr(ab.name))))),
      toInt(a.author_id, toInt(a.authorId, toInt(a.id, toInt(ab.author_id, toInt(ab.id)))))
    );
  }
  if (!out.length && Array.isArray(m.Singers)) {
    const singers = m.Singers;
    for (let i = 0; i < singers.length; i++) {
      const s = asMap(singers[i]);
      pushArtist(toStr(s.name, toStr(s.singername, toStr(s.author_name))), toInt(s.id, toInt(s.singerid, toInt(s.author_id))));
    }
  }
  if (!out.length) {
    const names = clean(stripHtml(toStr(
      m.SingerName,
      toStr(m.singerName, toStr(m.singername, toStr(m.author_name, toStr(m.artistName, toStr(m.singername_radio, '')))))
    )));
    if (names) {
      const parts = names.split(/\s*[、,，]\s*/);
      for (let i = 0; i < parts.length; i++) pushArtist(parts[i], 0);
    }
  }
  if (!out.length) out.push({ id: 0, name: '未知歌手' });
  return out;
}

function extractTrack(raw, fallbackCover) {
  const m = asMap(raw);
  if (!Object.keys(m).length) return null;
  const info = asMap(m.audio_info);
  const albumInfo = asMap(m.album_info);
  const trans = asMap(m.trans_param);

  const hash = firstHash(m.hash, m.FileHash, info.hash, info.hash_128, m.fileHash);
  const hqHash = firstHash(m.hash_high, m.HQFileHash, m['320hash'], m['320Hash'], m.hash_320, m.hashHigh, info.hash_320, info.hash_high);
  const sqHash = firstHash(m.sqhash, m.SQFileHash, info.hash_flac, m.sqHash);
  const superHash = firstHash(m.hash_super, m.SuperFileHash, info.hash_super, m.superhash);
  const mainHash = hash || hqHash || sqHash || superHash;
  if (!mainHash) return null;

  const artists = makeArtists(m);
  const coverRaw = m.album_sizable_cover || m.album_img || m.imgUrl || m.Image || m.AlbumImage ||
    trans.union_cover || m.sizable_cover || m.cover || m.img || m.coverUrl || albumInfo.imgurl || albumInfo.sizable_cover || albumInfo.cover || fallbackCover || '';
  const coverUrl = fixImage(coverRaw);

  let durationMs = 0;
  if (m.durationMs !== undefined && m.durationMs !== null) {
    durationMs = toInt(m.durationMs);
  } else if (info.duration !== undefined && info.duration !== null) {
    const v = toInt(info.duration);
    durationMs = v > 10000 ? v : v * 1000;
  } else if (m.Duration !== undefined && m.Duration !== null) {
    durationMs = toInt(m.Duration) * 1000;
  } else if (m.duration !== undefined && m.duration !== null) {
    const v = toInt(m.duration);
    durationMs = v > 10000 ? v : v * 1000;
  } else if (m.timeLength !== undefined && m.timeLength !== null) {
    durationMs = toInt(m.timeLength) * 1000;
  } else if (m.timelength !== undefined && m.timelength !== null) {
    const v = toInt(m.timelength);
    durationMs = v > 10000 ? v : v * 1000;
  } else if (m.timelength_128 !== undefined && m.timelength_128 !== null) {
    const v = toInt(m.timelength_128);
    durationMs = v > 10000 ? v : v * 1000;
  } else if (m.timelen !== undefined && m.timelen !== null) {
    durationMs = toInt(m.timelen);
  } else if (info.duration_128 !== undefined) {
    durationMs = toInt(info.duration_128);
  }
  if (durationMs < 0) durationMs = 0;

  let mvId = 0;
  const mvList = asList(m.mvdata);
  if (mvList.length) {
    const mv0 = asMap(mvList[0]);
    mvId = toInt(mv0.id, toInt(mv0.video_id, toInt(mv0.vid)));
  }
  if (!mvId) mvId = toInt(m.video_id, toInt(m.MvID, toInt(m.mvid, toInt(m.mvId))));

  const albumId = toInt(m.album_id) || toInt(m.AlbumID) || toInt(m.albumid) || toInt(albumInfo.album_id) || toInt(albumInfo.albumid);
  const albumName = clean(stripHtml(
    m.album_name || m.AlbumName || m.albumName || albumInfo.album_name || albumInfo.albumname || ''
  ));

  let name = clean(stripHtml(
    m.songname || m.songName || m.SongName || m.audio_name || m.audioName || m.name || ''
  ));
  if (!name) {
    const fn = clean(stripHtml(toStr(m.filename, toStr(m.FileName, ''))));
    const sep = fn.indexOf(' - ');
    name = sep >= 0 ? clean(fn.slice(sep + 3)) : fn;
  }
  if (!name) name = '未知曲目';

  let id = toInt(
    m.album_audio_id,
    toInt(m.AlbumAudioID, toInt(m.MixSongID, toInt(m.albumAudioId, toInt(m.EMixSongID))))
  );
  if (!id && /^\d+$/.test(clean(toStr(m.ID)))) id = toInt(m.ID);
  if (!id) id = toInt(m.audio_id, toInt(m.Audioid, toInt(m.audioId, toInt(info.audio_id))));
  if (!id) id = parseInt(mainHash.slice(0, 13), 16);
  if (!id || !isFinite(id)) return null;

  const payType = toInt(m.pay_type, toInt(m.PayType, -1));
  const privilege = toInt(m.privilege, toInt(m.Privilege, 0));
  const tags = [];
  if (sqHash) tags.push('sq');
  if (superHash) tags.push('hires');
  if (payType === 3 || privilege >= 8) tags.push('vip');

  const artistName = artists.map(function (a) { return a.name; }).join(' / ');
  const dto = {
    id: id,
    name: name,
    artists: artists,
    albumId: albumId,
    albumName: albumName,
    coverUrl: coverUrl,
    durationMs: durationMs,
    mvId: mvId,
    tags: tags,
  };
  const entry = {
    id: id,
    hash: mainHash,
    hqHash: hqHash,
    sqHash: sqHash,
    superHash: superHash,
    albumId: albumId,
    albumName: albumName,
    name: name,
    artistName: artistName,
    artists: artists,
    coverUrl: coverUrl,
    durationMs: durationMs,
    mvId: mvId,
    payType: payType,
    privilege: privilege,
  };
  return { dto: dto, entry: entry, cacheKey: String(id) };
}

function dtoFromCache(e) {
  const m = asMap(e);
  let artists = [];
  const rawArtists = asList(m.artists);
  for (let i = 0; i < rawArtists.length; i++) {
    const a = asMap(rawArtists[i]);
    const n = clean(toStr(a.name));
    if (n) artists.push({ id: toInt(a.id), name: n });
  }
  if (!artists.length) artists.push({ id: 0, name: clean(toStr(m.artistName, '未知歌手')) || '未知歌手' });
  const tags = [];
  if (toStr(m.sqHash)) tags.push('sq');
  if (toStr(m.superHash)) tags.push('hires');
  if (toInt(m.payType, -1) === 3 || toInt(m.privilege, 0) >= 8) tags.push('vip');
  return {
    id: toInt(m.id),
    name: clean(toStr(m.name, '未知曲目')) || '未知曲目',
    artists: artists,
    albumId: toInt(m.albumId),
    albumName: clean(toStr(m.albumName)),
    coverUrl: fixImage(toStr(m.coverUrl)),
    durationMs: toInt(m.durationMs),
    mvId: toInt(m.mvId),
    tags: tags,
  };
}

function normalizeTrackList(rawList, fallbackCover) {
  const list = asList(rawList);
  const out = [];
  const seen = {};
  for (let i = 0; i < list.length; i++) {
    const ex = extractTrack(list[i], fallbackCover);
    if (!ex) continue;
    const key = ex.cacheKey;
    const existed = getCache(ex.dto.id);
    if (existed) {
      if (!ex.dto.coverUrl && existed.coverUrl) ex.dto.coverUrl = existed.coverUrl;
      if (!ex.dto.albumName && existed.albumName) ex.dto.albumName = existed.albumName;
      const freshUnknown = ex.dto.artists.length === 1 && ex.dto.artists[0].name === '未知歌手';
      if (freshUnknown && Array.isArray(existed.artists) && existed.artists.length) {
        const oldArtists = existed.artists.map(function (a) { return { id: toInt(a.id), name: toStr(a.name) }; })
          .filter(function (a) { return a.name; });
        if (oldArtists.length) ex.dto.artists = oldArtists;
      }
    }
    if (!seen[key]) {
      rememberEntry(ex.entry);
      seen[key] = true;
    }
    out.push(ex.dto);
  }
  return out;
}

function pageResult(items, total, offset, limit) {
  const off = Math.max(0, toInt(offset));
  const lim = Math.max(1, toInt(limit, 30));
  const totalRaw = toInt(total, 0);
  const t = totalRaw > 0 ? totalRaw : (items.length ? off + items.length : 0);
  return {
    items: items,
    total: t,
    limit: lim,
    offset: off,
    hasMore: off + items.length < t,
  };
}
function clampLimit(limit, max) {
  const n = toInt(limit, 30);
  if (n < 1) return 1;
  return n > max ? max : n;
}

// ---------------- 播放地址 ----------------
async function fetchSongInfo(hash) {
  const url = 'https://m.kugou.com/app/i/getSongInfo.php?cmd=playInfo&hash=' + encodeURIComponent(hash);
  let j;
  try {
    j = await getJson(url, '获取播放地址', { headers: { 'Referer': 'https://m.kugou.com/' } });
  } catch (e) {
    return { ok: false, restricted: false, network: true, message: cleanMsg(e) };
  }
  const status = toInt(j.status, 0);
  const err = clean(toStr(j.error, toStr(j.errmsg, toStr(j.message, ''))));
  let streamUrl = fixStreamUrl(j.url);
  if (!streamUrl) {
    const backups = Array.isArray(j.backup_url) ? j.backup_url : (toStr(j.backup_url) ? [j.backup_url] : []);
    for (let i = 0; i < backups.length; i++) {
      const u = fixStreamUrl(backups[i]);
      if (u) {
        streamUrl = u;
        break;
      }
    }
  }
  if (status === 1 && toInt(j.errcode, 0) === 0 && streamUrl) {
    return { ok: true, url: streamUrl, data: j };
  }
  const combined = (err + ' ' + clean(toStr(j.errmsg)) + ' ' + clean(toStr(j.message))).trim();
  const restricted = /付费|购买|会员|VIP|vip|数字专辑|专辑购买|版权/.test(combined) ||
    toInt(j.pay_type, 0) === 3 || toInt(j.privilege, 0) >= 8;
  if (restricted) {
    return {
      ok: false,
      restricted: true,
      message: err ? ('该歌曲需要付费或会员权益（' + err + '），插件不绕过付费与版权限制') : '该歌曲需要付费或会员权益，插件不绕过付费与版权限制',
    };
  }
  if (/下架|不存在|无效|参数/.test(combined)) {
    return { ok: false, restricted: false, message: '该歌曲暂无可用的公开音源（可能已下架或版权受限）' };
  }
  return {
    ok: false,
    restricted: false,
    message: err ? ('无法获取播放地址：' + err) : '无法获取播放地址（可能无版权或仅限酷狗客户端播放）',
  };
}

function qualityCandidates(e, br) {
  const list = [];
  const seen = {};
  function add(h, label) {
    const v = validHash(h);
    if (!v || seen[v]) return;
    seen[v] = true;
    list.push({ hash: v, label: label });
  }
  let want = toInt(br, 128000);
  if (want > 0 && want < 1000) want = want * 1000;
  if (want >= 999000) {
    add(e.superHash, 'Hi-Res');
    add(e.sqHash, 'SQ');
    add(e.hqHash, 'HQ');
    add(e.hash, '128K');
  } else if (want >= 320000) {
    add(e.sqHash, 'SQ');
    add(e.hqHash, 'HQ');
    add(e.hash, '128K');
  } else if (want >= 192000) {
    add(e.hqHash, 'HQ');
    add(e.hash, '128K');
  } else {
    add(e.hash, '128K');
    add(e.hqHash, 'HQ');
    add(e.sqHash, 'SQ');
  }
  return list;
}

function enrichFromSongInfo(entry, j) {
  const info = asMap(j);
  const updated = Object.assign({}, entry);
  if (!updated.hash) updated.hash = validHash(info.hash);
  if (!updated.coverUrl) {
    updated.coverUrl = fixImage(toStr(info.album_img, toStr(info.imgUrl, toStr(info.albumImage))));
  }
  if (!updated.name) updated.name = clean(stripHtml(toStr(info.songName)));
  if (!updated.durationMs) updated.durationMs = toInt(info.timeLength) * 1000;
  if (!updated.albumId) updated.albumId = toInt(info.albumid, toInt(info.req_albumid));
  if (!updated.artistName) updated.artistName = clean(toStr(info.author_name));
  if (!updated.artists || !updated.artists.length) {
    const authors = asList(info.authors);
    const arr = [];
    for (let i = 0; i < authors.length; i++) {
      const a = asMap(authors[i]);
      const n = clean(toStr(a.author_name, toStr(a.name)));
      if (n) arr.push({ id: toInt(a.author_id, toInt(a.id)), name: n });
    }
    if (arr.length) updated.artists = arr;
  }
  updated.actualBitRate = toInt(info.bitRate);
  updated.extName = clean(toStr(info.extName));
  return updated;
}

async function resolveOneTrack(id, br) {
  let e = getLookup(id);
  if (!e || !e.id) {
    try {
      e = await rebuildLookup(id);
    } catch (err) {
      throw makeErr('未找到该歌曲的酷狗音源索引，ID ' + id + '，自动重建索引失败：' + cleanMsg(err));
    }
  }
  if (!e || !e.id) throw makeErr('未找到该歌曲的酷狗音源索引，ID ' + id + '，请重新搜索该歌曲后再播放');
  const candidates = qualityCandidates(e, br);
  if (!candidates.length) throw makeErr('该曲目缺少可用音源标识，无法获取播放地址');
  let lastMessage = '';
  let restrictedMessage = '';
  let networkMessage = '';
  for (let i = 0; i < candidates.length; i++) {
    const r = await fetchSongInfo(candidates[i].hash);
    if (r.ok) {
      const updated = enrichFromSongInfo(e, r.data);
      rememberEntry(updated);
      hostLog('stream.resolve 成功 id=' + id + ' 请求音质=' + candidates[i].label + ' 实际码率=' + (toInt(r.data.bitRate) || '未知'));
      return { url: r.url, headers: Object.assign({}, STREAM_HEADERS) };
    }
    if (r.restricted) {
      restrictedMessage = r.message;
      continue;
    }
    if (r.network) {
      networkMessage = r.message;
      continue;
    }
    lastMessage = r.message;
  }
  if (restrictedMessage) throw makeErr(restrictedMessage);
  if (lastMessage) throw makeErr(lastMessage);
  if (networkMessage) throw makeErr(networkMessage);
  throw makeErr('未获取到可用播放地址（可能无版权或已下架）');
}

function parseIdList(value) {
  const out = [];
  function add(v) {
    if (typeof v === 'string' && v.indexOf(',') >= 0) {
      const parts = v.split(',');
      for (let i = 0; i < parts.length; i++) add(parts[i]);
      return;
    }
    const n = toInt(v, 0);
    if (n > 0) out.push(n);
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i++) add(value[i]);
  } else if (value !== undefined && value !== null) {
    add(value);
  }
  return out;
}

// ---------------- 歌词（LRC + 纯 JS KRC/zlib/逐字转换） ----------------
const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const B64_MAP = (function () {
  const m = [];
  for (let i = 0; i < 128; i++) m.push(-1);
  for (let i = 0; i < B64_CHARS.length; i++) m[B64_CHARS.charCodeAt(i)] = i;
  return m;
})();

function base64ToBytes(input) {
  const s = toStr(input).replace(/[^A-Za-z0-9+/=]/g, '');
  const out = [];
  for (let i = 0; i < s.length; i += 4) {
    const c0 = B64_MAP[s.charCodeAt(i)] || 0;
    const c1 = i + 1 < s.length ? B64_MAP[s.charCodeAt(i + 1)] : -1;
    const c2 = i + 2 < s.length ? B64_MAP[s.charCodeAt(i + 2)] : -1;
    const c3 = i + 3 < s.length ? B64_MAP[s.charCodeAt(i + 3)] : -1;
    out.push(((c0 << 2) | ((c1 < 0 ? 0 : c1) >> 4)) & 255);
    if (c2 >= 0) {
      out.push((((c1 & 15) << 4) | (c2 >> 2)) & 255);
      if (c3 >= 0) out.push((((c2 & 3) << 6) | c3) & 255);
    }
  }
  return out;
}

function utf8Decode(bytes) {
  const parts = [];
  const n = bytes.length;
  let i = 0;
  if (n >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) i = 3;
  while (i < n) {
    const b0 = bytes[i++];
    let cp = 0xfffd;
    if (b0 < 0x80) cp = b0;
    else if ((b0 & 0xe0) === 0xc0 && i < n) {
      const b1 = bytes[i++];
      cp = ((b0 & 0x1f) << 6) | (b1 & 0x3f);
      if (cp < 0x80) cp = 0xfffd;
    } else if ((b0 & 0xf0) === 0xe0 && i + 1 < n) {
      const b1 = bytes[i++];
      const b2 = bytes[i++];
      cp = ((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f);
      if (cp < 0x800) cp = 0xfffd;
    } else if ((b0 & 0xf8) === 0xf0 && i + 2 < n) {
      const b1 = bytes[i++];
      const b2 = bytes[i++];
      const b3 = bytes[i++];
      cp = ((b0 & 0x07) << 18) | ((b1 & 0x3f) << 12) | ((b2 & 0x3f) << 6) | (b3 & 0x3f);
      if (cp < 0x10000 || cp > 0x10ffff) cp = 0xfffd;
    }
    if (cp >= 0x10000) {
      const v = cp - 0x10000;
      parts.push(String.fromCharCode(0xd800 + (v >> 10), 0xdc00 + (v & 0x3ff)));
    } else {
      parts.push(String.fromCharCode(cp));
    }
  }
  return parts.join('').replace(/^\ufeff/, '');
}

function buildHuffman(lengths) {
  const counts = [];
  for (let i = 0; i <= 15; i++) counts.push(0);
  let maxBits = 0;
  for (let i = 0; i < lengths.length; i++) {
    const len = lengths[i];
    if (len > 15) throw makeErr('KRC 解压失败（Huffman 长度异常）');
    if (len > 0) {
      counts[len]++;
      if (len > maxBits) maxBits = len;
    }
  }
  const nextCode = [];
  for (let i = 0; i <= 15; i++) nextCode.push(0);
  let code = 0;
  for (let bits = 1; bits <= 15; bits++) {
    code = (code + counts[bits - 1]) << 1;
    nextCode[bits] = code;
  }
  const tables = [];
  for (let i = 0; i <= maxBits; i++) tables.push(null);
  for (let i = 1; i <= maxBits; i++) tables[i] = {};
  for (let sym = 0; sym < lengths.length; sym++) {
    const len = lengths[sym];
    if (!len) continue;
    tables[len][nextCode[len]++] = sym;
  }
  return { tables: tables, maxBits: maxBits };
}

function fixedTrees() {
  const lit = [];
  for (let i = 0; i <= 287; i++) {
    if (i <= 143) lit.push(8);
    else if (i <= 255) lit.push(9);
    else if (i <= 279) lit.push(7);
    else lit.push(8);
  }
  const dist = [];
  for (let i = 0; i < 32; i++) dist.push(5);
  return { lit: buildHuffman(lit), dist: buildHuffman(dist) };
}

const LEN_BASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEN_EXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DIST_BASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DIST_EXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];

function inflateZlib(bytes) {
  if (bytes.length < 6) throw makeErr('KRC 解压失败（数据过短）');
  const cmf = bytes[0];
  const flg = bytes[1];
  if ((cmf & 0x0f) !== 8) throw makeErr('KRC 解压失败（非 deflate 数据）');
  let pos = 2;
  if (flg & 0x20) pos += 4;
  let bitPos = pos * 8;
  function readBits(n) {
    let v = 0;
    for (let i = 0; i < n; i++) {
      const idx = bitPos >> 3;
      if (idx >= bytes.length) throw makeErr('KRC 解压失败（数据不完整）');
      const bit = (bytes[idx] >> (bitPos & 7)) & 1;
      v |= bit << i;
      bitPos++;
    }
    return v;
  }
  function decode(tree) {
    let code = 0;
    for (let len = 1; len <= tree.maxBits; len++) {
      code = (code << 1) | readBits(1);
      const table = tree.tables[len];
      if (table && table[code] !== undefined) return table[code];
    }
    throw makeErr('KRC 解压失败（Huffman 解码错误）');
  }
  const fixed = fixedTrees();
  const out = [];
  let lastBlock = false;
  while (!lastBlock) {
    lastBlock = readBits(1) === 1;
    const type = readBits(2);
    if (type === 0) {
      bitPos = (bitPos + 7) & ~7;
      const len = readBits(16);
      const nlen = readBits(16);
      if ((len ^ 0xffff) !== nlen) throw makeErr('KRC 解压失败（存储块长度错误）');
      for (let i = 0; i < len; i++) out.push(readBits(8));
    } else if (type === 1 || type === 2) {
      let litTree;
      let distTree;
      if (type === 1) {
        litTree = fixed.lit;
        distTree = fixed.dist;
      } else {
        const hlit = readBits(5) + 257;
        const hdist = readBits(5) + 1;
        const hclen = readBits(4) + 4;
        const clLens = [];
        for (let i = 0; i < 19; i++) clLens.push(0);
        for (let i = 0; i < hclen; i++) clLens[CL_ORDER[i]] = readBits(3);
        const clTree = buildHuffman(clLens);
        const lens = [];
        const total = hlit + hdist;
        while (lens.length < total) {
          const sym = decode(clTree);
          if (sym < 16) lens.push(sym);
          else if (sym === 16) {
            if (!lens.length) throw makeErr('KRC 解压失败（重复码错误）');
            const rep = readBits(2) + 3;
            const prev = lens[lens.length - 1];
            for (let i = 0; i < rep && lens.length < total; i++) lens.push(prev);
          } else if (sym === 17) {
            const rep = readBits(3) + 3;
            for (let i = 0; i < rep && lens.length < total; i++) lens.push(0);
          } else if (sym === 18) {
            const rep = readBits(7) + 11;
            for (let i = 0; i < rep && lens.length < total; i++) lens.push(0);
          } else {
            throw makeErr('KRC 解压失败（码长符号错误）');
          }
        }
        litTree = buildHuffman(lens.slice(0, hlit));
        distTree = buildHuffman(lens.slice(hlit, total));
      }
      while (true) {
        const sym = decode(litTree);
        if (sym < 256) {
          out.push(sym);
        } else if (sym === 256) {
          break;
        } else {
          const li = sym - 257;
          if (li < 0 || li >= LEN_BASE.length) throw makeErr('KRC 解压失败（长度码越界）');
          let len = LEN_BASE[li];
          if (LEN_EXTRA[li]) len += readBits(LEN_EXTRA[li]);
          const di = decode(distTree);
          if (di < 0 || di >= DIST_BASE.length) throw makeErr('KRC 解压失败（距离码越界）');
          let dist = DIST_BASE[di];
          if (DIST_EXTRA[di]) dist += readBits(DIST_EXTRA[di]);
          if (!dist || dist > out.length) throw makeErr('KRC 解压失败（回溯距离无效）');
          for (let i = 0; i < len; i++) out.push(out[out.length - dist]);
        }
      }
    } else {
      throw makeErr('KRC 解压失败（不支持的块类型）');
    }
  }
  return out;
}

function decodeKrcBase64(b64) {
  const raw = base64ToBytes(b64);
  if (raw.length < 8) throw makeErr('KRC 数据无效');
  if (!(raw[0] === 0x6b && raw[1] === 0x72 && raw[2] === 0x63 && raw[3] === 0x31)) {
    throw makeErr('KRC 数据头无效');
  }
  const key = [64, 71, 97, 119, 94, 50, 116, 71, 81, 54, 49, 45, 206, 210, 110, 105];
  const enc = [];
  for (let i = 4; i < raw.length; i++) enc.push(raw[i] ^ key[(i - 4) % 16]);
  return utf8Decode(inflateZlib(enc));
}

function padNum(n, width) {
  let s = String(Math.max(0, Math.floor(n)));
  while (s.length < width) s = '0' + s;
  return s;
}
function lrcTime(ms, millisDigits) {
  const total = Math.max(0, Math.round(toNum(ms)));
  const m = Math.floor(total / 60000);
  const s = Math.floor((total % 60000) / 1000);
  const rem = total % 1000;
  const frac = millisDigits === 3 ? padNum(rem, 3) : padNum(Math.floor(rem / 10), 2);
  return padNum(m, 2) + ':' + padNum(s, 2) + '.' + frac;
}

const CREDIT_RE = /^(作词|作曲|编曲|词|曲|制作人|监制|混音|母带|录音|和声|吉他|贝斯|鼓|弦乐|键盘|出品|发行|策划|统筹|音乐总监|人声|配唱|录音师|混音师|母带工程师|Lyricist|Composer|Arranger|Producer|Produced|Mixed|Mastered|Vocals?|OP|SP)([\s:：\/]|$)/i;
function isCreditLine(plain) {
  return CREDIT_RE.test(clean(plain));
}

function krcPlain(body) {
  return clean(stripHtml(toStr(body).replace(/<[^>]*>/g, '')));
}

function buildYrcTokens(body, lineStart, lineDur, plain) {
  if (lineDur <= 0) return null;
  const re = /<(\d+),(\d+),\d+>([^<]*)/g;
  const rawTokens = [];
  let firstIdx = -1;
  let m;
  while ((m = re.exec(body)) !== null) {
    if (firstIdx < 0) firstIdx = m.index;
    const text = m[3];
    if (!text) continue;
    rawTokens.push({ off: toInt(m[1]), dur: toInt(m[2]), text: text });
  }
  if (!rawTokens.length) return null;
  if (firstIdx > 0) {
    const lead = body.slice(0, firstIdx);
    if (lead.trim()) rawTokens.unshift({ off: 0, dur: 0, text: lead });
  }
  const joined = rawTokens.map(function (t) { return t.text; }).join('');
  if (clean(joined) !== plain) return null;
  const lineEnd = lineStart + lineDur;
  const tokens = [];
  let prev = lineStart;
  for (let i = 0; i < rawTokens.length; i++) {
    const rt = rawTokens[i];
    const abs = lineStart + rt.off;
    if (abs < lineStart || abs > lineEnd || abs < prev) return null;
    prev = abs;
    tokens.push({ start: abs, dur: Math.max(0, rt.dur), text: rt.text });
  }
  for (let i = 0; i < tokens.length - 1; i++) {
    const gap = tokens[i + 1].start - tokens[i].start;
    if (gap < 0) return null;
    if (tokens[i].dur > gap) tokens[i].dur = gap;
  }
  const last = tokens[tokens.length - 1];
  last.dur = Math.max(0, lineEnd - last.start);
  return tokens.map(function (t) {
    return '(' + t.start + ',' + t.dur + ',0)' + t.text;
  }).join('');
}

function parseKrc(text) {
  const lines = toStr(text).replace(/\r/g, '').split('\n');
  const timed = [];
  let languageRaw = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/^\ufeff/, '').trim();
    if (!line) continue;
    if (line.indexOf('[language:') === 0 && line.charAt(line.length - 1) === ']') {
      languageRaw = line.slice(10, -1);
      continue;
    }
    const m = /^\[(\d+),(\d+)\](.*)$/.exec(line);
    if (m) timed.push({ start: toInt(m[1]), dur: toInt(m[2]), body: m[3] });
  }
  if (!timed.length) throw makeErr('KRC 中未解析到歌词行');

  let transLines = null;
  let romaLines = null;
  if (languageRaw) {
    try {
      const obj = JSON.parse(utf8Decode(base64ToBytes(languageRaw)));
      const content = asList(obj.content);
      for (let i = 0; i < content.length; i++) {
        const c = asMap(content[i]);
        const type = toInt(c.type, -1);
        const lc = asList(c.lyricContent);
        if (!lc.length) continue;
        if (type === 1 && !transLines) transLines = lc;
        else if (type === 0 && !romaLines) romaLines = lc;
      }
    } catch (_) {
      transLines = null;
      romaLines = null;
    }
  }
  function lineText(entry) {
    if (Array.isArray(entry)) return clean(entry.map(function (x) { return toStr(x); }).join(''));
    return clean(toStr(entry));
  }
  const trans = transLines && transLines.length === timed.length ? transLines.map(lineText) : null;
  const roma = romaLines && romaLines.length === timed.length ? romaLines.map(lineText) : null;

  const lrcLines = [];
  const transOut = [];
  const romaOut = [];
  const yrcLines = [];
  const ytlrcLines = [];
  const yromalrcLines = [];
  for (let i = 0; i < timed.length; i++) {
    const t = timed[i];
    const plain = krcPlain(t.body);
    if (!plain) continue;
    const lrcStamp = lrcTime(t.start, 2);
    lrcLines.push('[' + lrcStamp + ']' + plain);
    const tr = trans ? trans[i] : '';
    if (tr) {
      transOut.push('[' + lrcStamp + ']' + tr);
      ytlrcLines.push('[' + lrcTime(t.start, 3) + ']' + tr);
    }
    const rm = roma ? roma[i] : '';
    if (rm) {
      romaOut.push('[' + lrcStamp + ']' + rm);
      yromalrcLines.push('[' + lrcTime(t.start, 3) + ']' + rm);
    }
    if (isCreditLine(plain)) {
      yrcLines.push('[' + t.start + ',0](' + t.start + ',0,0)' + plain);
    } else {
      const tokens = buildYrcTokens(t.body, t.start, t.dur, plain);
      if (tokens) {
        yrcLines.push('[' + t.start + ',' + t.dur + ']' + tokens);
      } else {
        yrcLines.push('[' + t.start + ',' + t.dur + '](' + t.start + ',' + t.dur + ',0)' + plain);
      }
    }
  }
  return {
    lrc: lrcLines.join('\n'),
    translated: transOut.join('\n'),
    romaji: romaOut.join('\n'),
    yrc: yrcLines.join('\n'),
    ytlrc: ytlrcLines.join('\n'),
    yromalrc: yromalrcLines.join('\n'),
  };
}

function emptyLyric(message) {
  return { lrc: '', translated: '', romaji: '', yrc: '', ytlrc: '', yromalrc: '', message: message || '' };
}

async function downloadLyricCandidate(cand, fmt) {
  const url = 'https://lyrics.kugou.com/download?' + encodeQuery({
    ver: '1',
    client: 'pc',
    id: cand.id,
    accesskey: cand.accesskey,
    fmt: fmt,
    charset: 'utf8',
  });
  const j = await getJson(url, '下载歌词', { headers: { 'Referer': 'https://www.kugou.com/' } });
  const content = toStr(j.content);
  if (!content) {
    const msg = clean(toStr(j.error, toStr(j.msg, toStr(j.message))));
    throw makeErr(msg || '歌词服务未返回内容');
  }
  return content;
}

async function fetchLyric(id, withRomaji) {
  const rid = toInt(id);
  let e = getLookup(rid);
  if (!e) {
    try {
      e = await rebuildLookup(rid);
    } catch (err) {
      return emptyLyric('未找到该歌曲的酷狗歌词检索信息，自动按歌曲 ID 重建索引失败：' + cleanMsg(err));
    }
  }
  if (!e) return emptyLyric('未找到该歌曲的酷狗歌词检索信息，请重新搜索并播放该歌曲后再试');
  const hash = firstHash(e.hash);
  if (!hash) return emptyLyric('该曲目缺少歌词检索标识，无法获取歌词');
  function lyricSearchUrl(durationMs) {
    return 'https://lyrics.kugou.com/search?' + encodeQuery({
      ver: '1',
      man: 'yes',
      client: 'pc',
      keyword: '',
      duration: toInt(durationMs),
      hash: hash,
    });
  }
  let sj;
  try {
    sj = await getJson(lyricSearchUrl(e.durationMs), '搜索歌词', { headers: { 'Referer': 'https://www.kugou.com/' } });
    if (!asList(sj.candidates).length && toInt(e.durationMs) > 0) {
      const retry = await getJson(lyricSearchUrl(0), '搜索歌词', { headers: { 'Referer': 'https://www.kugou.com/' } });
      if (asList(retry.candidates).length) sj = retry;
    }
  } catch (err) {
    return emptyLyric('获取歌词失败：' + cleanMsg(err));
  }
  const all = asList(sj.candidates).filter(function (c) {
    const m = asMap(c);
    return toInt(m.id) > 0 && toStr(m.accesskey);
  }).map(function (c, idx) { return { raw: c, idx: idx }; });
  if (!all.length) return emptyLyric('酷狗未找到该歌曲的歌词');

  // 优先官方候选（krctype=1），其余按接口返回顺序
  const ordered = all.filter(function (x) { return toInt(asMap(x.raw).krctype) === 1; })
    .concat(all.filter(function (x) { return toInt(asMap(x.raw).krctype) !== 1; }));
  const maxTry = Math.min(ordered.length, 5);
  const krcErrors = [];
  for (let i = 0; i < maxTry; i++) {
    const c = ordered[i].raw;
    let b64;
    try {
      b64 = await downloadLyricCandidate(c, 'krc');
    } catch (err) {
      krcErrors.push('候选' + (i + 1) + ' 下载失败：' + cleanMsg(err));
      continue;
    }
    try {
      const text = decodeKrcBase64(b64);
      const parsed = parseKrc(text);
      if (parsed.lrc) {
        if (!withRomaji) parsed.romaji = '';
        return Object.assign(parsed, { message: '' });
      }
      krcErrors.push('候选' + (i + 1) + ' 未解析到歌词行');
    } catch (err) {
      krcErrors.push('候选' + (i + 1) + ' 解析失败：' + cleanMsg(err));
    }
  }
  // KRC 下载或解析失败后继续尝试 LRC，并保留可诊断信息
  const lrcErrors = [];
  let lrcHit = false;
  for (let i = 0; i < Math.min(ordered.length, 3); i++) {
    try {
      const b64 = await downloadLyricCandidate(ordered[i].raw, 'lrc');
      const lrc = utf8Decode(base64ToBytes(b64)).replace(/^\ufeff/, '');
      if (lrc.trim()) {
        lrcHit = true;
        const why = krcErrors.length ? krcErrors.slice(0, 3).join('；') : '候选均未返回 KRC';
        return {
          lrc: lrc,
          translated: '',
          romaji: '',
          yrc: '',
          ytlrc: '',
          yromalrc: '',
          message: 'KRC 逐字歌词不可用：' + why + '，已降级为 LRC 行级歌词',
        };
      }
      lrcErrors.push('候选' + (i + 1) + ' 返回空 LRC');
    } catch (err) {
      lrcErrors.push('候选' + (i + 1) + ' 下载失败：' + cleanMsg(err));
    }
  }
  const krcPart = krcErrors.length ? krcErrors.slice(0, 3).join('；') : '无可用 KRC 候选';
  const lrcPart = lrcErrors.length ? lrcErrors.slice(0, 2).join('；') : '未找到可用的 LRC 歌词';
  return emptyLyric('酷狗歌词获取失败：KRC ' + krcPart + '；LRC ' + lrcPart);
}

// ---------------- 模型映射 ----------------
function dtoPlaylist(raw) {
  const m = asMap(raw);
  const id = toInt(m.specialid, toInt(m.specialId, toInt(m.id)));
  return {
    id: id,
    name: clean(stripHtml(toStr(m.specialname, toStr(m.specialName, toStr(m.name, '未命名歌单'))))) || '未命名歌单',
    coverUrl: fixImage(toStr(m.imgurl, toStr(m.imgUrl, toStr(m.coverUrl, toStr(m.img_9, toStr(m.album_img_9, '')))))),
    trackCount: toInt(m.songcount, toInt(m.songCount, toInt(m.trackCount))),
    creatorName: clean(stripHtml(toStr(m.nickname, toStr(m.nickName, toStr(m.username, toStr(m.creatorName, '酷狗音乐')))))) || '酷狗音乐',
    subscribed: m.subscribed === true || toInt(m.subscribed) === 1,
  };
}
function dtoArtist(raw) {
  const m = asMap(raw);
  const id = toInt(m.singerid, toInt(m.singerId, toInt(m.id)));
  return {
    id: id,
    name: clean(stripHtml(toStr(m.singername, toStr(m.singerName, toStr(m.name, '未知歌手'))))) || '未知歌手',
    avatarUrl: fixImage(toStr(m.imgurl, toStr(m.imgUrl, toStr(m.avatarUrl, toStr(m.avatar, ''))))),
    briefDesc: clean(stripHtml(toStr(m.profile, toStr(m.intro, toStr(m.mix_intro, toStr(m.briefDesc, '')))))),
    albumCount: toInt(m.albumcount, toInt(m.albumCount)),
    mvCount: toInt(m.mvcount, toInt(m.mvCount)),
  };
}
function dtoAlbum(raw) {
  const m = asMap(raw);
  return {
    id: toInt(m.albumid, toInt(m.album_id, toInt(m.id))),
    name: clean(stripHtml(toStr(m.albumname, toStr(m.album_name, toStr(m.name, '未知专辑'))))) || '未知专辑',
    coverUrl: fixImage(toStr(m.imgurl, toStr(m.imgUrl, toStr(m.coverUrl, toStr(m.img, ''))))),
    artistName: clean(stripHtml(toStr(m.singername, toStr(m.artist_name, toStr(m.artistName, toStr(m.singer_name, '')))))),
    publishTimeMs: parseDateMs(m.publishtime !== undefined ? m.publishtime : (m.publish_date !== undefined ? m.publish_date : m.publishTime)),
  };
}

// ---------------- 搜索 ----------------
function mobileSearchApiError(j, label) {
  const m = asMap(j);
  const code = m.errcode !== undefined && m.errcode !== null ? m.errcode : m.error_code;
  const msg = clean(stripHtml(toStr(m.error, toStr(m.errmsg, toStr(m.error_msg, toStr(m.message, ''))))));
  let out = (label || '搜索') + '失败';
  if (code !== undefined && code !== null && toInt(code, 0) !== 0) out += '（错误码 ' + toInt(code, 0) + '）';
  if (msg) out += '：' + msg;
  return makeErr(out);
}

function ensureMobileSearchOk(j, label) {
  const m = asMap(j);
  if (toInt(m.status, 0) !== 1) throw mobileSearchApiError(m, label);
  if (m.errcode !== undefined && m.errcode !== null && toInt(m.errcode, 0) !== 0) {
    throw mobileSearchApiError(m, label);
  }
  return m;
}

async function fetchMobileSearchJson(kind, label, q, page, pagesize) {
  const url = 'https://mobiles.kugou.com/api/v3/search/' + kind + '?' + encodeQuery({
    format: 'json',
    keyword: q,
    page: page,
    pagesize: pagesize,
    showtype: 1,
  });
  const j = await getJson(url, label, { headers: { 'Referer': 'https://www.kugou.com/' } });
  return ensureMobileSearchOk(j, label);
}

async function fetchMobileSongSearchPage(q, page, pagesize) {
  const j = await fetchMobileSearchJson('song', '搜索歌曲', q, page, pagesize);
  const data = asMap(j.data);
  let raw = asList(data.info);
  if (!raw.length) raw = asList(data.lists);
  return { raw: raw, total: toInt(data.total, raw.length) };
}

async function fetchMobileAlbumSearchPage(q, page, pagesize) {
  const j = await fetchMobileSearchJson('album', '搜索专辑', q, page, pagesize);
  const data = asMap(j.data);
  let raw = asList(data.info);
  if (!raw.length) raw = asList(data.lists);
  const items = raw.map(dtoAlbum).filter(function (a) { return a.id > 0 && a.name; });
  return { items: items, total: toInt(data.total, items.length) };
}

async function fetchMobileSpecialSearchPage(q, page, pagesize) {
  const j = await fetchMobileSearchJson('special', '搜索歌单', q, page, pagesize);
  const data = asMap(j.data);
  let raw = asList(data.info);
  if (!raw.length) raw = asList(data.lists);
  const items = raw.map(dtoPlaylist).filter(function (p) { return p.id > 0 && p.name; });
  return { items: items, total: toInt(data.total, items.length) };
}

async function searchPlaylists(keyword, offset, limit) {
  const q = clean(keyword);
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 30);
  if (!q) return pageResult([], 0, off, lim);
  const result = await fetchMobileSearchWindow(function (page, pagesize) {
    return fetchMobileSpecialSearchPage(q, page, pagesize);
  }, off, lim);
  if (off < result.total && !result.items.length) {
    throw makeErr('搜索歌单返回异常：结果总数为 ' + result.total + ' 但未解析出歌单');
  }
  return pageResult(result.items, result.total, off, lim);
}

// 手机端搜索接口单页返回上限为 30；offset/limit 不落在页边界时最多补拉后续页，避免少返回曲目。
async function fetchMobileSearchWindow(fetchPage, off, lim, fixedPageSize) {
  const ps = fixedPageSize && fixedPageSize > 0 ? fixedPageSize : lim;
  let page = Math.floor(off / ps) + 1;
  const rem = off % ps;
  const first = await fetchPage(page, ps);
  let items = first.items.slice(rem);
  let total = first.total;
  let reads = 1;
  while (items.length < lim && reads < 4) {
    const pageEnd = page * ps;
    const moreByTotal = total > 0 && pageEnd < off + lim && pageEnd < total;
    const moreUnknown = total <= 0 && first.items.length >= ps;
    if (!moreByTotal && !moreUnknown) break;
    page++;
    const next = await fetchPage(page, ps);
    if (!next.items.length) break;
    items = items.concat(next.items);
    if (next.total > total) total = next.total;
    reads++;
  }
  return { items: items.slice(0, lim), total: total };
}

// 专辑搜索接口在 page*pagesize 超过 500 时返回空页；使用 500 的约数作为上游页大小，保证尾页也可访问。
function albumSearchPageSize(lim) {
  const divisors = [20, 10, 5, 4, 2, 1];
  for (let i = 0; i < divisors.length; i++) {
    if (lim >= divisors[i]) return divisors[i];
  }
  return 1;
}

async function searchTracks(keyword, offset, limit) {
  const q = clean(keyword);
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 30);
  if (!q) return pageResult([], 0, off, lim);
  const result = await fetchMobileSearchWindow(async function (page, pagesize) {
    const r = await fetchMobileSongSearchPage(q, page, pagesize);
    return { items: normalizeTrackList(r.raw, ''), total: r.total };
  }, off, lim);
  flushCache();
  if (off < result.total && !result.items.length) {
    throw makeErr('搜索歌曲返回异常：结果总数为 ' + result.total + ' 但未解析出曲目');
  }
  return pageResult(result.items, result.total, off, lim);
}

async function searchArtists(keyword, offset, limit) {
  const q = clean(keyword);
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 50);
  if (!q) return pageResult([], 0, off, lim);
  const j = await fetchMobileSearchJson('singer', '搜索歌手', q, 1, 50);
  const data = j.data;
  let raw = Array.isArray(data) ? data : asList(asMap(data).info);
  if (!raw.length) raw = asList(asMap(data).lists);
  // 手机端歌手搜索固定返回相关度靠前的结果集，不提供真实分页；按实际返回数量计算 total 与 hasMore。
  const all = raw.map(dtoArtist).filter(function (a) { return a.id > 0 && a.name; });
  return pageResult(all.slice(off, off + lim), all.length, off, lim);
}

async function searchAlbums(keyword, offset, limit) {
  const q = clean(keyword);
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 30);
  if (!q) return pageResult([], 0, off, lim);
  const result = await fetchMobileSearchWindow(function (page, pagesize) {
    return fetchMobileAlbumSearchPage(q, page, pagesize);
  }, off, lim, albumSearchPageSize(lim));
  if (off < result.total && !result.items.length) {
    throw makeErr('搜索专辑返回异常：结果总数为 ' + result.total + ' 但未解析出专辑');
  }
  return pageResult(result.items, result.total, off, lim);
}

// ---------------- 歌单 / 榜单 / 推荐 ----------------
async function fetchSpecialInfo(id) {
  const url = 'https://mobiles.kugou.com/api/v3/special/info?' + encodeQuery({ specialid: id, plat: 0, area_code: 1 });
  const j = await getJson(url, '获取歌单信息');
  if (toInt(j.status, 0) !== 1 || !j.data) {
    throw makeErr('获取歌单信息失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : '（歌单不存在或已下架）'));
  }
  return asMap(j.data);
}

async function fetchSpecialSongsPage(id, page, pagesize) {
  const url = 'https://mobiles.kugou.com/api/v3/special/song?' + encodeQuery({
    specialid: id,
    page: page,
    pagesize: pagesize,
    version: '9108',
    plat: 0,
    area_code: 1,
  });
  const j = await getJson(url, '获取歌单曲目');
  if (toInt(j.status, 0) !== 1) {
    throw makeErr('获取歌单曲目失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : ''));
  }
  const d = asMap(j.data);
  return { raw: asList(d.info), total: toInt(d.total) };
}

function isChartId(id) {
  return toInt(id) >= CHART_ID_BASE;
}
function rankIdFromPlaylistId(id) {
  return toInt(id) - CHART_ID_BASE;
}

async function fetchRankListRaw() {
  const url = 'https://mobiles.kugou.com/api/v3/rank/list?' + encodeQuery({
    version: '9108',
    plat: 0,
    showtype: 2,
    parentid: 0,
    apiver: 6,
    area_code: 1,
  });
  const j = await getJson(url, '获取榜单列表');
  if (toInt(j.status, 0) !== 1) throw makeErr('获取榜单列表失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : ''));
  return asList(asMap(j.data).info);
}

async function fetchRankSongsPage(rankid, page, pagesize) {
  const url = 'https://mobiles.kugou.com/api/v3/rank/song?' + encodeQuery({
    rankid: rankid,
    page: page,
    pagesize: pagesize,
    version: '9108',
    plat: 0,
    area_code: 1,
  });
  const j = await getJson(url, '获取榜单曲目');
  if (toInt(j.status, 0) !== 1) throw makeErr('获取榜单曲目失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : ''));
  const d = asMap(j.data);
  return { raw: asList(d.info), total: toInt(d.total) };
}

async function fetchChartInfo(rankid) {
  const rawList = await fetchRankListRaw();
  for (let i = 0; i < rawList.length; i++) {
    const m = asMap(rawList[i]);
    if (toInt(m.rankid, toInt(m.id)) === toInt(rankid)) return m;
  }
  return null;
}

function chartPlaylistDto(raw) {
  const m = asMap(raw);
  const rankid = toInt(m.rankid, toInt(m.id));
  return {
    info: {
      id: CHART_ID_BASE + rankid,
      name: clean(stripHtml(toStr(m.rankname, toStr(m.name, '酷狗榜单')))) || '酷狗榜单',
      coverUrl: fixImage(toStr(m.imgurl, toStr(m.img_9, toStr(m.album_img_9, '')))),
      trackCount: toInt(m.songcount, toInt(m.song_count)),
      creatorName: '酷狗音乐',
      subscribed: false,
    },
    updateFrequency: clean(stripHtml(toStr(m.update_frequency, toStr(m.updateFrequency, '')))),
  };
}

async function chartsList() {
  const raw = await fetchRankListRaw();
  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const m = asMap(raw[i]);
    const rankid = toInt(m.rankid, toInt(m.id));
    if (rankid <= 0) continue;
    const item = chartPlaylistDto(m);
    out.push({ playlist: item.info, updateFrequency: item.updateFrequency });
  }
  return out;
}

async function fetchPlaylistWindowById(id, offset, limit) {
  const pid = toInt(id);
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 100);
  const page = Math.floor(off / lim) + 1;
  const rem = off % lim;
  let raw;
  let total;
  // 榜单 ID（900000000+）高于云歌单基线（800000000+），必须先按榜单判断，
  // 否则榜单会被误送进云歌单链路并报“未找到对应歌单”。
  if (isChartId(pid)) {
    const rankid = rankIdFromPlaylistId(pid);
    if (rankid <= 0) throw makeErr('无效的榜单 ID');
    const r = await fetchRankSongsPage(rankid, page, lim);
    raw = r.raw;
    total = r.total;
  } else if (pid >= CLOUD_PLAYLIST_ID_BASE) {
    return await cloudPlaylistTracksWindow(pid, offset, limit);
  } else {
    if (pid <= 0) throw makeErr('无效的歌单 ID');
    const r = await fetchSpecialSongsPage(pid, page, lim);
    raw = r.raw;
    total = r.total;
  }
  let items = normalizeTrackList(raw, '');
  flushCache();
  if (rem > 0) items = items.slice(rem, rem + lim);
  else items = items.slice(0, lim);
  return pageResult(items, total, off, lim);
}

async function playlistDetail(id) {
  const pid = toInt(id);
  if (pid <= 0) throw makeErr('无效的歌单 ID');
  if (isChartId(pid)) {
    const rankid = rankIdFromPlaylistId(pid);
    const chartRaw = await fetchChartInfo(rankid);
    if (!chartRaw) throw makeErr('未找到该榜单（可能已下架）');
    let info = chartPlaylistDto(chartRaw).info;
    const rawTracks = [];
    let total = 0;
    for (let page = 1; page <= 5; page++) {
      const r = await fetchRankSongsPage(rankid, page, 100);
      total = r.total || total;
      for (let i = 0; i < r.raw.length; i++) rawTracks.push(r.raw[i]);
      if (!r.raw.length || rawTracks.length >= total || rawTracks.length >= 500) break;
    }
    const tracks = normalizeTrackList(rawTracks, '');
    flushCache();
    info.trackCount = total || tracks.length;
    return { info: info, tracks: tracks };
  }
  if (pid >= CLOUD_PLAYLIST_ID_BASE) return await cloudPlaylistDetail(pid);
  const infoRaw = await fetchSpecialInfo(pid);
  let info = dtoPlaylist(infoRaw);
  const rawTracks = [];
  let total = toInt(infoRaw.songcount, info.trackCount);
  for (let page = 1; page <= 5; page++) {
    const r = await fetchSpecialSongsPage(pid, page, 100);
    if (r.total) total = r.total;
    for (let i = 0; i < r.raw.length; i++) rawTracks.push(r.raw[i]);
    if (!r.raw.length || rawTracks.length >= total || rawTracks.length >= 500) break;
  }
  const tracks = normalizeTrackList(rawTracks, info.coverUrl);
  flushCache();
  info.trackCount = Math.max(info.trackCount, total, tracks.length);
  return { info: info, tracks: tracks };
}

async function fetchHotPlaylists(offset, limit) {
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 30);
  const firstPage = Math.floor(off / 30) + 1;
  const lastPage = Math.floor((off + lim - 1) / 30) + 1;
  const all = [];
  let total = 0;
  for (let page = firstPage; page <= lastPage; page++) {
    const url = 'https://m.kugou.com/plist/index?' + encodeQuery({ json: 'true', page: page });
    const j = await getJson(url, '获取热门歌单');
    const plist = asMap(j.plist);
    const list = asMap(plist.list);
    total = toInt(list.total, total);
    const info = asList(list.info);
    for (let i = 0; i < info.length; i++) all.push(info[i]);
    if (info.length < 30) break;
  }
  const skip = off - (firstPage - 1) * 30;
  const sliced = all.slice(skip, skip + lim);
  const items = sliced.map(dtoPlaylist).filter(function (p) { return p.id > 0 && p.name; });
  return { items: items, total: total || off + items.length };
}

async function hotPlaylists(offset, limit) {
  const r = await fetchHotPlaylists(offset, limit);
  return r.items;
}

async function fetchHomeData() {
  const url = 'https://m.kugou.com/?' + encodeQuery({ json: 'true' });
  const j = await getJson(url, '获取酷狗首页推荐');
  return asMap(j);
}

async function recommendPlaylists() {
  try {
    const home = await fetchHomeData();
    const special = asMap(home.special);
    const list = asMap(special.list);
    const raw = asList(list.info);
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const m = asMap(raw[i]);
      const p = dtoPlaylist({
        specialid: m.specialid,
        specialname: m.specialname,
        imgurl: m.imgurl,
        songcount: m.songcount,
        username: m.username,
        nickname: m.nickname,
      });
      if (p.id > 0 && p.name) out.push(p);
    }
    if (out.length) return out;
  } catch (_) {
    // 首页推荐不可用时降级为热门歌单，均为真实接口数据
  }
  const hot = await fetchHotPlaylists(0, 10);
  return hot.items;
}

async function recommendDaily() {
  const home = await fetchHomeData();
  const raw = asList(home.data);
  const items = normalizeTrackList(raw, '');
  flushCache();
  return items;
}

// ---------------- 艺人 / 专辑 ----------------
async function fetchSingerInfo(singerid) {
  const url = 'https://mobiles.kugou.com/api/v3/singer/info?' + encodeQuery({ singerid: singerid, plat: 0, area_code: 1 });
  const j = await getJson(url, '获取歌手信息');
  if (toInt(j.status, 0) !== 1 || !j.data) {
    throw makeErr('获取歌手信息失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : '（歌手不存在）'));
  }
  return asMap(j.data);
}

async function fetchSingerSongsPage(singerid, page, pagesize) {
  const url = 'https://mobiles.kugou.com/api/v3/singer/song?' + encodeQuery({
    singerid: singerid,
    page: page,
    pagesize: pagesize,
    version: '9108',
    plat: 0,
    area_code: 1,
  });
  const j = await getJson(url, '获取歌手歌曲');
  if (toInt(j.status, 0) !== 1) throw makeErr('获取歌手歌曲失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : ''));
  const d = asMap(j.data);
  return { raw: asList(d.info), total: toInt(d.total) };
}

async function artistDetail(id) {
  const sid = toInt(id);
  if (sid <= 0) throw makeErr('无效的歌手 ID');
  const infoRaw = await fetchSingerInfo(sid);
  const artist = dtoArtist(infoRaw);
  let hotSongs = [];
  try {
    const r = await fetchSingerSongsPage(sid, 1, 10);
    hotSongs = normalizeTrackList(r.raw, '');
    flushCache();
  } catch (e) {
    throw makeErr('获取歌手热门歌曲失败：' + cleanMsg(e));
  }
  return { artist: artist, hotSongs: hotSongs };
}

async function artistSongs(id, offset, limit) {
  const sid = toInt(id);
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 100);
  if (sid <= 0) return pageResult([], 0, off, lim);
  const page = Math.floor(off / lim) + 1;
  const rem = off % lim;
  const r = await fetchSingerSongsPage(sid, page, lim);
  let items = normalizeTrackList(r.raw, '');
  flushCache();
  if (rem > 0) items = items.slice(rem, rem + lim);
  else items = items.slice(0, lim);
  return pageResult(items, r.total || items.length, off, lim);
}

async function fetchAlbumInfo(albumid) {
  const url = 'https://mobiles.kugou.com/api/v3/album/info?' + encodeQuery({ albumid: albumid, plat: 0, area_code: 1 });
  const j = await getJson(url, '获取专辑信息');
  if (toInt(j.status, 0) !== 1 || !j.data) {
    throw makeErr('获取专辑信息失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : '（专辑不存在）'));
  }
  return asMap(j.data);
}

async function fetchAlbumSongsPage(albumid, page, pagesize) {
  const url = 'https://mobiles.kugou.com/api/v3/album/song?' + encodeQuery({
    albumid: albumid,
    page: page,
    pagesize: pagesize,
    version: '9108',
    plat: 0,
    area_code: 1,
  });
  const j = await getJson(url, '获取专辑歌曲');
  if (toInt(j.status, 0) !== 1) throw makeErr('获取专辑歌曲失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : ''));
  const d = asMap(j.data);
  return { raw: asList(d.info), total: toInt(d.total) };
}

async function albumDetail(id) {
  const aid = toInt(id);
  if (aid <= 0) throw makeErr('无效的专辑 ID');
  const infoRaw = await fetchAlbumInfo(aid);
  const album = dtoAlbum(infoRaw);
  const r = await fetchAlbumSongsPage(aid, 1, 100);
  const tracks = normalizeTrackList(r.raw, album.coverUrl);
  flushCache();
  return { album: album, tracks: tracks };
}

// ---------------- 评论（只读） ----------------
function dtoComment(raw) {
  const m = asMap(raw);
  const like = asMap(m.like);
  return {
    commentId: toStr(m.id, toStr(m.comment_id, toStr(m.commentid))),
    userId: toInt(m.user_id, toInt(m.userid, toInt(m.uid))),
    nickname: clean(stripHtml(toStr(m.user_name, toStr(m.nickname, toStr(m.username, '匿名用户'))))) || '匿名用户',
    avatarUrl: fixImage(toStr(m.user_pic, toStr(m.userpic, toStr(m.avatar, '')))),
    content: stripHtml(toStr(m.content, toStr(m.text, ''))).replace(/\r/g, '').trim(),
    ipLocation: clean(toStr(m.location, toStr(m.ip_location, ''))),
    likedCount: toInt(m.like_count, toInt(like.likenum, toInt(like.count, toInt(m.likenum, 0)))),
    timeMs: parseDateMs(m.addtime !== undefined ? m.addtime : m.add_time),
  };
}

async function fetchCommentsPage(hash, lim, page) {
  const uid = state.auth ? toInt(state.auth.userId, 0) : 0;
  const url = 'https://mcomment.kugou.com/index.php?' + encodeQuery({
    r: 'commentsv2/getCommentWithLike',
    code: 'fc4be23b4e972707f36b8a828a93ba8a',
    extdata: hash,
    p: page,
    pagesize: lim,
    kugouid: uid,
    clientver: 2000,
  });
  const j = await getJson(url, '获取酷狗评论', { headers: { 'Referer': 'https://www.kugou.com/' } });
  const errCode = toInt(j.err_code, toInt(j.errcode, 0));
  if (errCode !== 0 && !Array.isArray(j.list)) {
    throw makeErr('获取酷狗评论失败' + (toStr(j.error) ? '：' + clean(toStr(j.error)) : '（错误码 ' + errCode + '）'));
  }
  const list = asList(j.list);
  const items = [];
  for (let i = 0; i < list.length; i++) {
    const c = dtoComment(list[i]);
    if (c.content) items.push(c);
  }
  const hotRaw = asList(j.hot_list && j.hot_list.length ? j.hot_list : j.hot);
  const hot = [];
  for (let i = 0; i < hotRaw.length; i++) {
    const c = dtoComment(hotRaw[i]);
    if (c.content) hot.push(c);
  }
  return {
    items: items,
    hot: hot,
    total: toInt(j.count, toInt(j.total, items.length)),
  };
}

async function commentsGet(songId, limit, offset) {
  const id = toInt(songId);
  if (id <= 0) throw makeErr('无效的曲目 ID，无法获取评论');
  let e = getLookup(id);
  if (!e || !e.hash) {
    try {
      e = await rebuildLookup(id);
    } catch (err) {
      throw makeErr('未找到该歌曲的酷狗评论检索标识，自动重建索引失败：' + cleanMsg(err));
    }
  }
  if (!e || !e.hash) throw makeErr('未找到该歌曲的酷狗评论检索标识，请重新搜索并播放后再试');
  const lim = clampLimit(limit, 50);
  const off = Math.max(0, toInt(offset));
  const page = Math.floor(off / lim) + 1;
  const rem = off % lim;
  const first = await fetchCommentsPage(e.hash, lim, page);
  let items = first.items;
  if (rem > 0) {
    try {
      const second = await fetchCommentsPage(e.hash, lim, page + 1);
      items = items.slice(rem).concat(second.items);
    } catch (_) {
      items = items.slice(rem);
    }
  }
  items = items.slice(0, lim);
  return {
    hot: page === 1 && rem === 0 ? first.hot : [],
    items: items,
    total: first.total,
  };
}

// ---------------- MV ----------------
async function mvDetail(id) {
  const vid = toInt(id);
  if (vid <= 0) throw makeErr('无效的 MV ID');
  const detailUrl = 'https://mobiles.kugou.com/api/v3/mv/detail?' + encodeQuery({
    video_id: vid,
    plat: 0,
    area_code: 1,
  });
  const dj = await getJson(detailUrl, '获取 MV 详情');
  const data = asMap(dj.data);
  const info = asMap(data.info);
  if (!Object.keys(info).length) throw makeErr('未找到该 MV 详情（可能已下架）');
  const hash = firstHash(info.hash, info.mvhash, data.hash);
  if (!hash) throw makeErr('该 MV 暂无可用的公开播放标识');
  const now = Date.now();
  const params = webSignedParams({
    cmd: 100,
    hash: hash,
    ext: 'mp4',
    ismp3: 1,
    ssl: 1,
    appid: 1058,
    srcappid: 2919,
    clientver: 20000,
    clienttime: now,
    mid: now,
    uuid: now,
    dfid: '-',
  });
  const playUrl = 'https://m3ws.kugou.com/api/v1/mv/infov2?' + encodeQuery(params);
  const pj = await getJson(playUrl, '获取 MV 播放地址', { headers: { 'Referer': 'https://m.kugou.com/' } });
  const mvdata = asMap(pj.mvdata);
  const urls = {};
  const qualities = [];
  for (const q in mvdata) {
    const qm = asMap(mvdata[q]);
    let down = fixStreamUrl(toStr(qm.downurl));
    if (!down && Array.isArray(qm.backupdownurl) && qm.backupdownurl.length) {
      down = fixStreamUrl(toStr(qm.backupdownurl[0]));
    }
    if (!down) continue;
    urls[q] = down;
    qualities.push({ key: q, url: down, bitrate: toInt(qm.bitrate, 0) });
  }
  if (!qualities.length) {
    const tip = clean(toStr(pj.error, toStr(pj.play_limit_tips, toStr(info.play_limit_tips, ''))));
    if (/付费|会员|VIP|版权|购买|受限/.test(tip)) {
      throw makeErr('该 MV 需要付费或会员权益（' + tip + '），插件不绕过付费与版权限制');
    }
    throw makeErr(tip ? ('该 MV 暂不可播放：' + tip) : '该 MV 暂无可用的公开播放地址（可能受版权限制）');
  }
  qualities.sort(function (a, b) { return b.bitrate - a.bitrate; });
  const best = qualities[0].url;
  const artists = asList(info.singers);
  let artistName = clean(stripHtml(toStr(info.singername, toStr(pj.singername, ''))));
  if (!artistName && artists.length) {
    const names = [];
    for (let i = 0; i < artists.length; i++) {
      const n = clean(toStr(asMap(artists[i]).name, toStr(asMap(artists[i]).singername)));
      if (n) names.push(n);
    }
    artistName = names.join(' / ');
  }
  if (!artistName) artistName = '未知歌手';
  let artistId = toInt(info.singerid, toInt(info.singer_id, 0));
  if (!artistId && artists.length) artistId = toInt(asMap(artists[0]).id, toInt(asMap(artists[0]).singerid));
  if (!artistId) {
    const authors = asList(pj.authors);
    if (authors.length) artistId = toInt(asMap(authors[0]).singerid, toInt(asMap(authors[0]).author_id));
  }
  let name = clean(stripHtml(toStr(info.videoname, toStr(info.songname, toStr(pj.songname, '')))));
  if (!name) name = '未知 MV';
  return {
    id: toInt(info.video_id, vid),
    name: name,
    artistName: artistName,
    artistId: artistId,
    coverUrl: fixImage(toStr(info.imgurl, toStr(info.mvpic, toStr(pj.mvicon, '')))),
    durationMs: toInt(info.mv_timelength, toInt(info.timelength, toInt(pj.timelength, 0))),
    playCount: toInt(info.history_heat, toInt(info.play_count, toInt(pj.play_count, 0))),
    publishTime: clean(toStr(info.publish_date, toStr(info.update_time, toStr(pj.publish_date, '')))),
    url: best,
    urls: urls,
    headers: Object.assign({}, STREAM_HEADERS),
  };
}

// ---------------- FM（公开推荐流） ----------------
function seededShuffle(list, seed) {
  const arr = list.slice();
  let s = (seed >>> 0) || 0x9e3779b9;
  for (let i = arr.length - 1; i > 0; i--) {
    s ^= s << 13; s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5; s >>>= 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

async function fetchFmPlistPage(page) {
  const url = 'https://m.kugou.com/plist/index?' + encodeQuery({ json: 'true', page: page, pagesize: 30 });
  const j = await getJson(url, '获取酷狗公开FM歌单');
  return asList(asMap(asMap(asMap(j.plist).list)).info);
}

async function buildFmPool(page) {
  const pool = [];
  const seen = {};
  function ingest(rawList, cover) {
    const items = normalizeTrackList(rawList, cover || '');
    for (let i = 0; i < items.length; i++) {
      const key = String(items[i].id);
      if (!seen[key]) {
        seen[key] = true;
        pool.push(items[i]);
      }
    }
  }
  let homeErr = null;
  let plistErr = null;
  let home = null;
  let plistInfo = [];
  try {
    home = await fetchHomeData();
  } catch (err) {
    homeErr = err;
  }
  if (home) {
    ingest(home.data, '');
    const specialInfo = asList(asMap(asMap(home.special).list).info);
    for (let i = 0; i < specialInfo.length; i++) {
      const sp = asMap(specialInfo[i]);
      ingest(sp.songs, toStr(sp.imgurl, toStr(sp.img_9, '')));
    }
  }
  try {
    plistInfo = await fetchFmPlistPage(page);
  } catch (err) {
    plistErr = err;
  }
  for (let i = 0; i < plistInfo.length; i++) {
    const pl = asMap(plistInfo[i]);
    ingest(pl.songs, toStr(pl.imgurl, toStr(pl.img_9, '')));
  }
  flushCache();
  if (!pool.length) {
    throw makeErr('获取酷狗公开FM推荐失败' + (homeErr || plistErr ? '：' + cleanMsg(homeErr || plistErr) : '（暂无公开推荐曲目）'));
  }
  return pool;
}

async function recommendFm() {
  const page0 = Math.max(1, toInt(state.fmPage, 1));
  const page = ((page0 - 1) % 20) + 1;
  const dislikedMap = {};
  const recentMap = {};
  for (let i = 0; i < state.fmDisliked.length; i++) dislikedMap[String(state.fmDisliked[i])] = true;
  for (let i = 0; i < state.fmRecent.length; i++) recentMap[String(state.fmRecent[i])] = true;
  function filterCandidates(pool) {
    const out = [];
    for (let i = 0; i < pool.length; i++) {
      const key = String(pool[i].id);
      if (!dislikedMap[key] && !recentMap[key]) out.push(pool[i]);
    }
    return out;
  }
  let pool = await buildFmPool(page);
  let candidates = filterCandidates(pool);
  let nextPage = page >= 20 ? 1 : page + 1;
  if (candidates.length < 10) {
    const fallbackPage = nextPage;
    try {
      const extra = await buildFmPool(fallbackPage);
      const seen = {};
      const merged = [];
      for (let i = 0; i < pool.length; i++) { seen[String(pool[i].id)] = true; merged.push(pool[i]); }
      for (let i = 0; i < extra.length; i++) {
        if (!seen[String(extra[i].id)]) merged.push(extra[i]);
      }
      pool = merged;
      candidates = filterCandidates(pool);
      nextPage = fallbackPage >= 20 ? 1 : fallbackPage + 1;
    } catch (_) {}
  } else if (pool.length <= candidates.length && candidates.length < 10) {
    // 与上一轮重合较多时不再额外请求
  }
  if (!candidates.length) {
    candidates = [];
    for (let i = 0; i < pool.length; i++) {
      if (!dislikedMap[String(pool[i].id)]) candidates.push(pool[i]);
    }
  }
  if (!candidates.length) throw makeErr('酷狗公开FM推荐暂无可播放曲目，请稍后重试');
  const round = toInt(state.fmRound, 0) + 1;
  state.fmRound = round;
  state.fmPage = nextPage;
  const picked = seededShuffle(candidates, (round * 2654435761 + page * 97) >>> 0).slice(0, 10);
  for (let i = 0; i < picked.length; i++) {
    state.fmRecent.push(picked[i].id);
  }
  if (state.fmRecent.length > FM_RECENT_LIMIT) state.fmRecent = state.fmRecent.slice(state.fmRecent.length - FM_RECENT_LIMIT);
  saveState();
  hostLog('recommend.fm 返回公开推荐曲目 ' + picked.length + ' 首（第 ' + page + ' 页）');
  return picked;
}

function fmTrash(id) {
  const tid = toInt(id);
  if (tid <= 0) throw makeErr('无效的曲目 ID');
  if (state.fmDisliked.indexOf(tid) < 0) state.fmDisliked.push(tid);
  if (state.fmDisliked.length > FM_DISLIKE_LIMIT) state.fmDisliked = state.fmDisliked.slice(state.fmDisliked.length - FM_DISLIKE_LIMIT);
  const kept = [];
  for (let i = 0; i < state.fmRecent.length; i++) if (state.fmRecent[i] !== tid) kept.push(state.fmRecent[i]);
  state.fmRecent = kept;
  saveState();
  hostLog('FM 已记录不喜欢 id=' + tid + '，后续公开推荐将排除该曲目');
  return { ok: true };
}

// ---------------- 登录（Cookie + 扫码） ----------------
function parsePairText(s) {
  const out = {};
  const parts = toStr(s).split(/[&;]/);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i].trim();
    if (!part) continue;
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

function getFieldCI(obj, names) {
  const m = asMap(obj);
  for (let i = 0; i < names.length; i++) {
    const target = names[i].toLowerCase();
    for (const k in m) {
      if (k.toLowerCase() !== target) continue;
      const v = toStr(m[k]).trim();
      if (v) return v;
    }
  }
  return '';
}

function parseKuGooValue(rawValue) {
  let value = toStr(rawValue).trim().replace(/^["']|["']$/g, '');
  value = value.replace(/^KuGoo\s*=\s*/i, '').trim();
  if (!value) return {};
  let decoded = safeDecode(value);
  if (!/(?:^|[&;])KugooID\s*=/i.test(decoded) && /%[0-9a-fA-F]{2}/.test(value)) {
    const again = safeDecode(decoded);
    if (/(?:^|[&;])KugooID\s*=/i.test(again)) decoded = again;
  }
  return parsePairText(decoded);
}

function parseCookieInput(raw) {
  let text = toStr(raw).replace(/^\ufeff/, '').trim();
  text = text.replace(/^cookie\s*:\s*/i, '').trim();
  if (!text) throw makeErr('请填写酷狗 Cookie');
  const normalized = text.replace(/[\r\n]+/g, '; ');

  let kugooRaw = '';
  let fullCookie = normalized;
  const km = /(?:^|[;]\s*)KuGoo\s*=\s*([^;]*)/i.exec(normalized);
  if (km) {
    kugooRaw = km[1].trim().replace(/^"(.*)"$/, '$1');
  } else if (text.indexOf('=') < 0) {
    // 直接粘贴纯 KuGoo 值（可能整串 URL 编码）
    if (safeDecode(text).indexOf('=') >= 0) {
      kugooRaw = text.trim();
      fullCookie = 'KuGoo=' + kugooRaw;
    } else {
      throw makeErr('Cookie 格式无效：请粘贴 KuGoo 值或包含 KuGoo 的整串 Cookie');
    }
  } else {
    // 可能直接粘贴 KuGoo 内部键值串（a_id=...&KugooID=...&t=...），也可能是旧式 userid/token Cookie
    const decodedRaw = safeDecode(text);
    if (/(?:^|[&;\s])KugooID\s*=/i.test(decodedRaw) || /(?:^|[&;\s])KugooId\s*=/i.test(decodedRaw) || /(?:^|[&;\s])t\s*=/i.test(decodedRaw)) {
      kugooRaw = text.trim();
      fullCookie = 'KuGoo=' + kugooRaw;
    }
  }

  const kugoo = kugooRaw ? parseKuGooValue(kugooRaw) : {};
  const pairs = parsePairText(normalized);
  const userId = toInt(
    getFieldCI(kugoo, ['KugooID', 'KugooId', 'kugoo_id', 'userid']),
    toInt(getFieldCI(pairs, ['KugooID', 'KugooId', 'kugoo_id', 'userid']))
  );
  const token = clean(getFieldCI(kugoo, ['t', 'token'])) || clean(getFieldCI(pairs, ['t', 'token']));
  if (!userId && !token) {
    throw makeErr('Cookie 缺少「KugooID」与「t」字段，请粘贴完整 KuGoo 值或整串 Cookie');
  }
  if (!userId) throw makeErr('Cookie 缺少「KugooID」字段，请粘贴完整 KuGoo 值或整串 Cookie');
  if (!token) throw makeErr('Cookie 缺少「t」字段，请粘贴完整 KuGoo 值或整串 Cookie');
  const appid = toInt(
    getFieldCI(kugoo, ['a_id', 'appid']),
    toInt(getFieldCI(pairs, ['a_id', 'appid']), 1005)
  ) || 1005;
  const ct = toInt(
    getFieldCI(kugoo, ['ct']),
    toInt(getFieldCI(pairs, ['ct']), Math.floor(Date.now() / 1000))
  ) || Math.floor(Date.now() / 1000);
  const nickname = clean(safeDecode(
    getFieldCI(kugoo, ['NickName', 'nickname']) || getFieldCI(pairs, ['NickName', 'nickname'])
  ));
  const avatar = fixImage(safeDecode(
    getFieldCI(kugoo, ['Pic', 'UserPic', 'pic']) || getFieldCI(pairs, ['Pic', 'UserPic', 'pic', 'avatar'])
  ));
  return {
    cookies: fullCookie,
    userId: userId,
    token: token,
    appid: appid,
    ct: ct,
    nickname: nickname,
    avatarUrl: avatar,
  };
}

function parseAuthJsonObject(raw) {
  const text = toStr(raw).replace(/^\ufeff/, '').trim();
  if (!text) return null;
  try {
    const j = JSON.parse(text);
    if (j && typeof j === 'object' && !Array.isArray(j)) return j;
  } catch (_) {}
  const km = /kg_auth\s*\(/.exec(text);
  if (km) {
    const start = text.indexOf('{', km.index + km[0].length);
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) {
      try {
        const j = JSON.parse(text.slice(start, end + 1));
        if (j && typeof j === 'object' && !Array.isArray(j)) return j;
      } catch (_) {}
    }
  }
  return null;
}

function extractKuGooRawFromText(raw) {
  let text = toStr(raw).replace(/^\ufeff/, '');
  text = text.replace(/\\"/g, '"').replace(/\\\//g, '/')
    .replace(/\\u003d/gi, '=').replace(/\\u0026/gi, '&');
  const m = /(?:^|[^A-Za-z0-9_])KuGoo\s*=\s*([^"'<>;\s\\]+)/i.exec(text);
  if (!m) return '';
  let val = m[1].trim();
  if (/^".*"$/.test(val) || /^'.*'$/.test(val)) val = val.slice(1, -1);
  return val;
}

function normalizeKuGooRaw(raw) {
  let val = toStr(raw).trim();
  if (!val) return '';
  val = val.replace(/^KuGoo\s*=\s*/i, '').trim();
  if (/^".*"$/.test(val) || /^'.*'$/.test(val)) val = val.slice(1, -1);
  return val.trim();
}

function headerStringsCI(headers, target) {
  const m = asMap(headers);
  const t = toStr(target).toLowerCase();
  const out = [];
  for (const k in m) {
    if (k.toLowerCase() !== t) continue;
    const v = m[k];
    if (Array.isArray(v)) {
      for (let i = 0; i < v.length; i++) {
        if (v[i] !== undefined && v[i] !== null) out.push(toStr(v[i]));
      }
    } else if (v !== undefined && v !== null) {
      out.push(toStr(v));
    }
  }
  return out;
}

function splitSetCookieHeader(raw) {
  const text = toStr(raw).replace(/\r/g, '\n');
  const lines = text.split('\n');
  const out = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const parts = line.split(/,\s*(?=[A-Za-z0-9_\-]+=)/);
    for (let j = 0; j < parts.length; j++) {
      const part = parts[j].trim();
      if (part) out.push(part);
    }
  }
  return out;
}

function parseAuthSetCookies(headers) {
  const vals = headerStringsCI(headers, 'set-cookie');
  const blocks = [];
  for (let i = 0; i < vals.length; i++) {
    const parts = splitSetCookieHeader(vals[i]);
    for (let j = 0; j < parts.length; j++) blocks.push(parts[j]);
  }
  const out = { kuGooRaw: '', pairs: {} };
  for (let i = 0; i < blocks.length; i++) {
    const first = blocks[i].split(';')[0].trim();
    const eq = first.indexOf('=');
    if (eq <= 0) continue;
    const name = first.slice(0, eq).trim();
    let value = first.slice(eq + 1).trim();
    if (/^".*"$/.test(value)) value = value.slice(1, -1);
    if (!name || !value) continue;
    if (name.toLowerCase() === 'kugoo') {
      if (!out.kuGooRaw) out.kuGooRaw = value;
    } else {
      out.pairs[name] = value;
    }
  }
  return out;
}

function pickAuthField(layers, names) {
  for (let i = 0; i < layers.length; i++) {
    const v = getFieldCI(layers[i], names);
    if (v) return v;
  }
  return '';
}

function parseAuthNumericField(layers, names, body, regex) {
  const raw = pickAuthField(layers, names);
  if (raw) return toInt(raw, null);
  if (regex) {
    const m = regex.exec(body);
    if (m) return toInt(m[1], null);
  }
  return null;
}

function pickAuthPositiveInt(layers, names) {
  const targets = {};
  for (let i = 0; i < names.length; i++) targets[names[i].toLowerCase()] = true;
  for (let i = 0; i < layers.length; i++) {
    const m = asMap(layers[i]);
    for (const k in m) {
      if (!targets[k.toLowerCase()]) continue;
      const n = toInt(m[k], 0);
      if (n > 0) return n;
    }
  }
  return 0;
}

function buildKugooCookie(userId, token, appid, ct, nickname, avatarUrl) {
  let inner = 'a_id=' + (toInt(appid, 1005) || 1005) +
    '&KugooID=' + toInt(userId) +
    '&ct=' + (toInt(ct) || Math.floor(Date.now() / 1000)) +
    '&t=' + toStr(token);
  if (nickname) inner += '&NickName=' + encodeURIComponent(toStr(nickname));
  if (avatarUrl) inner += '&Pic=' + encodeURIComponent(toStr(avatarUrl));
  return 'KuGoo=' + encodeURIComponent(inner);
}

function buildAuthResultFromProfile(profileRaw, candRaw, userId, token, appid, ct) {
  const profile = asMap(profileRaw);
  const cand = asMap(candRaw);
  const respUserId = toInt(profile.userid, toInt(profile.user_id, 0));
  if (respUserId > 0 && respUserId !== userId) {
    throw makeErr('酷狗登录校验返回的用户 ID 与本地凭证不一致，请重新登录', 'auth_invalid');
  }
  const nickname = clean(stripHtml(toStr(
    profile.nickname,
    toStr(profile.username, toStr(profile.name, toStr(cand.nickname, '')))
  ))) || ('酷狗用户' + userId);
  const avatarUrl = fixImage(toStr(
    profile.pic,
    toStr(profile.avatar, toStr(profile.user_pic, toStr(profile.head_img, toStr(cand.avatarUrl, ''))))
  ));
  let vip = cand.vip === true;
  if (toInt(profile.vip_type, 0) > 0 || toInt(profile.is_vip, 0) === 1 || toInt(profile.vip, 0) === 1) vip = true;
  const cookiesOut = buildKugooCookie(userId, token, appid, ct, nickname, avatarUrl);
  const appTokens = {};
  appTokens[String(appid)] = { appid: appid, token: token, ct: ct };
  return {
    user: {
      loggedIn: true,
      userId: userId,
      nickname: nickname,
      avatarUrl: avatarUrl,
      vip: vip,
    },
    saved: {
      cookies: cookiesOut,
      userId: userId,
      token: token,
      appid: appid,
      ct: ct,
      nickname: nickname,
      avatarUrl: avatarUrl,
      vip: vip,
      appTokens: appTokens,
    },
  };
}

async function validateAuthWithProfile(userId, token, appid, ct, candRaw) {
  const creds = {
    userId: userId,
    token: token,
    appid: appid,
    ct: ct,
    nickname: clean(toStr(asMap(candRaw).nickname, '')),
    avatarUrl: fixImage(toStr(asMap(candRaw).avatarUrl, '')),
    appTokens: {},
  };
  creds.appTokens[String(appid)] = { appid: appid, token: token, ct: ct };
  let profile;
  try {
    if (appid !== 1005) {
      throw makeErr('账号资料校验仅支持 appid=1005 凭证', 'auth_appid_mismatch');
    }
    profile = await fetchKugouProfile(creds);
  } catch (e) {
    const code = e && e.code ? toStr(e.code) : '';
    const msg = cleanMsg(e);
    if (code === 'auth_appid_mismatch') throw e;
    if (/2001[78]|token\s*(?:无效|失效|错误)|登录.*失效/i.test(msg)) {
      throw makeErr('Cookie 已失效或 token 无效（账号资料校验失败），请重新登录', 'auth_invalid');
    }
    if (/网络请求失败|网络|timeout|timed out|ECONN|ENOTFOUND/i.test(msg)) {
      throw makeErr('酷狗登录校验网络失败，请稍后重试', 'auth_network');
    }
    throw makeErr('酷狗登录校验未通过：账号资料接口返回异常（' + msg + '）', 'auth_response');
  }
  if (!isPlainObject(profile) || !Object.keys(profile).length) {
    throw makeErr('酷狗登录校验未通过：账号资料接口返回空数据，请稍后重试或重新登录', 'auth_response');
  }
  return buildAuthResultFromProfile(profile, candRaw, userId, token, appid, ct);
}

async function validateAuth(candRaw) {
  const cand = asMap(candRaw);
  const userId = toInt(cand.userId);
  const token = clean(toStr(cand.token));
  if (!userId || !token) throw makeErr('登录凭证不完整，请重新登录', 'auth_param');
  const appid = toInt(cand.appid, 1005) || 1005;
  const ct = toInt(cand.ct, Math.floor(Date.now() / 1000)) || Math.floor(Date.now() / 1000);
  const url = 'https://login-user.kugou.com/v1/autologin?' + encodeQuery({
    a_id: appid,
    userid: userId,
    t: token,
    ct: ct,
    callback: 'kg_auth',
    domain: 'kugou.com',
    plat: 4,
    dfid: '-',
  });
  let resp;
  try {
    resp = await rawRequest(url, {
      noCookie: true,
      userAgent: MUA,
      headers: { 'Referer': 'https://www.kugou.com/' },
    });
  } catch (_) {
    throw makeErr('酷狗登录校验网络失败，请稍后重试', 'auth_network');
  }
  const httpStatus = toInt(resp.status, 0);
  if (httpStatus < 200 || httpStatus >= 300) {
    throw makeErr('酷狗登录校验服务暂时不可用（HTTP ' + httpStatus + '），请稍后重试', 'auth_server');
  }
  const body = toStr(resp.body).replace(/^\ufeff/, '');
  const headerInfo = parseAuthSetCookies(resp.headers);
  const bodyObj = parseAuthJsonObject(body);
  let dataObj = {};
  if (bodyObj) {
    if (bodyObj.data && typeof bodyObj.data === 'object' && !Array.isArray(bodyObj.data)) {
      dataObj = asMap(bodyObj.data);
    } else if (typeof bodyObj.data === 'string' && bodyObj.data.trim()) {
      const parsedData = parseAuthJsonObject(bodyObj.data);
      if (parsedData) dataObj = parsedData;
    }
  }

  const kuGooCandidates = [];
  function addKuGooCandidate(raw) {
    const val = normalizeKuGooRaw(raw);
    if (val && kuGooCandidates.indexOf(val) < 0) kuGooCandidates.push(val);
  }
  addKuGooCandidate(headerInfo.kuGooRaw);
  addKuGooCandidate(extractKuGooRawFromText(body));
  if (bodyObj) {
    addKuGooCandidate(getFieldCI(bodyObj, ['KuGoo']));
    addKuGooCandidate(getFieldCI(dataObj, ['KuGoo']));
  }
  const kuGooObj = {};
  for (let i = 0; i < kuGooCandidates.length; i++) {
    const parsed = parseKuGooValue(kuGooCandidates[i]);
    for (const k in parsed) {
      if (kuGooObj[k] === undefined && parsed[k] !== '' && parsed[k] !== 'undefined' && parsed[k] !== 'null') {
        kuGooObj[k] = parsed[k];
      }
    }
  }
  const sources = [];
  if (bodyObj) sources.push(bodyObj);
  if (dataObj && Object.keys(dataObj).length) sources.push(dataObj);
  if (Object.keys(headerInfo.pairs).length) sources.push(headerInfo.pairs);
  if (Object.keys(kuGooObj).length) sources.push(kuGooObj);

  const errorCode = parseAuthNumericField(
    sources,
    ['error_code', 'errorCode', 'errcode'],
    body,
    /(?:error_code|errorCode|errcode)\s*["']?\s*[:=]\s*["']?(-?\d+)/i
  );
  if (errorCode !== null && errorCode !== 0) {
    throw makeErr('Cookie 已失效或 token 无效（错误码 ' + errorCode + '），请重新登录', 'auth_invalid');
  }
  const statusCode = parseAuthNumericField(
    sources,
    ['status'],
    body,
    /(?:^|[;,\s{'"])status\s*["']?\s*[:=]\s*["']?(-?\d+)/i
  );
  if (statusCode !== null && statusCode !== 0 && statusCode !== 1) {
    throw makeErr('Cookie 已失效或 token 无效（状态码 ' + statusCode + '），请重新登录', 'auth_invalid');
  }

  const respUserId = pickAuthPositiveInt(sources, ['KugooID', 'KugooId', 'kugoo_id', 'userid', 'uid', 'kugouid', 'user_id']);
  const respTokenRaw = pickAuthField(sources, ['t', 'token']);
  const respToken = clean(toStr(respTokenRaw));
  const hasKuGoo = kuGooCandidates.length > 0;
  const hasResponseCredential = !!(respUserId || respToken || hasKuGoo);
  if (!hasResponseCredential) {
    // 部分 appid=1005 登录态在 autologin 上只返回空回调 kg_auth()（无 JSON、无凭证）；
    // 此时改用该 appid 的账号资料接口验证 token 是否真实有效，避免误报 auth_response。
    if (appid === 1005) {
      return await validateAuthWithProfile(userId, token, appid, ct, cand);
    }
    if (!body.trim() && !headerStringsCI(resp.headers, 'set-cookie').length) {
      throw makeErr('酷狗登录校验返回空白响应，请稍后重试', 'auth_response');
    }
    throw makeErr('酷狗登录校验未通过：响应未包含用户 ID、token 或 KuGoo 凭证，请稍后重试', 'auth_response');
  }

  const respAppidRaw = pickAuthField(sources, ['a_id', 'appid']);
  const respAppid = toInt(respAppidRaw, 0);
  if (respAppid > 0 && respAppid !== appid) {
    throw makeErr(
      '酷狗登录校验发现凭证 appid=' + respAppid + ' 与当前校验 appid=' + appid + ' 不一致，已保留本地登录态，请使用匹配 appid 的登录凭证',
      'auth_appid_mismatch'
    );
  }

  const verifiedUserId = respUserId || userId;
  const verifiedToken = respToken || token;
  const verifiedAppid = appid;
  const verifiedCt = toInt(pickAuthField(sources, ['ct']), 0) || ct;
  const nickname = clean(safeDecode(pickAuthField(sources, ['UserName', 'NickName', 'nickname', 'username', 'user_name', 'name']))) ||
    clean(safeDecode(toStr(cand.nickname, ''))) || ('酷狗用户' + verifiedUserId);
  const avatarUrl = fixImage(safeDecode(pickAuthField(sources, ['Pic', 'UserPic', 'pic', 'avatarUrl', 'avatar', 'user_pic', 'head_img']))) ||
    fixImage(safeDecode(toStr(cand.avatarUrl, '')));
  let vip = false;
  const vipVal = pickAuthField(sources, ['isVip', 'vip', 'is_vip']);
  if (toInt(vipVal, 0) === 1 || clean(vipVal).toLowerCase() === 'true') vip = true;
  const cookiesOut = buildKugooCookie(verifiedUserId, verifiedToken, verifiedAppid, verifiedCt, nickname, avatarUrl);
  const appTokens = {};
  appTokens[String(verifiedAppid)] = {
    appid: verifiedAppid,
    token: verifiedToken,
    ct: verifiedCt,
  };
  return {
    user: {
      loggedIn: true,
      userId: verifiedUserId,
      nickname: nickname,
      avatarUrl: avatarUrl,
      vip: vip,
    },
    saved: {
      cookies: cookiesOut,
      userId: verifiedUserId,
      token: verifiedToken,
      appid: verifiedAppid,
      ct: verifiedCt,
      nickname: nickname,
      avatarUrl: avatarUrl,
      vip: vip,
      appTokens: appTokens,
    },
  };
}

let qrSessions = {};

const QR_LOGIN_PAGE = 'https://h5.kugou.com/apps/loginQRCode/html/index.html';
const QR_LOGIN_APPID = '1005';

function randomGuidV4() {
  const h = md5Hex(String(Date.now()) + '|' + String(Math.random()) + '|' + String(Math.random()));
  return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-a' + h.slice(17, 20) + '-' + h.slice(20, 32);
}

function randomUpper(n) {
  const chars = '1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let out = '';
  for (let i = 0; i < n; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
}

function newQrDevice() {
  const guid = randomGuidV4();
  return {
    mid: hexToDecimalString(md5Hex(guid)),
    uuid: '-',
    dfid: '-',
    appid: '1005',
    clientver: '20489',
    srcappid: '2919',
    dev: randomUpper(10),
  };
}

function collectSetCookiePairs(headers) {
  const out = {};
  const vals = headerStringsCI(headers, 'set-cookie');
  for (let i = 0; i < vals.length; i++) {
    const parts = splitSetCookieHeader(vals[i]);
    for (let j = 0; j < parts.length; j++) {
      const first = parts[j].split(';')[0].trim();
      const eq = first.indexOf('=');
      if (eq <= 0) continue;
      const name = first.slice(0, eq).trim();
      let value = first.slice(eq + 1).trim();
      if (!name || !value) continue;
      if (/^".*"$/.test(value)) value = value.slice(1, -1);
      out[name] = value;
    }
  }
  return out;
}

function cookieMapToHeader(map) {
  const m = asMap(map);
  const parts = [];
  for (const k in m) {
    if (!Object.prototype.hasOwnProperty.call(m, k)) continue;
    if (m[k] === undefined || m[k] === null || clean(toStr(m[k])) === '') continue;
    parts.push(k + '=' + toStr(m[k]));
  }
  return parts.join('; ');
}

function cookieMapValueCI(map, names) {
  const m = asMap(map);
  const targets = {};
  for (let i = 0; i < names.length; i++) targets[names[i].toLowerCase()] = true;
  for (const k in m) {
    if (!Object.prototype.hasOwnProperty.call(m, k)) continue;
    if (targets[k.toLowerCase()] && clean(toStr(m[k])) !== '') return m[k];
  }
  return '';
}

function officialQrUrl(key) {
  return QR_LOGIN_PAGE + '?appid=' + QR_LOGIN_APPID + '&qrcode=' + encodeURIComponent(key);
}

async function getJsonWithResponse(url, label, opts) {
  const resp = await rawRequest(url, opts);
  const status = toInt(resp.status, 0);
  if (status < 200 || status >= 300) {
    throw makeErr((label || '请求') + '失败（HTTP ' + status + '）');
  }
  const text = toStr(resp.body).replace(/^\ufeff/, '');
  let j;
  try {
    j = JSON.parse(text);
  } catch (_) {
    throw makeErr((label || '请求') + '返回异常（非 JSON 数据）');
  }
  return { json: j, resp: resp, body: text };
}

async function createQrLogin() {
  const dev = newQrDevice();
  const params = webSignedParams({
    dfid: dev.dfid,
    mid: dev.mid,
    uuid: dev.uuid,
    appid: dev.appid,
    clientver: dev.clientver,
    clienttime: Math.floor(Date.now() / 1000),
    type: 1,
    plat: 4,
    qrcode_txt: QR_LOGIN_PAGE + '?appid=' + QR_LOGIN_APPID + '&',
    srcappid: dev.srcappid,
    dev: dev.dev,
  });
  const url = 'https://login-user.kugou.com/v2/qrcode?' + encodeQuery(params);
  let wrapped;
  try {
    wrapped = await getJsonWithResponse(url, '获取登录二维码', {
      noCookie: true,
      userAgent: MUA,
      headers: { 'Referer': 'https://www.kugou.com/' },
    });
  } catch (e) {
    throw makeErr('获取酷狗登录二维码失败：' + cleanMsg(e));
  }
  const j = asMap(wrapped.json);
  const data = asMap(j.data);
  const key = clean(toStr(data.qrcode));
  if (!key) {
    const msg = clean(toStr(j.error, toStr(j.errmsg, toStr(j.message, ''))));
    const code = toInt(j.error_code, 0);
    throw makeErr('获取酷狗登录二维码失败' + (msg ? '：' + msg : (code ? '（错误码 ' + code + '）' : '')));
  }
  const setCookie = headerStringsCI(wrapped.resp.headers, 'set-cookie');
  const cookieMap = collectSetCookiePairs(wrapped.resp.headers);
  const qrUrl = officialQrUrl(key);
  const keys = Object.keys(qrSessions);
  if (keys.length >= 8) {
    let oldestKey = keys[0];
    let oldestAt = Infinity;
    for (let i = 0; i < keys.length; i++) {
      const s = asMap(qrSessions[keys[i]]);
      const at = toNum(s.createdAt, 0);
      if (at < oldestAt) {
        oldestAt = at;
        oldestKey = keys[i];
      }
    }
    delete qrSessions[oldestKey];
  }
  qrSessions[key] = {
    device: {
      mid: dev.mid,
      uuid: dev.uuid,
      dfid: dev.dfid,
      appid: dev.appid,
      clientver: dev.clientver,
      srcappid: dev.srcappid,
      dev: dev.dev,
    },
    cookies: cookieMap,
    setCookie: setCookie,
    url: qrUrl,
    qrcodeImg: toStr(data.qrcode_img),
    createdAt: Date.now(),
  };
  return {
    key: key,
    url: qrUrl,
    qrcodeImg: toStr(data.qrcode_img),
  };
}

function pickQrCredentialField(layers, names) {
  for (let i = 0; i < layers.length; i++) {
    const v = pickAuthField([layers[i]], names);
    if (v !== '' && v !== undefined && v !== null) return v;
  }
  return '';
}

function parseQrCredentialLayers(j, pollCookies, fallbackText) {
  const data = asMap(j && j.data);
  const nested = asMap(data.userinfo || data.user_info || data.user || data.info);
  const dataLayers = [data, nested];
  const kuGooRaw = clean(toStr(cookieMapValueCI(pollCookies, ['KuGoo']) || extractKuGooRawFromText(fallbackText)));
  const kuGoo = kuGooRaw ? parseKuGooValue(kuGooRaw) : {};
  const rawUid = pickQrCredentialField(dataLayers, ['userid', 'KugooID', 'KugooId', 'kugoo_id', 'kugouid', 'uid', 'user_id']) ||
    getFieldCI(kuGoo, ['KugooID', 'KugooId', 'kugoo_id', 'userid', 'uid']) ||
    cookieMapValueCI(pollCookies, ['userid', 'KugooID', 'KugooId', 'kugoo_id', 'uid']);
  const uid = toInt(rawUid, 0);
  const rawToken = pickQrCredentialField(dataLayers, ['token', 't']) ||
    getFieldCI(kuGoo, ['t', 'token']) ||
    cookieMapValueCI(pollCookies, ['token', 't']);
  const token = clean(toStr(rawToken));
  const rawAppid = pickQrCredentialField(dataLayers, ['a_id', 'appid']) || getFieldCI(kuGoo, ['a_id', 'appid']);
  const reportedAppid = toInt(rawAppid, 0);
  const qrCt = toInt(
    pickQrCredentialField(dataLayers, ['ct']) || getFieldCI(kuGoo, ['ct']),
    Math.floor(Date.now() / 1000)
  ) || Math.floor(Date.now() / 1000);
  const nickname = clean(safeDecode(toStr(
    pickQrCredentialField(dataLayers, ['nickname', 'NickName', 'nick_name', 'username', 'user_name', 'UserName', 'name']) ||
    getFieldCI(kuGoo, ['NickName', 'nickname'])
  )));
  const avatarUrl = fixImage(safeDecode(toStr(
    pickQrCredentialField(dataLayers, ['user_pic', 'pic', 'Pic', 'avatarUrl', 'avatar', 'head_img']) ||
    getFieldCI(kuGoo, ['Pic', 'UserPic', 'pic', 'avatar'])
  )));
  return {
    uid: uid,
    token: token,
    kuGooRaw: kuGooRaw,
    reportedAppid: reportedAppid,
    ct: qrCt,
    nickname: nickname,
    avatarUrl: avatarUrl,
  };
}

async function pollQrCredentialForAppid(session, key, appid) {
  const dev = session.device;
  const targetAppid = toInt(appid, 0);
  if (!targetAppid) return null;
  const params = webSignedParams({
    dfid: dev.dfid,
    mid: dev.mid,
    uuid: dev.uuid,
    appid: String(targetAppid),
    clientver: targetAppid === 3116 ? KG_CONCEPT_CLIENTVER : dev.clientver,
    clienttime: Math.floor(Date.now() / 1000),
    plat: 4,
    srcappid: dev.srcappid,
    qrcode: key,
    dev: dev.dev,
  });
  const reqOpts = {
    noCookie: true,
    userAgent: MUA,
    headers: { 'Referer': 'https://www.kugou.com/' },
  };
  const cookieHeader = cookieMapToHeader(session.cookies);
  if (cookieHeader) reqOpts.headers['Cookie'] = cookieHeader;
  let wrapped;
  try {
    wrapped = await getJsonWithResponse(
      'https://login-user.kugou.com/v2/get_userinfo_qrcode?' + encodeQuery(params),
      '查询扫码登录状态',
      reqOpts
    );
  } catch (e) {
    hostLog('扫码附加凭证请求失败 appid=' + targetAppid + ' code=' + toStr(e && e.code, 'network'));
    return null;
  }
  const j = asMap(wrapped.json);
  const data = asMap(j.data);
  const st = toInt(data.status, -1);
  const apiCode = toInt(j.error_code, toInt(j.errorCode, 0));
  if (st !== 4) {
    hostLog('扫码附加凭证未就绪 appid=' + targetAppid + ' status=' + st + ' errorCode=' + apiCode);
    return null;
  }
  const pollCookies = collectSetCookiePairs(wrapped.resp.headers);
  const parsed = parseQrCredentialLayers(j, pollCookies, wrapped.body);
  if (!parsed.uid || !parsed.token) {
    hostLog('扫码附加凭证字段不完整 appid=' + targetAppid);
    return null;
  }
  if (parsed.reportedAppid > 0 && parsed.reportedAppid !== targetAppid) {
    hostLog('扫码附加凭证 appid 不一致 expected=' + targetAppid + ' actual=' + parsed.reportedAppid);
    return null;
  }
  let res;
  try {
    res = await validateAuth({
      cookies: parsed.kuGooRaw ? ('KuGoo=' + encodeURIComponent(normalizeKuGooRaw(parsed.kuGooRaw))) : ('userid=' + parsed.uid + '; token=' + parsed.token),
      userId: parsed.uid,
      token: parsed.token,
      appid: targetAppid,
      ct: parsed.ct,
      nickname: parsed.nickname,
      avatarUrl: parsed.avatarUrl,
    });
  } catch (e) {
    hostLog('扫码附加凭证校验失败 appid=' + targetAppid + ' code=' + toStr(e && e.code, '') + ' errorCode=' + apiCode);
    return null;
  }
  if (!res || !res.saved || toInt(res.saved.appid, 0) !== targetAppid) return null;
  hostLog('扫码附加凭证获取成功 appid=' + targetAppid + ' fields=userId,token');
  return res.saved;
}

async function pollQrLogin(key) {
  const k = clean(toStr(key));
  if (!k) return { status: 'failed', message: '缺少二维码登录 key', rawStatus: -1, errorCode: '' };
  const session = qrSessions[k];
  if (!session || !session.device) {
    return {
      status: 'expired',
      message: '二维码已过期或登录会话已失效，请刷新二维码重试',
      rawStatus: 0,
      errorCode: '',
    };
  }
  const dev = session.device;
  const expectedAppid = toInt(dev.appid, 1005) || 1005;
  const params = webSignedParams({
    dfid: dev.dfid,
    mid: dev.mid,
    uuid: dev.uuid,
    appid: dev.appid,
    clientver: dev.clientver,
    clienttime: Math.floor(Date.now() / 1000),
    plat: 4,
    srcappid: dev.srcappid,
    qrcode: k,
    dev: dev.dev,
  });
  const reqOpts = {
    noCookie: true,
    userAgent: MUA,
    headers: { 'Referer': 'https://www.kugou.com/' },
  };
  const cookieHeader = cookieMapToHeader(session.cookies);
  if (cookieHeader) reqOpts.headers['Cookie'] = cookieHeader;
  let wrapped;
  try {
    wrapped = await getJsonWithResponse(
      'https://login-user.kugou.com/v2/get_userinfo_qrcode?' + encodeQuery(params),
      '查询扫码登录状态',
      reqOpts
    );
  } catch (e) {
    return { status: 'failed', message: '查询扫码状态失败：' + cleanMsg(e), reason: cleanMsg(e), rawStatus: -1, errorCode: '' };
  }
  const j = asMap(wrapped.json);
  const data = asMap(j.data);
  const st = toInt(data.status, -1);
  const apiCode = toInt(j.error_code, toInt(j.errorCode, 0));
  if (st === 0) {
    delete qrSessions[k];
    return { status: 'expired', message: '二维码已过期，请刷新后重试', rawStatus: st, errorCode: apiCode };
  }
  if (st === 1) {
    return { status: 'waiting', message: '等待使用酷狗音乐 App 扫码', rawStatus: st, errorCode: apiCode };
  }
  if (st === 2 || st === 3) {
    return { status: 'scanned', message: '已扫码，请在酷狗音乐 App 中确认登录', rawStatus: st, errorCode: apiCode };
  }
  if (st === 4) {
    const pollCookies = collectSetCookiePairs(wrapped.resp.headers);
    const parsed = parseQrCredentialLayers(j, pollCookies, wrapped.body);
    if (!parsed.uid || !parsed.token) {
      return {
        status: 'failed',
        message: '扫码已确认但未返回完整登录凭证，请刷新二维码重试',
        reason: 'missing_credentials',
        rawStatus: st,
        errorCode: apiCode,
      };
    }
    if (parsed.reportedAppid > 0 && parsed.reportedAppid !== expectedAppid) {
      return {
        status: 'failed',
        message: '扫码成功但返回凭证 appid=' + parsed.reportedAppid + ' 与登录 appid=' + expectedAppid + ' 不一致',
        reason: 'appid_mismatch',
        rawStatus: st,
        errorCode: apiCode,
      };
    }
    const cand = {
      cookies: parsed.kuGooRaw ? ('KuGoo=' + encodeURIComponent(normalizeKuGooRaw(parsed.kuGooRaw))) : ('userid=' + parsed.uid + '; token=' + parsed.token),
      userId: parsed.uid,
      token: parsed.token,
      appid: expectedAppid,
      ct: parsed.ct,
      nickname: parsed.nickname,
      avatarUrl: parsed.avatarUrl,
    };
    let res;
    try {
      res = await validateAuth(cand);
    } catch (e) {
      const reason = cleanMsg(e);
      hostLog('扫码登录校验失败 appid=' + expectedAppid + ' code=' + toStr(e && e.code, '') + ' reason=' + reason);
      return {
        status: 'failed',
        message: '扫码成功但登录态校验失败：' + reason,
        reason: reason,
        errorCode: e && e.code ? toStr(e.code) : apiCode,
        rawStatus: st,
      };
    }
    if (expectedAppid === 1005) {
      const liteSaved = await pollQrCredentialForAppid(session, k, 3116);
      if (liteSaved && liteSaved.appid === 3116) {
        if (!isPlainObject(res.saved.appTokens)) res.saved.appTokens = {};
        res.saved.appTokens['3116'] = {
          appid: 3116,
          token: liteSaved.token,
          ct: liteSaved.ct,
        };
      }
    }
    state.auth = res.saved;
    saveState();
    delete qrSessions[k];
    hostLog('扫码登录校验成功 appid=' + expectedAppid + ' tokens=' + Object.keys(asMap(res.saved.appTokens)).join(','));
    return { status: 'authorized', message: '登录成功', account: res.user, rawStatus: st, errorCode: apiCode };
  }
  const errMsg = clean(toStr(j.error, toStr(data.error, toStr(j.errmsg, toStr(j.message, '')))));
  return {
    status: 'failed',
    message: errMsg || ('扫码登录状态异常（status=' + st + (apiCode ? '，错误码 ' + apiCode : '') + '）'),
    rawStatus: st,
    errorCode: apiCode,
  };
}

function loggedOut() {
  return { loggedIn: false };
}
function clearAuth() {
  delete state.auth;
  saveState();
}

function cookieHelp() {
  return {
    mode: 'single',
    fields: ['KuGoo'],
    summary: '填写 KuGoo 值即可 | 也可以粘贴整串 Cookie',
    steps: '登录 kugou.com → F12 → 应用 / Application → Cookies → 复制 / Copy KuGoo 的值',
    placeholder: 'KuGoo 值 | 整串 Cookie',
  };
}

function exportCookie() {
  if (!state.auth || !state.auth.cookies || !clean(toStr(state.auth.cookies))) {
    throw makeErr('当前未登录，无法导出 Cookie');
  }
  return { cookie: toStr(state.auth.cookies) };
}

async function loginWithCookie(raw) {
  const cand = parseCookieInput(raw);
  const prev = state.auth ? Object.assign({}, state.auth) : null;
  const res = await validateAuth(cand);
  state.auth = res.saved;
  if (prev && toInt(prev.userId, 0) === toInt(res.saved.userId, 0)) {
    state.auth.appTokens = mergeAuthTokenMaps(prev, res.saved);
  }
  saveState();
  hostLog('Cookie 登录校验成功');
  return res.user;
}

async function fetchAccount() {
  if (!state.auth || !state.auth.cookies) return loggedOut();
  let res;
  try {
    res = await validateAuth(state.auth);
  } catch (e) {
    if (e && e.code === 'auth_invalid') {
      clearAuth();
      return loggedOut();
    }
    throw e;
  }
  const prevAuth = state.auth;
  const nextAuth = Object.assign({}, prevAuth, res.saved);
  nextAuth.appTokens = mergeAuthTokenMaps(prevAuth, res.saved);
  state.auth = nextAuth;
  saveState();
  return res.user;
}

async function logoutAccount() {
  const a = state.auth && typeof state.auth === 'object' ? state.auth : null;
  if (a) {
    const appid = toInt(a.appid, 1005) || 1005;
    const now = Math.floor(Date.now() / 1000);
    try {
      const url = 'https://loginservice.kugou.com/v2/loginout/?' + encodeQuery({
        a_id: appid,
        ct: now,
        domain: 'kugou.com',
      });
      await rawRequest(url, { noCookie: true, userAgent: MUA });
    } catch (_) {
      // 登出接口失败不阻塞本地清理
    }
  }
  delete state.auth;
  qrSessions = {};
  saveState();
  hostLog('已退出登录并清理本地凭证');
  return { ok: true };
}

// ---------------- 酷狗听书 / 播客 ----------------
const PODCAST_SHOW_MEMO_LIMIT = 160;
const podcastShowMemo = {};

function gatewayValueText(v) {
  if (v && typeof v === 'object') return JSON.stringify(v);
  return toStr(v);
}
function gatewaySignature(params, body) {
  const keys = Object.keys(params).filter(function (k) { return k !== 'signature'; }).sort();
  let joined = '';
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    joined += k + '=' + gatewayValueText(params[k]);
  }
  return md5Hex(GATEWAY_SIGN_SALT + joined + toStr(body) + GATEWAY_SIGN_SALT);
}

async function longaudioRequest(method, path, params, bodyObj, extraHeaders, label) {
  const base = 'https://gateway.kugou.com';
  const fullUrl = path.indexOf('http://') === 0 || path.indexOf('https://') === 0 ? path : base + path;
  const now = Math.floor(Date.now() / 1000);
  const p = Object.assign({
    dfid: '-',
    mid: '-',
    uuid: '-',
    appid: '1005',
    clientver: '20789',
    clienttime: now,
  }, asMap(params));
  const body = bodyObj === undefined ? '' : (typeof bodyObj === 'string' ? bodyObj : JSON.stringify(bodyObj));
  p.signature = gatewaySignature(p, body);
  const qs = [];
  for (const k in p) {
    if (!Object.prototype.hasOwnProperty.call(p, k)) continue;
    qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(gatewayValueText(p[k])));
  }
  const url = fullUrl + (fullUrl.indexOf('?') >= 0 ? '&' : '?') + qs.join('&');
  const headers = {
    'User-Agent': GATEWAY_UA,
    'dfid': '-',
    'clienttime': String(now),
    'mid': '-',
    'kg-rc': '1',
    'kg-thash': '5d816a0',
    'kg-rec': '1',
    'kg-rf': 'B9EDA08A64250DEFFBCADDEE00F8F25F',
  };
  const extra = asMap(extraHeaders);
  for (const k in extra) {
    if (extra[k] !== undefined && extra[k] !== null) headers[k] = String(extra[k]);
  }
  if (bodyObj !== undefined) headers['Content-Type'] = 'application/json';
  const resp = await rawRequest(url, {
    method: method || 'GET',
    headers: headers,
    body: bodyObj === undefined ? undefined : body,
    userAgent: GATEWAY_UA,
  });
  const status = toInt(resp.status, 0);
  const text = toStr(resp.body).replace(/^\ufeff/, '');
  let j = null;
  if (status >= 200 && status < 300) {
    try {
      j = JSON.parse(text);
    } catch (_) {
      throw makeErr((label || '听书接口') + '返回异常（非 JSON 数据）');
    }
  }
  const errText = j ? clean(toStr(j.errmsg, toStr(j.error_msg, toStr(j.error, toStr(j.msg, ''))))) : '';
  if (status < 200 || status >= 300) {
    throw makeErr((label || '听书接口') + '请求失败（HTTP ' + status + '）' + (errText ? '：' + errText : ''));
  }
  const st = j && j.status !== undefined && j.status !== null ? toInt(j.status, 0) : 1;
  const errcode = toInt(j && j.errcode, 0);
  const errorCode = toInt(j && j.error_code, 0);
  if (st !== 1 || errcode !== 0 || errorCode !== 0) {
    const code = errorCode || errcode;
    throw makeErr((label || '听书接口') + '返回异常' + (errText ? '：' + errText : '') + (code ? '（错误码 ' + code + '）' : ''));
  }
  return asMap(j);
}

function podcastAuthorName(raw, fallback) {
  const m = asMap(raw);
  const authors = asList(m.authors);
  const names = [];
  for (let i = 0; i < authors.length; i++) {
    const a = asMap(authors[i]);
    const base = asMap(a.base);
    const n = clean(stripHtml(toStr(a.author_name, toStr(a.authorName, toStr(a.name, toStr(base.author_name, toStr(base.name, '')))))));
    if (n && names.indexOf(n) < 0) names.push(n);
  }
  if (names.length) return names.join('、');
  return clean(stripHtml(toStr(m.author_name, toStr(m.authorName, toStr(m.SingerName, toStr(fallback, ''))))));
}

function podcastCoverOf(raw, fallback) {
  const m = asMap(raw);
  const trans = asMap(m.trans_param);
  let u = toStr(
    m.sizable_cover,
    toStr(m.sizable_cover_h5, toStr(m.album_sizable_cover, toStr(m.coverUrl, toStr(m.Image, toStr(trans.union_cover, toStr(m.cover, fallback || ''))))))
  );
  u = clean(stripHtml(u));
  if (!u) return '';
  if (u.indexOf('/') < 0 && u.indexOf('.') > 0) u = 'https://imge.kugou.com/stdmusic/400/' + u;
  return fixImage(u);
}

function rememberPodcastShow(show) {
  if (!show || !toInt(show.id)) return null;
  const sid = toInt(show.id);
  const key = String(sid);
  const old = asMap(podcastShowMemo[key]);
  const next = Object.assign({}, old);
  const fields = ['name', 'coverUrl', 'description', 'author', 'authorName'];
  for (let i = 0; i < fields.length; i++) {
    const f = fields[i];
    if (show[f]) next[f] = show[f];
  }
  if (toInt(show.audioTotal, 0) > 0) next.audioTotal = toInt(show.audioTotal);
  if (show.isPaid === true) next.isPaid = true;
  next.id = sid;
  next.showId = sid;
  next.showName = toStr(next.name);
  next.sourceId = 'kugou';
  if (!next.authorName && next.author) next.authorName = next.author;
  if (!next.author && next.authorName) next.author = next.authorName;
  if (!toInt(next.durationMs, 0)) next.durationMs = 0;
  podcastShowMemo[key] = next;
  const keys = Object.keys(podcastShowMemo);
  if (keys.length > PODCAST_SHOW_MEMO_LIMIT) {
    for (let i = 0; i < keys.length - PODCAST_SHOW_MEMO_LIMIT; i++) delete podcastShowMemo[keys[i]];
  }
  return next;
}

function toPodcastShow(raw, fallbackRaw) {
  const m = asMap(raw);
  const fb = asMap(fallbackRaw);
  const sid = toInt(m.album_id, toInt(m.AlbumID, toInt(m.id, toInt(fb.album_id, toInt(fb.AlbumID, 0)))));
  if (sid <= 0) return null;
  const old = asMap(podcastShowMemo[String(sid)]);
  const name = clean(stripHtml(toStr(
    m.album_name,
    toStr(m.AlbumName, toStr(m.name, toStr(fb.AlbumName, toStr(fb.album_name, old.name || '')))))
  )) || clean(toStr(old.name));
  if (!name) return null;
  const cover = podcastCoverOf(m, '') || podcastCoverOf(fb, '') || fixImage(toStr(old.coverUrl));
  const descRaw = toStr(m.mix_intro, toStr(m.intro, toStr(m.description, toStr(fb.intro, toStr(fb.mix_intro, fb.description || old.description || '')))));
  const desc = clean(stripHtml(descRaw)).slice(0, 300);
  const author = podcastAuthorName(m, podcastAuthorName(fb, old.author || old.authorName || ''));
  const audioTotal = toInt(m.audio_total, toInt(m.audioTotal, toInt(fb.audio_total, toInt(fb.audioTotal, old.audioTotal || 0))));
  const show = {
    id: sid,
    name: name,
    coverUrl: cover,
    description: desc,
    showId: sid,
    showName: name,
    author: author,
    authorName: author,
    durationMs: 0,
    audioTotal: audioTotal,
    sourceId: 'kugou',
  };
  if (toInt(m.is_pay, toInt(fb.is_pay, 0)) === 1 || old.isPaid === true) show.isPaid = true;
  return rememberPodcastShow(show);
}

function podcastChapterIsFree(ch) {
  const m = asMap(ch);
  const fp = toInt(m.fail_process, 0);
  const fp128 = m.fail_process_128 !== undefined && m.fail_process_128 !== null ? toInt(m.fail_process_128, fp) : fp;
  const status = toInt(m.status_128, toInt(m.status, 1));
  if (fp !== 0 || fp128 !== 0 || status === 0) return false;
  return true;
}

function pickPodcastChapter(list) {
  const arr = asList(list);
  let fallback = null;
  for (let i = 0; i < arr.length; i++) {
    const ch = asMap(arr[i]);
    if (!podcastChapterIsFree(ch)) continue;
    if (!fallback) fallback = ch;
    const payType = toInt(ch.pay_type, 0);
    const privilege = toInt(ch.privilege, 0);
    if (payType === 0 && privilege < 8) return ch;
  }
  return fallback;
}

function podcastChapterToEpisode(ch, showId, showName, fallbackCover, fallbackAuthor) {
  const raw = asMap(ch);
  if (!Object.keys(raw).length) return null;
  const sid = toInt(showId);
  const src = Object.assign({}, raw);
  if (!src.album_id) src.album_id = sid;
  if (!src.album_name && showName) src.album_name = showName;
  if (!src.author_name && fallbackAuthor) src.author_name = fallbackAuthor;
  if (fallbackCover && !src.album_sizable_cover) src.album_sizable_cover = fallbackCover;
  if ((src.durationMs === undefined || src.durationMs === null) && src.timelength !== undefined && src.timelength !== null) {
    src.durationMs = toInt(src.timelength, 0);
  }
  const ex = extractTrack(src, fallbackCover);
  if (!ex || !ex.dto || !ex.entry) return null;
  const dto = ex.dto;
  const entry = ex.entry;
  if (sid > 0) {
    dto.albumId = sid;
    entry.albumId = sid;
  }
  if (showName) {
    dto.albumName = showName;
    entry.albumName = showName;
  }
  if (fallbackCover && !dto.coverUrl) dto.coverUrl = fixImage(fallbackCover);
  if (fallbackCover && !entry.coverUrl) entry.coverUrl = fixImage(fallbackCover);
  const author = clean(stripHtml(toStr(raw.author_name, fallbackAuthor || (dto.artists && dto.artists[0] ? dto.artists[0].name : ''))));
  if ((!dto.artists || !dto.artists.length || dto.artists[0].name === '未知歌手') && author) {
    dto.artists = [{ id: sid > 0 ? sid : 0, name: author }];
    entry.artists = dto.artists;
  }
  entry.artistName = (dto.artists || []).map(function (a) { return toStr(a.name); }).filter(function (n) { return !!n; }).join(' / ') || author;
  rememberEntry(entry);
  const cover = fixImage(toStr(dto.coverUrl, fallbackCover || ''));
  return {
    showId: sid,
    showName: showName || '',
    episodeId: toInt(dto.id),
    coverUrl: cover,
    durationMs: toInt(dto.durationMs),
    author: author,
    authorName: author,
    sourceId: 'kugou',
    albumId: sid,
    albumName: showName || '',
    song: dto,
  };
}

async function fetchPodcastAlbumDetails(ids, label) {
  const unique = [];
  const arr = asList(ids);
  for (let i = 0; i < arr.length; i++) {
    const id = toInt(arr[i]);
    if (id > 0 && unique.indexOf(id) < 0) unique.push(id);
  }
  if (!unique.length) return [];
  const data = [];
  for (let i = 0; i < unique.length && i < 50; i++) data.push({ album_id: String(unique[i]) });
  const j = await longaudioRequest('POST', '/openapi/v2/broadcast', {}, {
    data: data,
    show_album_tag: 1,
    fields: 'album_name,album_id,category,authors,sizable_cover,intro,author_name,trans_param,album_tag,mix_intro,full_intro,is_publish',
  }, { 'KG-TID': '78' }, label || '听书节目详情');
  return asList(j.data);
}

async function fetchPodcastAlbumAudios(albumId, page, pageSize) {
  const j = await longaudioRequest('POST', '/longaudio/v2/album_audios', {}, {
    album_id: String(toInt(albumId)),
    area_code: 1,
    tagid: 0,
    page: Math.max(1, toInt(page, 1)),
    pagesize: Math.max(1, toInt(pageSize, 30)),
  }, { 'x-router': 'openapi.kugou.com', 'KG-TID': '78' }, '听书章节列表');
  return {
    total: toInt(j.total, 0),
    list: asList(j.data),
  };
}

async function fetchPodcastAudiosRange(albumId, start, end, pageSize) {
  const ps = Math.max(1, Math.min(50, toInt(pageSize, 30)));
  const from = Math.max(0, toInt(start));
  const to = Math.max(from, toInt(end));
  const firstPage = Math.floor(from / ps) + 1;
  const lastPage = Math.floor(to / ps) + 1;
  let collected = [];
  for (let p = firstPage; p <= lastPage; p++) {
    const r = await fetchPodcastAlbumAudios(albumId, p, ps);
    collected = collected.concat(r.list);
    if (!r.list.length || r.list.length < ps) break;
  }
  const offsetInFirstPage = from - (firstPage - 1) * ps;
  return collected.slice(offsetInFirstPage, offsetInFirstPage + (to - from + 1));
}

async function fetchPodcastRecommendAlbums(limit) {
  const lim = clampLimit(limit, 30);
  let lastErr = '';
  try {
    const j = await longaudioRequest('POST', '/longaudio/v1/home_new/daily_recommend', {
      module_id: 1,
      size: Math.max(lim, 10),
      page: 1,
    }, undefined, null, '听书每日推荐');
    const albums = asList(asMap(j.data).albums);
    if (albums.length) return albums;
  } catch (err) {
    lastErr = cleanMsg(err);
  }
  try {
    const j = await longaudioRequest('GET', '/longaudio/v1/album/list', {
      api_ver: 2,
      gender: 0,
      sort: 1,
      tag_id: 906,
      free: 1,
      status: 0,
      page: 1,
      page_size: Math.max(lim, 10),
    }, undefined, null, '听书推荐列表');
    const list = asList(asMap(j.data).data_list);
    if (list.length) return list;
  } catch (err) {
    lastErr = cleanMsg(err);
  }
  if (lastErr) throw makeErr('听书推荐获取失败：' + lastErr);
  return [];
}

async function searchPodcastShows(keyword, offset, limit) {
  const q = clean(keyword);
  const off = Math.max(0, toInt(offset));
  const lim = clampLimit(limit, 30);
  if (!q) return pageResult([], 0, off, lim);
  const searchMap = {};
  const uniqueIds = [];
  const pageSize = 30;
  let page = 1;
  let totalRaw = 0;
  let hasMoreResults = false;
  let lastErr = '';
  while (page <= 5 && uniqueIds.length < off + lim) {
    let j = null;
    try {
      j = await longaudioRequest('GET', '/complexsearch/v4/search/song', {
        area_code: 1,
        albumhide: 1,
        com_user_type: 0,
        privilegefilter: 0,
        dopicfull: 1,
        filter: 12,
        platform: 'AndroidFilter',
        tag: 'em',
        recver: 2,
        iscorrection: 1,
        search_ability: 223,
        sec_aggre: 1,
        sec_aggre_bitmap: 0,
        mode_ability: 1,
        nocollect: 1,
        user_type: 0,
        userid: '0',
        keyword: q,
        page: page,
        pagesize: pageSize,
        clientver: '20789',
      }, undefined, null, '听书搜索');
    } catch (err) {
      lastErr = cleanMsg(err);
      break;
    }
    const data = asMap(j.data);
    const lists = asList(data.lists);
    totalRaw = toInt(data.total, totalRaw);
    for (let i = 0; i < lists.length; i++) {
      const item = asMap(lists[i]);
      const aid = toInt(item.AlbumID, toInt(item.album_id, 0));
      if (aid <= 0) continue;
      const key = String(aid);
      if (!searchMap[key]) {
        searchMap[key] = item;
        uniqueIds.push(aid);
      }
    }
    hasMoreResults = lists.length > 0 && page * pageSize < totalRaw;
    if (!lists.length) {
      hasMoreResults = false;
      break;
    }
    if (uniqueIds.length >= off + lim) break;
    if (!hasMoreResults) break;
    page++;
  }
  if (!uniqueIds.length) {
    if (lastErr) throw makeErr('听书搜索失败：' + lastErr);
    return pageResult([], 0, off, lim);
  }
  const selectedIds = uniqueIds.slice(off, off + lim);
  if (!selectedIds.length) {
    return { items: [], total: off + (hasMoreResults ? 1 : 0), limit: lim, offset: off, hasMore: hasMoreResults };
  }
  let details = [];
  try {
    details = await fetchPodcastAlbumDetails(selectedIds, '听书节目详情');
  } catch (err) {
    hostLog('听书搜索补充节目详情失败：' + cleanMsg(err));
  }
  const detailMap = {};
  for (let i = 0; i < details.length; i++) {
    const d = asMap(details[i]);
    const id = toInt(d.album_id, 0);
    if (id > 0) detailMap[String(id)] = d;
  }
  const items = [];
  for (let i = 0; i < selectedIds.length; i++) {
    const id = selectedIds[i];
    const fb = searchMap[String(id)];
    const show = toPodcastShow(detailMap[String(id)] || fb, fb);
    if (show && show.id > 0 && show.name) items.push(show);
  }
  const more = hasMoreResults || uniqueIds.length > off + selectedIds.length;
  return {
    items: items,
    total: off + items.length + (more ? 1 : 0),
    limit: lim,
    offset: off,
    hasMore: more,
  };
}

async function recommendPodcasts(limit) {
  const lim = clampLimit(limit, 20);
  const albums = await fetchPodcastRecommendAlbums(lim);
  if (!albums.length) return [];
  const episodes = [];
  const seenShows = {};
  const seenEpisodes = {};
  let lastErr = '';
  let attempts = 0;
  for (let i = 0; i < albums.length && episodes.length < lim && attempts < 8; i++) {
    const album = asMap(albums[i]);
    const sid = toInt(album.album_id, 0);
    if (sid <= 0 || seenShows[String(sid)]) continue;
    seenShows[String(sid)] = true;
    attempts++;
    const show = toPodcastShow(album, null);
    if (!show) continue;
    try {
      const r = await fetchPodcastAlbumAudios(sid, 1, 3);
      const ch = pickPodcastChapter(r.list);
      if (!ch) continue;
      const ep = podcastChapterToEpisode(ch, sid, show.name, show.coverUrl, show.author);
      if (ep && !seenEpisodes[String(ep.song.id)]) {
        seenEpisodes[String(ep.song.id)] = true;
        episodes.push(ep);
      }
    } catch (err) {
      lastErr = cleanMsg(err);
    }
  }
  flushCache();
  if (!episodes.length && lastErr) throw makeErr('听书推荐暂无可用内容：' + lastErr);
  return episodes.slice(0, lim);
}

async function podcastEpisodes(showId, showName, offset, limit, asc) {
  const sid = toInt(showId);
  if (sid <= 0) throw makeErr('缺少听书节目 ID，无法拉取分集');
  const lim = clampLimit(limit, 50);
  const off = Math.max(0, toInt(offset));
  const wantAsc = asc !== false;
  const memo = asMap(podcastShowMemo[String(sid)]);
  let name = clean(stripHtml(showName)) || clean(toStr(memo.name));
  let cover = fixImage(toStr(memo.coverUrl));
  let author = clean(toStr(memo.author, toStr(memo.authorName)));
  if (!name || !cover || !author) {
    try {
      const details = await fetchPodcastAlbumDetails([sid], '听书节目详情');
      const show = toPodcastShow(details[0], null);
      if (show) {
        name = name || show.name;
        cover = cover || show.coverUrl;
        author = author || show.author;
      }
    } catch (err) {
      hostLog('听书分集补充节目信息失败 id=' + sid + '：' + cleanMsg(err));
    }
  }
  const first = await fetchPodcastAlbumAudios(sid, 1, lim);
  const total = toInt(first.total, 0);
  let rawItems = [];
  if (wantAsc) {
    if (total > 0 && off >= total) return [];
    if (off === 0) {
      rawItems = first.list.slice(0, lim);
    } else {
      const end = total > 0 ? Math.min(total - 1, off + lim - 1) : off + lim - 1;
      rawItems = await fetchPodcastAudiosRange(sid, off, end, lim);
    }
  } else {
    if (total > 0 && off >= total) return [];
    if (total <= 0) {
      if (off > 0) return [];
      rawItems = first.list.slice(0, lim).reverse();
    } else {
      const start = Math.max(0, total - off - lim);
      const end = total - off - 1;
      let ascItems = await fetchPodcastAudiosRange(sid, start, end, lim);
      ascItems.reverse();
      rawItems = ascItems;
    }
  }
  const episodes = [];
  for (let i = 0; i < rawItems.length; i++) {
    const ch = asMap(rawItems[i]);
    if (!name) name = clean(stripHtml(toStr(ch.album_name)));
    const ep = podcastChapterToEpisode(ch, sid, name || clean(stripHtml(toStr(ch.album_name))) || ('听书 ' + sid), cover, author);
    if (ep) episodes.push(ep);
  }
  flushCache();
  return episodes;
}

async function podcastDetail(showId) {
  const sid = toInt(showId);
  if (sid <= 0) throw makeErr('缺少听书节目 ID');
  const details = await fetchPodcastAlbumDetails([sid], '听书节目详情');
  const show = details.length ? toPodcastShow(details[0], null) : null;
  if (show) return show;
  const memo = asMap(podcastShowMemo[String(sid)]);
  if (toInt(memo.id, 0) > 0) return memo;
  throw makeErr('未找到该听书节目，ID ' + sid);
}

async function podcastSubscribed(limit, offset) {
  if (!state.auth || !state.auth.cookies) {
    throw makeErr('请先登录酷狗账号后查看听书订阅');
  }
  throw makeErr('酷狗暂未开放听书订阅列表的公开接口，当前无法读取账号订阅的播客与听书');
}

async function podcastRecentVoices(limit) {
  if (!state.auth || !state.auth.cookies) {
    throw makeErr('请先登录酷狗账号后查看听书最近收听');
  }
  throw makeErr('酷狗暂未开放听书最近收听的公开接口，当前无法读取账号最近收听记录');
}

// ---------------- 账号资料 / 等级 / 最近在听 ----------------
function kugouRsaRawHex(text, modulusHex) {
  if (typeof BigInt !== 'function') throw makeErr('当前运行环境不支持账号资料加密');
  const bytes = utf8EncodeBytes(text);
  const k = modulusHex.length / 2;
  if (bytes.length > k) throw makeErr('账号资料请求体过长');
  const zero = BigInt(0);
  const one = BigInt(1);
  const eight = BigInt(8);
  let value = zero;
  for (let i = 0; i < bytes.length; i++) value = (value << eight) + BigInt(bytes[i]);
  value = value << BigInt((k - bytes.length) * 8);
  const modulus = BigInt('0x' + modulusHex);
  const exponent = BigInt(65537);
  let result = one;
  let base = value % modulus;
  let exp = exponent;
  while (exp > zero) {
    if ((exp & one) !== zero) result = (result * base) % modulus;
    base = (base * base) % modulus;
    exp = exp >> one;
  }
  let hex = result.toString(16).toUpperCase();
  while (hex.length < k * 2) hex = '0' + hex;
  return hex;
}

function mergeAuthTokenMaps(oldAuth, newAuth) {
  const out = {};
  function put(id, tok, ctVal) {
    const appid = toInt(id, 0);
    const token = clean(toStr(tok));
    if (!appid || !token) return;
    out[String(appid)] = { appid: appid, token: token, ct: toInt(ctVal, 0) };
  }
  function absorb(a) {
    if (!isPlainObject(a)) return;
    const rawMap = asMap(a.appTokens);
    for (const k in rawMap) {
      if (!Object.prototype.hasOwnProperty.call(rawMap, k)) continue;
      const e = asMap(rawMap[k]);
      put(toInt(e.appid, toInt(k, 0)), e.token, e.ct);
    }
    const topAppid = toInt(a.appid, 0);
    if (topAppid && clean(toStr(a.token))) put(topAppid, a.token, a.ct);
  }
  absorb(oldAuth);
  absorb(newAuth);
  return out;
}

function currentAuthCreds() {
  const a = isPlainObject(state.auth) ? state.auth : null;
  if (!a) return null;
  let userId = toInt(a.userId, 0);
  let token = clean(toStr(a.token));
  let nickname = clean(toStr(a.nickname));
  let avatarUrl = fixImage(toStr(a.avatarUrl));
  let appid = toInt(a.appid, 0);
  let ct = toInt(a.ct, 0);
  const cookies = clean(toStr(a.cookies));
  let cookieCreds = null;
  if (cookies) {
    try {
      cookieCreds = parseCookieInput(cookies);
    } catch (_) {}
  }
  if (cookieCreds) {
    if (!userId) userId = toInt(cookieCreds.userId, 0);
    if (!token) token = clean(toStr(cookieCreds.token));
    if (!nickname) nickname = clean(toStr(cookieCreds.nickname));
    if (!avatarUrl) avatarUrl = fixImage(toStr(cookieCreds.avatarUrl));
    if (!appid) appid = toInt(cookieCreds.appid, 1005) || 1005;
    if (!ct) ct = toInt(cookieCreds.ct, 0);
  }
  if (!appid) appid = 1005;
  if (!userId || !token) return null;
  const appTokens = {};
  function put(id, tok, ctVal) {
    const aid = toInt(id, 0);
    const t = clean(toStr(tok));
    if (!aid || !t) return;
    appTokens[String(aid)] = { appid: aid, token: t, ct: toInt(ctVal, 0) };
  }
  if (cookieCreds && cookieCreds.token && (!cookieCreds.userId || toInt(cookieCreds.userId, 0) === userId)) {
    put(toInt(cookieCreds.appid, 1005) || 1005, cookieCreds.token, cookieCreds.ct);
  }
  const rawMap = asMap(a.appTokens);
  for (const k in rawMap) {
    if (!Object.prototype.hasOwnProperty.call(rawMap, k)) continue;
    const e = asMap(rawMap[k]);
    put(toInt(e.appid, toInt(k, 0)), e.token, e.ct);
  }
  put(appid, token, ct);
  return {
    userId: userId,
    token: token,
    nickname: nickname,
    avatarUrl: avatarUrl,
    appid: appid,
    ct: ct,
    appTokens: appTokens,
  };
}

function resolveCredsForAppid(creds, appid) {
  const target = toInt(appid, 0);
  if (!creds || !target) return null;
  const tokens = asMap(creds.appTokens);
  const entry = asMap(tokens[String(target)]);
  let token = clean(toStr(entry.token));
  let ct = toInt(entry.ct, 0);
  if (!token && toInt(creds.appid, 0) === target) {
    token = clean(toStr(creds.token));
    ct = toInt(creds.ct, 0);
  }
  if (!token) return null;
  return Object.assign({}, creds, {
    token: token,
    appid: target,
    ct: ct || toInt(creds.ct, 0),
  });
}

function authAppidDiagnostic(creds) {
  const ids = Object.keys(asMap(creds && creds.appTokens));
  const primary = creds ? toInt(creds.appid, 0) : 0;
  const parts = [];
  if (primary) parts.push(String(primary));
  for (let i = 0; i < ids.length; i++) {
    if (ids[i] !== String(primary)) parts.push(ids[i]);
  }
  return parts.join(',') || '未知';
}

function requireResolvedCredsForAppid(creds, appid, label) {
  const resolved = resolveCredsForAppid(creds, appid);
  if (resolved) return resolved;
  throw makeErr(
    (label || '酷狗账号操作') + '需要 appid=' + appid + ' 的酷狗登录凭证；当前凭证 appid=' +
      authAppidDiagnostic(creds) + '，不同 appid 的 token 不能混用，本地登录态未清除，请重新登录酷狗账号获取匹配凭证',
    'auth_appid_mismatch'
  );
}

function emptyUserDetail() {
  return {
    userId: 0,
    nickname: '',
    avatarUrl: '',
    signature: '',
    follows: 0,
    followeds: 0,
    listenSongs: 0,
    birthdayMs: 0,
    province: 0,
    city: 0,
    recentSongs: [],
  };
}

// ---------------- 账号关系 / 收藏 | 账号网关（概念版 3116 或标准版 1005） ----------------
function requireKugouLogin(action) {
  const creds = currentAuthCreds();
  if (!creds) throw makeErr('查看酷狗' + action + '需要先登录');
  const lite = resolveCredsForAppid(creds, 3116);
  if (lite) return lite;
  const standard = resolveCredsForAppid(creds, 1005);
  if (standard) return standard;
  throw makeErr(
    '查看酷狗' + action + '需要 appid=1005 或 appid=3116 的登录凭证；当前凭证 appid=' +
      authAppidDiagnostic(creds) + ' 无法匹配，本地登录态未清除，请重新登录酷狗账号',
    'auth_appid_mismatch'
  );
}

function requireCloudActionLogin(action) {
  const creds = currentAuthCreds();
  if (!creds) throw makeErr('酷狗' + action + '需要先登录账号');
  return requireResolvedCredsForAppid(creds, 1005, '酷狗' + action);
}

function accountDeviceMid(creds) {
  return hexToDecimalString(md5Hex('kugou-account-mid-' + String(creds && creds.userId ? creds.userId : 0)));
}

function conceptGatewaySignature(params, body, salt) {
  const keys = Object.keys(params).filter(function (k) { return k !== 'signature'; }).sort();
  let joined = '';
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    joined += k + '=' + gatewayValueText(params[k]);
  }
  const signSalt = salt || CONCEPT_SIGN_SALT;
  return md5Hex(signSalt + joined + toStr(body) + signSalt);
}

function relationErrorText(code, errText, opts) {
  const o = opts && typeof opts === 'object' ? opts : { loginHint: !!opts };
  let out = errText ? '：' + errText : '';
  if (code) out += '（错误码 ' + code + '）';
  if (o.loginHint && (code === 20017 || code === 20018)) {
    const reqAppid = toInt(o.requestAppid, 0);
    const credAppid = toInt(o.credentialAppid, 0);
    if (reqAppid && credAppid && reqAppid !== credAppid) {
      out += '（请求 appid=' + reqAppid + ' 与登录凭证 appid=' + credAppid +
        ' 不一致，未清除本地登录态；请重新登录获取匹配 appid 的凭证）';
    } else {
      out += '（登录状态已失效，请重新登录）';
    }
  }
  return out;
}

async function conceptGatewayRequest(method, path, params, bodyObj, extraHeaders, label, creds) {
  const now = Math.floor(Date.now() / 1000);
  const c = creds || currentAuthCreds();
  const reqAppid = toInt(c && c.appid, 0);
  if (reqAppid !== 3116 && reqAppid !== 1005) {
    throw makeErr(
      (label || '酷狗账号接口') + '需要 appid=1005 或 appid=3116 的登录凭证；当前凭证 appid=' +
        authAppidDiagnostic(c) + '，本地登录态未清除，请重新登录酷狗账号',
      'auth_appid_mismatch'
    );
  }
  const isLite = reqAppid === 3116;
  const signSalt = isLite ? CONCEPT_SIGN_SALT : GATEWAY_SIGN_SALT;
  const clientver = isLite ? KG_CONCEPT_CLIENTVER : KG_ACCOUNT_CLIENTVER;
  const ua = isLite ? CONCEPT_UA : GATEWAY_UA;
  const mid = c ? accountDeviceMid(c) : '-';
  const p = Object.assign({
    dfid: '-',
    mid: mid,
    uuid: '-',
    appid: String(reqAppid),
    clientver: clientver,
    clienttime: now,
  }, asMap(params));
  const body = bodyObj === undefined ? '' : (typeof bodyObj === 'string' ? bodyObj : JSON.stringify(bodyObj));
  p.signature = conceptGatewaySignature(p, body, signSalt);
  const qs = [];
  for (const k in p) {
    if (!Object.prototype.hasOwnProperty.call(p, k)) continue;
    qs.push(encodeURIComponent(k) + '=' + encodeURIComponent(gatewayValueText(p[k])));
  }
  const url = 'https://gateway.kugou.com' + path + (path.indexOf('?') >= 0 ? '&' : '?') + qs.join('&');
  const headers = {
    'User-Agent': ua,
    'dfid': '-',
    'clienttime': String(now),
    'mid': mid,
    'kg-rc': '1',
    'kg-thash': '5d816a0',
    'kg-rec': '1',
  };
  if (isLite) {
    headers['KG-RFB'] = '0';
    headers['KG-TID'] = '700';
  } else {
    headers['kg-rf'] = 'B9EDA08A64250DEFFBCADDEE00F8F25F';
  }
  const extra = asMap(extraHeaders);
  for (const k in extra) {
    if (extra[k] !== undefined && extra[k] !== null) headers[k] = String(extra[k]);
  }
  if (bodyObj !== undefined) headers['Content-Type'] = 'application/json';
  const resp = await rawRequest(url, {
    method: method || 'GET',
    noCookie: true,
    headers: headers,
    body: bodyObj === undefined ? undefined : body,
    userAgent: ua,
  });
  const status = toInt(resp.status, 0);
  const text = toStr(resp.body).replace(/^\ufeff/, '');
  let j = null;
  if (status >= 200 && status < 300) {
    try {
      j = JSON.parse(text);
    } catch (_) {
      throw makeErr((label || '酷狗账号接口') + '返回异常（非 JSON 数据）');
    }
  }
  const errText = j ? clean(toStr(j.errmsg, toStr(j.error_msg, toStr(j.error, toStr(j.message, toStr(j.msg, '')))))) : '';
  if (status < 200 || status >= 300) {
    throw makeErr((label || '酷狗账号接口') + '请求失败（HTTP ' + status + '）' + (errText ? '：' + errText : ''));
  }
  const st = j && j.status !== undefined && j.status !== null ? toInt(j.status, 0) : 1;
  const code = toInt(j && j.error_code, 0) || toInt(j && j.errcode, 0);
  if (st !== 1 || code !== 0) {
    throw makeErr((label || '酷狗账号接口') + '返回异常' + relationErrorText(code, errText, {
      loginHint: true,
      requestAppid: reqAppid,
      credentialAppid: toInt(c && c.appid, 0),
    }));
  }
  return asMap(j);
}

function firstFiniteInt(values) {
  for (let i = 0; i < values.length; i++) {
    const v = values[i];
    if (v === undefined || v === null) continue;
    if (typeof v === 'string' && !clean(v)) continue;
    const n = Number(v);
    if (isFinite(n)) return Math.floor(n);
  }
  return null;
}

function firstText(values) {
  for (let i = 0; i < values.length; i++) {
    const s = clean(stripHtml(toStr(values[i], '')));
    if (s) return s;
  }
  return '';
}

function pickFollowField(m, ext, keys) {
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (m[k] !== undefined && m[k] !== null && clean(toStr(m[k], '')) !== '') return m[k];
    if (ext && ext[k] !== undefined && ext[k] !== null && clean(toStr(ext[k], '')) !== '') return ext[k];
  }
  return undefined;
}

function parseSocialListEnvelope(j, label) {
  const raw = j && j.data;
  if (Array.isArray(raw)) return { rows: raw, total: raw.length };
  const d = asMap(raw);
  let rows = null;
  if (Array.isArray(d.lists)) rows = d.lists;
  else if (Array.isArray(d.list)) rows = d.list;
  else if (Array.isArray(d.info)) rows = d.info;
  else if (Array.isArray(d.data)) rows = d.data;
  if (!rows) {
    const totalRaw = firstFiniteInt([d.total, d.count, d.total_count]);
    if (totalRaw === 0) rows = [];
    else throw makeErr(label + '返回结构异常（缺少列表数据）');
  }
  const totalRaw = firstFiniteInt([d.total, d.count, d.total_count, d.list_count]);
  const total = totalRaw === null ? rows.length : Math.max(totalRaw, rows.length);
  return { rows: rows, total: total };
}

function followRowIds(raw) {
  const m = asMap(raw);
  const ext = asMap(m.ext_params);
  if (!Object.keys(ext).length) Object.assign(ext, asMap(m.extra));
  const userId = toInt(pickFollowField(m, ext, ['userid', 'user_id', 'uid', 'target_userid', 'targetUserid']), 0);
  const singerId = toInt(pickFollowField(m, ext, ['singerid', 'singer_id', 'singerId', 'author_id', 'authorId', 'AuthorID']), 0);
  const idenType = firstFiniteInt([
    pickFollowField(m, ext, ['iden_type', 'idenType', 'identity_type']),
  ]);
  return { m: m, ext: ext, userId: userId, singerId: singerId, idenType: idenType };
}

function isFollowArtistRow(raw) {
  const ids = followRowIds(raw);
  if (ids.singerId <= 0) return false;
  if (ids.userId <= 0) return true;
  return ids.idenType === 1;
}

function mapFollowUserRow(raw) {
  const ids = followRowIds(raw);
  const m = ids.m;
  const ext = ids.ext;
  if (ids.userId <= 0) return null;
  const nickname = firstText([
    pickFollowField(m, ext, ['nickname', 'nick_name', 'nickName', 'name', 'username']),
  ]);
  const avatarUrl = fixImage(toStr(pickFollowField(m, ext, ['pic', 'k_pic', 'imgurl', 'img', 'avatar', 'avatarUrl', 'sizable_avatar']), ''));
  const signature = firstText([
    pickFollowField(m, ext, ['source_desc', 'signature', 'intro', 'description']),
  ]);
  const follows = firstFiniteInt([
    pickFollowField(m, ext, ['follows', 'follow_count', 'followCount']),
  ]);
  const followeds = firstFiniteInt([
    pickFollowField(m, ext, ['fans', 'fans_count', 'fanscount', 'followeds', 'followers', 'fansCount']),
  ]);
  return {
    userId: ids.userId,
    nickname: nickname,
    avatarUrl: avatarUrl,
    signature: signature,
    follows: follows === null ? 0 : follows,
    followeds: followeds === null ? 0 : followeds,
  };
}

function mapFollowArtistRow(raw) {
  const ids = followRowIds(raw);
  const m = ids.m;
  const ext = ids.ext;
  if (ids.singerId <= 0) return null;
  const name = firstText([
    pickFollowField(m, ext, ['nickname', 'singername', 'singer_name', 'singerName', 'author_name', 'authorName', 'name']),
  ]);
  const avatarUrl = fixImage(toStr(pickFollowField(m, ext, ['k_pic', 'pic', 'imgurl', 'img', 'avatar', 'sizable_avatar', 'avatarUrl']), ''));
  const briefDesc = firstText([
    pickFollowField(m, ext, ['source_desc', 'intro', 'signature', 'description', 'brief_desc']),
  ]);
  const albumCount = firstFiniteInt([pickFollowField(m, ext, ['album_count', 'albumcount', 'albumCount'])]);
  const mvCount = firstFiniteInt([pickFollowField(m, ext, ['mv_count', 'mvcount', 'mvCount', 'video_count'])]);
  return {
    id: ids.singerId,
    name: name || ('酷狗歌手' + ids.singerId),
    avatarUrl: avatarUrl,
    briefDesc: briefDesc,
    albumCount: albumCount === null ? 0 : albumCount,
    mvCount: mvCount === null ? 0 : mvCount,
  };
}

async function fetchKugouFollowsSnapshot(creds) {
  const now = Math.floor(Date.now() / 1000);
  const isLite = toInt(creds && creds.appid, 0) === 3116;
  const modulus = isLite ? KG_RSA_LITE_MODULUS : KG_RSA_STD_MODULUS;
  const p = kugouRsaRawHex(JSON.stringify({ clienttime: now, token: creds.token }), modulus);
  const body = {
    merge: 2,
    need_iden_type: 1,
    ext_params: 'k_pic,jumptype,singerid,score',
    userid: creds.userId,
    type: 0,
    id_type: 0,
    p: p,
  };
  const j = await conceptGatewayRequest('POST', '/v4/follow_list', {
    plat: '1',
    userid: creds.userId,
    token: creds.token,
  }, body, { 'x-router': 'relationuser.kugou.com' }, '获取酷狗关注列表', creds);
  const env = parseSocialListEnvelope(j, '获取酷狗关注列表');
  const users = [];
  const artists = [];
  const seenUser = {};
  const seenArtist = {};
  for (let i = 0; i < env.rows.length; i++) {
    const raw = env.rows[i];
    if (isFollowArtistRow(raw)) {
      const a = mapFollowArtistRow(raw);
      if (a && !seenArtist[String(a.id)]) {
        seenArtist[String(a.id)] = true;
        artists.push(a);
      }
    } else {
      const u = mapFollowUserRow(raw);
      if (u && !seenUser[String(u.userId)]) {
        seenUser[String(u.userId)] = true;
        users.push(u);
      }
    }
  }
  return { users: users, artists: artists, total: env.total, rawCount: env.rows.length };
}

async function fetchKugouFansSnapshot(creds) {
  const now = Math.floor(Date.now() / 1000);
  const isLite = toInt(creds && creds.appid, 0) === 3116;
  const appidUsed = isLite ? KG_LITE_APPID : '1005';
  const clientverUsed = isLite ? KG_CONCEPT_CLIENTVER : KG_ACCOUNT_CLIENTVER;
  const signSalt = isLite ? CONCEPT_SIGN_SALT : GATEWAY_SIGN_SALT;
  const ua = isLite ? CONCEPT_UA : GATEWAY_UA;
  const modulus = isLite ? KG_RSA_LITE_MODULUS : KG_RSA_STD_MODULUS;
  const requestAppid = toInt(appidUsed, 1005) || 1005;
  const key = md5Hex(appidUsed + signSalt + clientverUsed + now);
  const p = kugouRsaRawHex(JSON.stringify({ clienttime: now, token: creds.token }), modulus);
  const body = JSON.stringify({
    userid: creds.userId,
    dfid: '-',
    plat: 1,
    nickimg: 1,
    appid: Number(appidUsed),
    clientver: Number(clientverUsed),
    mid: accountDeviceMid(creds),
    clienttime: now,
    key: key,
    p: p,
  });
  const resp = await rawRequest('https://relationuser.kugou.com/v2/fans_list?dfid=-', {
    method: 'POST',
    noCookie: true,
    userAgent: ua,
    headers: {
      'Accept': '*/*',
      'Content-Type': 'application/json',
      'User-Agent': ua,
      'KG-THash': '1234abc',
      'KG-Rec': '1',
      'KG-RC': '1',
    },
    body: body,
  });
  const status = toInt(resp.status, 0);
  const text = toStr(resp.body).replace(/^\ufeff/, '');
  let j = null;
  if (status >= 200 && status < 300) {
    try {
      j = JSON.parse(text);
    } catch (_) {
      throw makeErr('获取酷狗粉丝列表返回异常（非 JSON 数据）');
    }
  }
  const errText = j ? clean(toStr(j.errmsg, toStr(j.error_msg, toStr(j.error, toStr(j.message, toStr(j.msg, '')))))) : '';
  if (status < 200 || status >= 300) {
    throw makeErr('获取酷狗粉丝列表请求失败（HTTP ' + status + '）' + (errText ? '：' + errText : ''));
  }
  const st = j && j.status !== undefined && j.status !== null ? toInt(j.status, 0) : 1;
  const code = toInt(j && j.error_code, 0) || toInt(j && j.errcode, 0);
  if (st !== 1 || code !== 0) {
    throw makeErr('获取酷狗粉丝列表返回异常' + relationErrorText(code, errText, {
      loginHint: true,
      requestAppid: requestAppid,
      credentialAppid: toInt(creds && creds.appid, 0) || requestAppid,
    }));
  }
  const env = parseSocialListEnvelope(asMap(j), '获取酷狗粉丝列表');
  const users = [];
  const seen = {};
  for (let i = 0; i < env.rows.length; i++) {
    const u = mapFollowUserRow(env.rows[i]);
    if (u && !seen[String(u.userId)]) {
      seen[String(u.userId)] = true;
      users.push(u);
    }
  }
  return { users: users, total: Math.max(env.total, users.length) };
}

function pagedSlice(list, limit, offset) {
  const lim = Math.min(100, Math.max(1, toInt(limit, 30) || 30));
  const off = Math.max(0, toInt(offset, 0));
  return asList(list).slice(off, off + lim);
}

async function userFollows(uid, limit, offset) {
  const creds = requireKugouLogin('关注列表');
  if (uid > 0 && uid !== creds.userId) throw makeErr('酷狗插件仅支持查看当前登录账号的关注列表');
  const snap = await fetchKugouFollowsSnapshot(creds);
  const out = pagedSlice(snap.users, limit, offset);
  hostLog('user.follows 返回 ' + out.length + ' 条');
  return out;
}

async function userFollowers(uid, limit, offset) {
  const creds = requireKugouLogin('粉丝列表');
  if (uid > 0 && uid !== creds.userId) throw makeErr('酷狗插件仅支持查看当前登录账号的粉丝列表');
  const snap = await fetchKugouFansSnapshot(creds);
  const out = pagedSlice(snap.users, limit, offset);
  hostLog('user.followers 返回 ' + out.length + ' 条');
  return out;
}

async function userSubscribedArtists(limit, offset) {
  const creds = requireKugouLogin('关注歌手列表');
  const snap = await fetchKugouFollowsSnapshot(creds);
  const out = pagedSlice(snap.artists, limit, offset);
  hostLog('user.subscribedArtists 返回 ' + out.length + ' 条');
  return out;
}

function parseCollectionListEnvelope(j, label) {
  const d = asMap(j && j.data);
  let rows = null;
  if (Array.isArray(d.list)) rows = d.list;
  else if (Array.isArray(d.lists)) rows = d.lists;
  else if (Array.isArray(d.info)) rows = d.info;
  else if (Array.isArray(d.data)) rows = d.data;
  else if (Array.isArray(j && j.data)) rows = j.data;
  if (!rows) {
    const totalRaw = firstFiniteInt([d.total, d.list_count, d.total_count, d.count]);
    if (totalRaw === 0) rows = [];
    else throw makeErr(label + '返回结构异常（缺少列表数据）');
  }
  const totalRaw = firstFiniteInt([d.total, d.list_count, d.total_count, d.count]);
  return { rows: rows, total: totalRaw === null ? rows.length : Math.max(totalRaw, rows.length) };
}

function isCollectionAlbumRow(raw) {
  const m = asMap(raw);
  const type = firstFiniteInt([m.type, m.list_type]);
  const source = firstFiniteInt([m.source, m.Source]);
  const musiclib = toInt(firstText([m.musiclib_id, m.musicLibId, m.musiclibid]), 0);
  // 明确的歌单类型（自建 0 / 收藏歌单 1）优先保留，避免异常的 source / musiclib 字段把正常歌单误过滤。
  if (type === 0 || type === 1) return false;
  if (type === 2) return true;
  return source === 2 || musiclib > 0;
}

// 收藏专辑接口需要比歌单列表更宽的专辑判定：即使上游省略 type，source=2 或 musiclib_id 也视为专辑。
function isSubscribedAlbumRow(raw) {
  const m = asMap(raw);
  const type = firstFiniteInt([m.type, m.list_type]);
  const source = firstFiniteInt([m.source, m.Source]);
  const musiclib = toInt(firstText([m.musiclib_id, m.musicLibId, m.musiclibid]), 0);
  return type === 2 || source === 2 || musiclib > 0;
}

function mapSubscribedAlbumRow(raw) {
  const m = asMap(raw);
  const nested = asMap(m.album_info || m.albumInfo);
  const trans = asMap(m.trans_param || m.transParam);
  const id = toInt(firstText([
    m.album_id, m.AlbumID, m.albumId, m.musiclib_id, m.musicLibId, m.list_create_listid,
    nested.album_id, nested.AlbumID, nested.albumId,
  ]), 0);
  if (!id) return null;
  const name = firstText([
    m.name, m.album_name, m.albumName, m.listname, m.specialname, m.special_name,
    nested.album_name, nested.name, m.author_name,
  ]);
  const coverRaw = firstText([
    m.sizable_cover, m.pic, m.cover, m.cover_url, m.coverUrl, m.imgurl, m.image, m.Image,
    nested.sizable_cover, nested.cover, trans.union_cover,
  ]);
  const artistName = firstText([
    m.author_name, m.authorName, m.SingerName, m.singername, m.singer_name,
    nested.author_name, nested.singer_name, m.list_create_username,
  ]);
  const publishRaw = m.publish_time !== undefined ? m.publish_time : (m.publishTime !== undefined ? m.publishTime : (m.publishtime !== undefined ? m.publishtime : (nested.publish_time !== undefined ? nested.publish_time : nested.publishTime)));
  const publishMs = publishRaw === undefined || publishRaw === null || clean(toStr(publishRaw)) === '' ? 0 : Math.floor(parseDateMs(publishRaw));
  return {
    id: id,
    name: name,
    coverUrl: fixImage(coverRaw),
    artistName: artistName,
    publishTimeMs: isFinite(publishMs) ? publishMs : 0,
  };
}

async function fetchKugouSubscribedAlbums(creds) {
  const pageSize = 100;
  const rows = [];
  for (let page = 1; page <= 20; page++) {
    const j = await conceptGatewayRequest('POST', '/v7/get_all_list', {
      plat: '1',
      userid: creds.userId,
      token: creds.token,
    }, {
      userid: creds.userId,
      token: creds.token,
      total_ver: 979,
      type: 2,
      page: page,
      pagesize: pageSize,
    }, { 'x-router': 'cloudlist.service.kugou.com' }, '获取酷狗收藏专辑', creds);
    const env = parseCollectionListEnvelope(j, '获取酷狗收藏专辑');
    for (let i = 0; i < env.rows.length; i++) rows.push(env.rows[i]);
    if (env.rows.length < pageSize || rows.length >= env.total) break;
  }
  const albums = [];
  const seen = {};
  for (let i = 0; i < rows.length; i++) {
    if (!isSubscribedAlbumRow(rows[i])) continue;
    const a = mapSubscribedAlbumRow(rows[i]);
    if (a && !seen[String(a.id)]) {
      seen[String(a.id)] = true;
      albums.push(a);
    }
  }
  return albums;
}

async function userSubscribedAlbums(limit, offset) {
  const base = currentAuthCreds();
  if (!base) throw makeErr('查看酷狗收藏专辑需要先登录');
  const creds = requireResolvedCredsForAppid(base, 1005, '查看酷狗收藏专辑');
  const albums = await fetchKugouSubscribedAlbums(creds);
  const out = pagedSlice(albums, limit, offset);
  hostLog('user.subscribedAlbums 返回 ' + out.length + ' 条');
  return out;
}

// 酷狗没有公开稳定的「我的动态」接口：/youth/v3/user/get_dynamic 是刷歌动态流，不是社交动态。
async function userEvents() {
  throw makeErr('酷狗插件暂不支持用户动态：未获取到稳定的「我的动态」公开接口');
}

// ---------------- 云歌单写入（新建 / 收藏 / 编辑 / 删除 / 曲目 / 排序 / 喜欢） ----------------
const CLOUD_PLAYLIST_ID_BASE = 800000000;
const CLOUD_PLAYLIST_MEMO_LIMIT = 64;
const CLOUD_PLAYLIST_SYNTH_OFFSET = 50000000; // 无 listid 的有效歌单使用 850000000..899999998 区间，避开 900000000+ 榜单
let cloudPlaylistMemo = {};
let cloudPlaylistGhostMemo = {};

function bytesToBase64(bytes) {
  const list = Array.isArray(bytes) ? bytes : [];
  const len = list.length;
  let out = '';
  for (let i = 0; i < len; i += 3) {
    const b0 = list[i] & 0xff;
    const has1 = i + 1 < len;
    const has2 = i + 2 < len;
    const b1 = has1 ? (list[i + 1] & 0xff) : 0;
    const b2 = has2 ? (list[i + 2] & 0xff) : 0;
    const n = (b0 << 16) | (b1 << 8) | b2;
    out += B64_CHARS.charAt((n >> 18) & 63) + B64_CHARS.charAt((n >> 12) & 63);
    out += has1 ? B64_CHARS.charAt((n >> 6) & 63) : '=';
    out += has2 ? B64_CHARS.charAt(n & 63) : '=';
  }
  return out;
}

let aesSboxCache = null;
function aesSboxTable() {
  if (aesSboxCache) return aesSboxCache;
  function xtime(x) { return ((x << 1) ^ ((x & 0x80) ? 0x1b : 0)) & 0xff; }
  function mul(a, b) {
    let p = 0;
    let x = a & 0xff;
    let y = b & 0xff;
    for (let i = 0; i < 8; i++) {
      if (y & 1) p ^= x;
      x = xtime(x);
      y >>= 1;
    }
    return p & 0xff;
  }
  function inv(a) {
    if (!a) return 0;
    let r = 1;
    let base = a;
    let e = 254;
    while (e > 0) {
      if (e & 1) r = mul(r, base);
      base = mul(base, base);
      e >>= 1;
    }
    return r;
  }
  function rotl8(x, n) { return ((x << n) | (x >> (8 - n))) & 0xff; }
  const table = [];
  for (let x = 0; x < 256; x++) {
    const b = inv(x);
    table.push((b ^ rotl8(b, 1) ^ rotl8(b, 2) ^ rotl8(b, 3) ^ rotl8(b, 4) ^ 0x63) & 0xff);
  }
  aesSboxCache = table;
  return table;
}

function aes128ExpandKey(keyBytes) {
  const w = [];
  for (let i = 0; i < 4; i++) {
    w.push([keyBytes[i * 4], keyBytes[i * 4 + 1], keyBytes[i * 4 + 2], keyBytes[i * 4 + 3]]);
  }
  let rcon = 1;
  for (let i = 4; i < 44; i++) {
    let t = w[i - 1].slice();
    if (i % 4 === 0) {
      const first = t[0];
      t[0] = t[1];
      t[1] = t[2];
      t[2] = t[3];
      t[3] = first;
      const sb = aesSboxTable();
      t[0] = sb[t[0]];
      t[1] = sb[t[1]];
      t[2] = sb[t[2]];
      t[3] = sb[t[3]];
      t[0] ^= rcon;
      rcon = ((rcon << 1) ^ ((rcon & 0x80) ? 0x1b : 0)) & 0xff;
    }
    w.push([
      w[i - 4][0] ^ t[0],
      w[i - 4][1] ^ t[1],
      w[i - 4][2] ^ t[2],
      w[i - 4][3] ^ t[3],
    ]);
  }
  return w;
}

function aesAddRoundKey(state, w, round) {
  for (let c = 0; c < 4; c++) {
    const col = w[round * 4 + c];
    state[c * 4] ^= col[0];
    state[c * 4 + 1] ^= col[1];
    state[c * 4 + 2] ^= col[2];
    state[c * 4 + 3] ^= col[3];
  }
}

function aesSubShiftRows(state) {
  const sb = aesSboxTable();
  for (let i = 0; i < 16; i++) state[i] = sb[state[i]];
  const old = state.slice();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      state[c * 4 + r] = old[((c + r) % 4) * 4 + r];
    }
  }
}

function aesMixColumns(state) {
  function xtime(x) { return ((x << 1) ^ ((x & 0x80) ? 0x1b : 0)) & 0xff; }
  for (let c = 0; c < 4; c++) {
    const i = c * 4;
    const a0 = state[i];
    const a1 = state[i + 1];
    const a2 = state[i + 2];
    const a3 = state[i + 3];
    const t = a0 ^ a1 ^ a2 ^ a3;
    state[i] = (a0 ^ t ^ xtime(a0 ^ a1)) & 0xff;
    state[i + 1] = (a1 ^ t ^ xtime(a1 ^ a2)) & 0xff;
    state[i + 2] = (a2 ^ t ^ xtime(a2 ^ a3)) & 0xff;
    state[i + 3] = (a3 ^ t ^ xtime(a3 ^ a0)) & 0xff;
  }
}

function aes128EncryptBlock(keyBytes, block) {
  const w = aes128ExpandKey(keyBytes);
  const state = block.slice();
  aesAddRoundKey(state, w, 0);
  for (let round = 1; round <= 9; round++) {
    aesSubShiftRows(state);
    aesMixColumns(state);
    aesAddRoundKey(state, w, round);
  }
  aesSubShiftRows(state);
  aesAddRoundKey(state, w, 10);
  return state;
}

function aes128CbcEncryptPkcs7(keyBytes, ivBytes, plainBytes) {
  const data = plainBytes.slice();
  const pad = 16 - (data.length % 16);
  for (let i = 0; i < pad; i++) data.push(pad);
  const out = [];
  let prev = ivBytes.slice();
  for (let off = 0; off < data.length; off += 16) {
    const block = [];
    for (let i = 0; i < 16; i++) block.push(data[off + i] ^ prev[i]);
    const enc = aes128EncryptBlock(keyBytes, block);
    for (let i = 0; i < 16; i++) out.push(enc[i]);
    prev = enc;
  }
  return out;
}

function randomCloudSeed() {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let seed = '';
  for (let i = 0; i < 6; i++) seed += chars.charAt(Math.floor(Math.random() * chars.length));
  return seed;
}

function kugouRsaPkcs1Hex(text, modulusHex) {
  if (typeof BigInt !== 'function') throw makeErr('当前运行环境不支持歌单信息加密');
  const bytes = utf8EncodeBytes(text);
  const k = modulusHex.length / 2;
  if (bytes.length > k - 11) throw makeErr('歌单信息请求体过长');
  const block = [0, 2];
  const padLen = k - 3 - bytes.length;
  for (let i = 0; i < padLen; i++) {
    const b = Math.floor(Math.random() * 255) + 1;
    block.push(b >= 1 && b <= 255 ? b : 1);
  }
  block.push(0);
  for (let i = 0; i < bytes.length; i++) block.push(bytes[i]);
  const zero = BigInt(0);
  const one = BigInt(1);
  const eight = BigInt(8);
  let value = zero;
  for (let i = 0; i < block.length; i++) value = (value << eight) + BigInt(block[i]);
  const modulus = BigInt('0x' + modulusHex);
  const exponent = BigInt(65537);
  let result = one;
  let base = value % modulus;
  let exp = exponent;
  while (exp > zero) {
    if ((exp & one) !== zero) result = (result * base) % modulus;
    base = (base * base) % modulus;
    exp = exp >> one;
  }
  let hex = result.toString(16).toUpperCase();
  while (hex.length < k * 2) hex = '0' + hex;
  return hex;
}

function cloudTokenCipher(token) {
  const seed = randomCloudSeed();
  const digest = md5Hex(seed);
  const keyBytes = utf8EncodeBytes(digest.slice(0, 16));
  const ivBytes = utf8EncodeBytes(digest.slice(16, 32));
  const plain = utf8EncodeBytes(JSON.stringify({ token: toStr(token) }));
  return {
    enckey: kugouRsaPkcs1Hex(seed, KG_RSA_STD_MODULUS),
    encstr: bytesToBase64(aes128CbcEncryptPkcs7(keyBytes, ivBytes, plain)),
  };
}

async function cloudGatewayCall(method, path, queryParams, bodyObj, extraHeaders, label, creds) {
  const q = asMap(queryParams);
  const reqAppid = toInt(q.appid, 1005) || 1005;
  const baseCreds = creds || currentAuthCreds();
  const appCreds = requireResolvedCredsForAppid(baseCreds, reqAppid, label || '酷狗云歌单请求');
  const reqToken = clean(toStr(q.token));
  if (reqToken && reqToken !== appCreds.token) {
    throw makeErr(
      (label || '酷狗云歌单请求') + '凭证不一致：请求 appid=' + reqAppid +
        ' 携带的 token 与本地该 appid 凭证不匹配，已阻止跨 appid 调用；本地登录态未清除',
      'auth_appid_mismatch'
    );
  }
  const fixedQuery = Object.assign({}, q, {
    appid: String(reqAppid),
    userid: appCreds.userId,
    token: appCreds.token,
  });
  try {
    return await longaudioRequest(method, path, fixedQuery, bodyObj, extraHeaders, label);
  } catch (e) {
    const msg = cleanMsg(e);
    const m = msg.match(/2001[78]/);
    if (m) {
      const credentialAppid = toInt(appCreds && appCreds.appid, 0) || reqAppid;
      if (credentialAppid !== reqAppid) {
        throw makeErr((label || '酷狗云歌单请求') + '失败：请求 appid=' + reqAppid +
          ' 与登录凭证 appid=' + credentialAppid + ' 不一致（错误码 ' + m[0] +
          '），未清除本地登录态；请重新登录获取匹配 appid 的凭证');
      }
      throw makeErr(label + '失败：登录状态已失效，请重新登录酷狗账号（错误码 ' + m[0] + '）');
    }
    throw e;
  }
}

async function cloudPost(path, bodyObj, creds, label, extraQuery, extraHeaders) {
  const base = creds || currentAuthCreds();
  const resolved = requireResolvedCredsForAppid(base, 1005, (label || '酷狗云歌单请求'));
  if (!base || toInt(base.appid, 0) !== 1005 || clean(toStr(base.token)) !== resolved.token) {
    throw makeErr(
      (label || '酷狗云歌单请求') + '凭证不一致：云歌单接口 appid=1005 必须使用 appid=1005 的本地凭证，已阻止跨 appid 调用；本地登录态未清除',
      'auth_appid_mismatch'
    );
  }
  const now = Math.floor(Date.now() / 1000);
  const q = Object.assign({
    appid: '1005',
    clientver: KG_ACCOUNT_CLIENTVER,
    clienttime: now,
    userid: resolved.userId,
    token: resolved.token,
  }, asMap(extraQuery));
  return await cloudGatewayCall('POST', path, q, bodyObj, extraHeaders || null, label, resolved);
}

function cloudPlaylistListId(row) {
  const m = asMap(row);
  return toInt(m.listid, toInt(m.list_id, toInt(m.listId, 0)));
}

function cloudPlaylistGidCandidates(row) {
  const m = asMap(row);
  const raw = [
    m.list_create_gid, m.global_collection_id, m.global_collectionid,
    m.gid, m.global_specialid, m.global_special_id,
  ];
  const out = [];
  const seen = {};
  for (let i = 0; i < raw.length; i++) {
    const gid = clean(toStr(raw[i], ''));
    if (!gid || seen[gid]) continue;
    if (/^\d+$/.test(gid) && !/collection/i.test(gid)) continue;
    seen[gid] = true;
    out.push(gid);
  }
  return out;
}

function cloudPlaylistGid(row) {
  const list = cloudPlaylistGidCandidates(row);
  // 收藏歌单的 global_collection_id 可能是当前账号的收藏壳 ID（里面没有曲目），
  // 源歌单的真实 global_collection_id 在 list_create_gid，因此优先返回 list_create_gid。
  return list.length ? list[0] : '';
}

function cloudPlaylistSpecialCandidates(row) {
  const m = asMap(row);
  const raw = [
    m.specialid, m.special_id, m.specialId,
    m.global_specialid, m.global_special_id,
    m.musiclib_id, m.musicLibId, m.musiclibid,
    m.from_listid,
    m.list_create_listid, m.create_listid,
  ];
  const out = [];
  const seen = {};
  for (let i = 0; i < raw.length; i++) {
    const sid = toInt(raw[i], 0);
    if (sid <= 0 || seen[String(sid)]) continue;
    seen[String(sid)] = true;
    out.push(sid);
  }
  return out;
}

function cloudPlaylistIsLikedRow(row) {
  const m = asMap(row);
  const isDef = toInt(m.is_def, toInt(m.isDef, 0));
  const type = toInt(m.type, toInt(m.list_type, 0));
  const name = clean(stripHtml(firstText([m.name, m.listname, m.specialname])));
  if (isDef === 2) return true;
  return type === 0 && name === '我喜欢' && cloudPlaylistListId(m) === 2;
}

function cloudPlaylistIsDefaultRow(row) {
  const m = asMap(row);
  const isDef = toInt(m.is_def, toInt(m.isDef, 0));
  const type = toInt(m.type, toInt(m.list_type, 0));
  const name = clean(stripHtml(firstText([m.name, m.listname, m.specialname])));
  if (isDef === 1) return true;
  return type === 0 && name === '默认收藏' && cloudPlaylistListId(m) === 1;
}

function cloudPlaylistSyntheticHostId(row) {
  const m = asMap(row);
  const key = [
    cloudPlaylistGid(m),
    cloudPlaylistSpecialCandidates(m).join(','),
    clean(stripHtml(firstText([m.name, m.listname, m.specialname, m.special_name]))),
    toInt(m.list_create_userid, toInt(m.create_userid, 0)),
  ].join('|');
  if (key === '|||' || key === '|||0') return 0;
  const digest = md5Hex(key).slice(0, 8);
  const n = parseInt(digest, 16);
  if (!isFinite(n)) return 0;
  return CLOUD_PLAYLIST_ID_BASE + CLOUD_PLAYLIST_SYNTH_OFFSET + (n % 49999999);
}

function cloudPlaylistHostId(row) {
  const m = asMap(row);
  const listid = cloudPlaylistListId(m);
  if (listid > 0) return CLOUD_PLAYLIST_ID_BASE + listid;
  const ghost = cloudPlaylistSyntheticHostId(m);
  if (ghost > 0 && !cloudPlaylistGhostMemo[String(ghost)]) memoCloudPlaylistRow(m);
  return ghost;
}

function pruneCloudPlaylistMemo() {
  let keys = Object.keys(cloudPlaylistMemo);
  if (keys.length > CLOUD_PLAYLIST_MEMO_LIMIT) {
    for (let i = 0; i < keys.length - CLOUD_PLAYLIST_MEMO_LIMIT; i++) delete cloudPlaylistMemo[keys[i]];
  }
  keys = Object.keys(cloudPlaylistGhostMemo);
  if (keys.length > CLOUD_PLAYLIST_MEMO_LIMIT) {
    for (let i = 0; i < keys.length - CLOUD_PLAYLIST_MEMO_LIMIT; i++) delete cloudPlaylistGhostMemo[keys[i]];
  }
}

function memoCloudPlaylistRow(row) {
  const m = asMap(row);
  const listid = cloudPlaylistListId(m);
  if (listid > 0) {
    cloudPlaylistMemo[String(listid)] = Object.assign({}, m, { listid: listid });
    pruneCloudPlaylistMemo();
    return;
  }
  const ghost = cloudPlaylistSyntheticHostId(m);
  if (ghost <= 0) return;
  cloudPlaylistGhostMemo[String(ghost)] = Object.assign({}, m, { __ghostHostId: ghost });
  pruneCloudPlaylistMemo();
}

function findCloudArrayAndTotal(data, keys, totalKeys) {
  let rows = null;
  let container = data;
  let emptyHit = null;
  for (let i = 0; i < keys.length; i++) {
    if (Array.isArray(data[keys[i]])) {
      if (!emptyHit) emptyHit = { rows: data[keys[i]], container: data };
      if (data[keys[i]].length > 0) {
        rows = data[keys[i]];
        container = data;
        break;
      }
    }
  }
  if (!rows) {
    const nestedKeys = ['info', 'data', 'list', 'lists', 'result'];
    for (let i = 0; i < nestedKeys.length && !rows; i++) {
      const nested = asMap(data[nestedKeys[i]]);
      if (!Object.keys(nested).length) continue;
      for (let j = 0; j < keys.length; j++) {
        if (Array.isArray(nested[keys[j]])) {
          if (!emptyHit) emptyHit = { rows: nested[keys[j]], container: nested };
          if (nested[keys[j]].length > 0) {
            rows = nested[keys[j]];
            container = nested;
            break;
          }
        }
      }
    }
  }
  if (!rows && emptyHit) {
    rows = emptyHit.rows;
    container = emptyHit.container;
  }
  let total = null;
  let sawZero = false;
  const scopes = [container, data];
  for (let i = 0; i < scopes.length && total === null; i++) {
    const values = [];
    for (let j = 0; j < totalKeys.length; j++) values.push(scopes[i][totalKeys[j]]);
    const n = firstFiniteInt(values);
    if (n !== null) {
      if (n > 0) total = n;
      else sawZero = true;
    }
  }
  if (total === null && sawZero) total = 0;
  return { rows: rows, total: total, container: container };
}

function extractCloudPlaylistRows(j) {
  const root = asMap(j);
  let rows = null;
  let total = null;
  let totalVer = 0;
  if (Array.isArray(root.data)) {
    rows = root.data;
    total = firstFiniteInt([root.total, root.count, root.list_count, root.total_count]);
  } else {
    const data = asMap(root.data);
    const found = findCloudArrayAndTotal(
      data,
      ['info', 'lists', 'list', 'data', 'playlists', 'rows'],
      ['total', 'count', 'list_count', 'total_count', 'totalCount', 'total_num', 'num']
    );
    rows = found.rows;
    total = found.total;
    const verScopes = [found.container, data, root];
    for (let i = 0; i < verScopes.length; i++) {
      const v = firstFiniteInt([verScopes[i].total_ver, verScopes[i].totalVer]);
      if (v !== null && v > 0) {
        totalVer = v;
        break;
      }
    }
  }
  // 非空列表却返回 total=0 时视为未给出可信总数，继续按页大小翻页，不能在第一页提前停止。
  if (total === 0 && rows && rows.length > 0) total = null;
  if (!rows) {
    if (total === 0) rows = [];
    else throw makeErr('获取酷狗账号歌单返回结构异常（缺少列表数据）');
  }
  return {
    rows: rows,
    total: total === null ? null : Math.max(total, rows.length),
    totalVer: totalVer,
  };
}

async function fetchCloudPlaylists(creds) {
  const rows = [];
  const seen = {};
  let total = 0;
  let totalKnown = false;
  let totalVer = 0;
  const pageSize = 100;
  for (let page = 1; page <= 50; page++) {
    const j = await cloudPost('/v7/get_all_list', {
      userid: creds.userId,
      token: creds.token,
      total_ver: 979,
      type: 2,
      page: page,
      pagesize: pageSize,
    }, creds, '获取酷狗账号歌单', { plat: '1', userid: creds.userId, token: creds.token }, {
      'x-router': 'cloudlist.service.kugou.com',
    });
    const env = extractCloudPlaylistRows(j);
    if (page === 1) {
      totalVer = env.totalVer;
      if (env.total !== null) {
        total = env.total;
        totalKnown = true;
      }
    }
    let added = 0;
    for (let i = 0; i < env.rows.length; i++) {
      const row = env.rows[i];
      const listid = cloudPlaylistListId(row);
      const key = listid > 0 ? String(listid) : ('row:' + page + ':' + i);
      if (seen[key]) continue;
      seen[key] = true;
      rows.push(row);
      memoCloudPlaylistRow(row);
      added++;
    }
    if (!env.rows.length) break;
    if (totalKnown && rows.length >= total) break;
    if (!totalKnown && env.rows.length < pageSize) break;
    if (added === 0) break;
  }
  return { rows: rows, total: totalKnown ? Math.max(total, rows.length) : rows.length, totalVer: totalVer };
}

function findCloudPlaylistRow(rows, listid) {
  const list = asList(rows);
  for (let i = 0; i < list.length; i++) {
    if (cloudPlaylistListId(list[i]) === listid) return list[i];
  }
  return null;
}

function findCloudPlaylistRowByHostId(rows, pid) {
  const list = asList(rows);
  for (let i = 0; i < list.length; i++) {
    if (cloudPlaylistHostId(list[i]) === pid) return list[i];
  }
  const listid = pid - CLOUD_PLAYLIST_ID_BASE;
  if (listid > 0 && listid < CLOUD_PLAYLIST_SYNTH_OFFSET && cloudPlaylistMemo[String(listid)]) {
    return cloudPlaylistMemo[String(listid)];
  }
  if (cloudPlaylistGhostMemo[String(pid)]) return cloudPlaylistGhostMemo[String(pid)];
  return null;
}

function mapCloudPlaylistDto(row, creds) {
  const m = asMap(row);
  const isLiked = cloudPlaylistIsLikedRow(m);
  const isDefault = cloudPlaylistIsDefaultRow(m);
  const isSystemOwned = isLiked || isDefault;
  // 账号系统歌单「我喜欢」(is_def=2) 与「默认收藏」(is_def=1) 属于账号自有系统歌单，
  // 不能被专辑判定误过滤；普通自建 / 收藏歌单保留（含空歌单、缺 listid 但有 gid/specialid 的有效歌单）。
  if (!isSystemOwned && isCollectionAlbumRow(m)) return null;
  const hostId = cloudPlaylistHostId(m);
  if (hostId <= 0) return null;
  const count = toInt(m.count, toInt(m.songcount, toInt(m.song_count, 0)));
  const listType = toInt(m.type, toInt(m.list_type, 0));
  const name = firstText([m.name, m.listname, m.specialname, m.special_name]) ||
    (isLiked ? '我喜欢' : (isDefault ? '默认收藏' : '未命名歌单'));
  const coverRaw = firstText([
    m.pic, m.cover, m.cover_url, m.coverUrl, m.imgurl, m.sizable_cover, m.img_9, m.album_img_9,
  ]);
  const creatorId = toInt(m.list_create_userid, toInt(m.create_userid, 0));
  let creatorName = firstText([m.list_create_username, m.create_username, m.nickname, m.username]);
  if (!creatorName) {
    if (listType === 1 && creatorId > 0) creatorName = '酷狗用户' + creatorId;
    else if (creds && creds.nickname) creatorName = creds.nickname;
    else creatorName = '酷狗音乐';
  }
  // subscribed 只表示真正订阅 / 收藏的他人歌单（listType=1）。
  // 「我喜欢」与「默认收藏」是账号系统歌单，即使上游 type 异常也绝不标成收藏歌单。
  const subscribed = listType === 1 && !isSystemOwned;
  const kind = isLiked
    ? 'liked'
    : (isDefault ? 'systemDefault' : (subscribed ? 'collected' : 'created'));
  return {
    id: hostId,
    name: clean(stripHtml(name)) || '未命名歌单',
    coverUrl: fixImage(coverRaw),
    trackCount: count,
    creatorName: clean(stripHtml(creatorName)) || '酷狗音乐',
    subscribed: subscribed,
    kind: kind,
  };
}

function requireUserCloudPlaylistRow(snap, listid) {
  const row = findCloudPlaylistRow(snap.rows, listid);
  if (row) return row;
  const memo = cloudPlaylistMemo[String(listid)];
  if (memo && isPlainObject(memo)) return memo;
  throw makeErr('未找到对应歌单（可能已删除或尚未同步），请刷新歌单列表后重试');
}

async function resolveOwnedCloudPlaylist(creds, pid, label) {
  const id = toInt(pid);
  if (id < CLOUD_PLAYLIST_ID_BASE) throw makeErr('该歌单不是当前酷狗账号的云歌单，无法' + label);
  const rawListid = id - CLOUD_PLAYLIST_ID_BASE;
  if (rawListid <= 0) throw makeErr('无效的歌单 ID');
  if (rawListid >= CLOUD_PLAYLIST_SYNTH_OFFSET) {
    throw makeErr('该歌单缺少云歌单 listid（仅含收藏来源标识），无法' + label);
  }
  const snap = await fetchCloudPlaylists(creds);
  const row = requireUserCloudPlaylistRow(snap, rawListid);
  return { listid: rawListid, row: row, snap: snap };
}

function normalizeCloudTrackRaw(raw) {
  const m = asMap(raw);
  const out = Object.assign({}, m);
  if (!out.album_audio_id && !out.AlbumAudioID && !out.MixSongID && !out.albumAudioId && !out.EMixSongID) {
    const mixId = toInt(m.mixsongid, toInt(m.mix_songid, 0));
    if (mixId > 0) out.album_audio_id = mixId;
  }
  if (!m.songname && !m.songName && !m.SongName && !m.audio_name && m.name) {
    const full = clean(stripHtml(toStr(m.name)));
    const sep = full.indexOf(' - ');
    if (sep > 0) {
      out.SingerName = clean(full.slice(0, sep));
      out.songname = clean(full.slice(sep + 3));
    }
  }
  if (Array.isArray(m.singerinfo) && m.singerinfo.length && !Array.isArray(m.authors) && !Array.isArray(m.Singers)) {
    const singers = [];
    for (let i = 0; i < m.singerinfo.length; i++) {
      const s = asMap(m.singerinfo[i]);
      const n = clean(stripHtml(toStr(s.name, '')));
      if (n) singers.push({ id: toInt(s.id, 0), name: n });
    }
    if (singers.length) out.Singers = singers;
  }
  const albumInfo = asMap(m.albuminfo);
  if (Object.keys(albumInfo).length && !m.album_info) {
    out.album_info = {
      album_id: toInt(albumInfo.id, toInt(m.album_id, 0)),
      album_name: clean(stripHtml(toStr(albumInfo.name, ''))),
      cover: toStr(albumInfo.cover, toStr(m.cover, '')),
    };
  }
  return out;
}

function extractCloudTrackEnvelope(j, label) {
  const root = asMap(j);
  let rows = null;
  let total = null;
  let listInfo = {};
  if (Array.isArray(root.data)) {
    rows = root.data;
    total = firstFiniteInt([root.count, root.total, root.song_count, root.songcount]);
  } else {
    const data = asMap(root.data);
    const found = findCloudArrayAndTotal(
      data,
      ['songs', 'info', 'list', 'lists', 'data', 'file_list', 'files', 'rows'],
      ['total', 'count', 'song_count', 'songcount', 'total_count', 'totalCount']
    );
    rows = found.rows;
    total = found.total;
    listInfo = asMap(found.container.list_info);
    if (!Object.keys(listInfo).length) listInfo = asMap(data.list_info);
  }
  if (total === 0 && rows && rows.length > 0) total = null;
  if (!rows) {
    if (total === 0) rows = [];
    else throw makeErr((label || '获取歌单曲目') + '返回结构异常（缺少曲目数据）');
  }
  return {
    rows: rows,
    total: total === null ? null : Math.max(total, rows.length),
    listInfo: listInfo,
  };
}

function sortCloudRowsForDisplay(rows) {
  const list = asList(rows).slice();
  let hasSort = false;
  for (let i = 0; i < list.length; i++) {
    const m = asMap(list[i]);
    if (m.sort !== undefined || m.list_sort !== undefined) {
      hasSort = true;
      break;
    }
  }
  if (hasSort) {
    list.sort(function (a, b) {
      const ma = asMap(a);
      const mb = asMap(b);
      const sa = toInt(ma.sort, toInt(ma.list_sort, 0));
      const sb = toInt(mb.sort, toInt(mb.list_sort, 0));
      if (sa !== sb) return sa - sb;
      return toInt(mb.collecttime, 0) - toInt(ma.collecttime, 0);
    });
    return list;
  }
  let hasTime = false;
  for (let i = 0; i < list.length; i++) {
    if (toInt(asMap(list[i]).collecttime, 0) > 0) {
      hasTime = true;
      break;
    }
  }
  if (hasTime) {
    list.sort(function (a, b) {
      return toInt(asMap(b).collecttime, 0) - toInt(asMap(a).collecttime, 0);
    });
  }
  return list;
}

function cloudTrackDedupeKey(raw) {
  const m = asMap(raw);
  const audio = asMap(m.audio_info);
  const info = asMap(m.info);
  const fid = toInt(m.fileid, toInt(m.file_id, toInt(m.fileId, 0)));
  if (fid > 0) return 'f:' + fid;
  const hash = firstHash(m.hash, m.FileHash, m.Hash, audio.hash, info.hash);
  if (hash) return 'h:' + hash;
  const mix = toInt(firstText([m.mixsongid, m.mix_songid, m.album_audio_id, m.AlbumAudioID, m.audio_id, m.id]), 0);
  if (mix > 0) return 'i:' + mix;
  return '';
}

async function fetchCloudTracksByListId(creds, listid, type, label) {
  const rows = [];
  const seen = {};
  let total = 0;
  let totalKnown = false;
  let listInfo = {};
  let rawReceived = 0;
  let duplicates = 0;
  let stalled = false;
  const pageSize = 300;
  for (let page = 1; page <= 50; page++) {
    const now = Math.floor(Date.now() / 1000);
    const j = await cloudGatewayCall('POST', '/v4/get_list_all_file_v3', {
      appid: '1005',
      clientver: KG_ACCOUNT_CLIENTVER,
      clienttime: now,
      userid: creds.userId,
      token: creds.token,
      plat: 1,
    }, {
      listid: listid,
      userid: creds.userId,
      type: toInt(type, 0),
      page: page,
      pagesize: pageSize,
      area_code: 1,
      allplatform: 1,
      show_cover: 1,
      token: creds.token,
    }, { 'x-router': 'cloudlist.service.kugou.com' }, label || '获取歌单曲目', creds);
    const env = extractCloudTrackEnvelope(j, label || '获取歌单曲目');
    if (page === 1) {
      listInfo = env.listInfo || {};
      if (env.total !== null) {
        total = env.total;
        totalKnown = true;
      }
    } else if (env.total !== null && env.total > total) {
      total = env.total;
      totalKnown = true;
    }
    rawReceived += env.rows.length;
    let added = 0;
    for (let i = 0; i < env.rows.length; i++) {
      const row = env.rows[i];
      const key = cloudTrackDedupeKey(row) || ('row:' + page + ':' + i);
      if (seen[key]) {
        duplicates++;
        continue;
      }
      seen[key] = true;
      rows.push(row);
      added++;
    }
    if (!env.rows.length) break;
    if (totalKnown && rows.length >= total) break;
    if (!totalKnown && env.rows.length < pageSize) break;
    if (added === 0) {
      stalled = true;
      break;
    }
  }
  return {
    rows: sortCloudRowsForDisplay(rows),
    total: totalKnown ? Math.max(total, rows.length) : rows.length,
    listInfo: listInfo,
    rawCount: rawReceived,
    duplicates: duplicates,
    stalled: stalled,
    incomplete: totalKnown && rows.length < total,
  };
}

async function fetchCloudTracksByGid(creds, gid, label) {
  const rows = [];
  const seen = {};
  let total = 0;
  let totalKnown = false;
  let consumed = 0;
  let duplicates = 0;
  let stalled = false;
  const pageSize = 300;
  for (let page = 1; page <= 50; page++) {
    const now = Math.floor(Date.now() / 1000);
    const j = await cloudGatewayCall('GET', '/v2/get_other_list_file_nofilt', {
      appid: '1005',
      clientver: KG_ACCOUNT_CLIENTVER,
      clienttime: now,
      userid: creds.userId,
      token: creds.token,
      area_code: 1,
      begin_idx: consumed,
      plat: 1,
      type: 1,
      mode: 1,
      personal_switch: 1,
      pagesize: pageSize,
      global_collection_id: gid,
      module: 'CloudMusic',
      need_sort: 1,
      need_rd: 0,
    }, undefined, { 'x-router': 'pubsongs.kugou.com' }, label || '获取歌单曲目', creds);
    const env = extractCloudTrackEnvelope(j, label || '获取歌单曲目');
    if (env.total !== null) {
      if (!totalKnown || env.total > total) total = env.total;
      totalKnown = true;
    }
    if (!env.rows.length) break;
    let added = 0;
    for (let i = 0; i < env.rows.length; i++) {
      const row = env.rows[i];
      const key = cloudTrackDedupeKey(row) || ('row:' + page + ':' + i);
      if (seen[key]) {
        duplicates++;
        continue;
      }
      seen[key] = true;
      rows.push(row);
      added++;
    }
    // begin_idx 必须按服务端实际返回并消费的原始行数推进，不能按去重后的 rows.length；
    // 否则接口分页存在重叠/重复记录时偏移会偏小，导致反复取同一段或漏取后续曲目。
    consumed += env.rows.length;
    if (totalKnown && rows.length >= total) break;
    if (!totalKnown && env.rows.length < pageSize) break;
    if (added === 0) {
      stalled = true;
      break;
    }
  }
  return {
    rows: sortCloudRowsForDisplay(rows),
    total: totalKnown ? Math.max(total, rows.length) : rows.length,
    rawCount: consumed,
    duplicates: duplicates,
    stalled: stalled,
    incomplete: totalKnown && rows.length < total,
  };
}

async function fetchLikedCloudTracks(creds, row, label) {
  let favRow = row && isPlainObject(row) ? row : null;
  let listid = favRow ? cloudPlaylistListId(favRow) : 0;
  if (listid <= 0) {
    const snap = await fetchCloudPlaylists(creds);
    const found = findFavoriteCloudRow(snap.rows);
    if (found) {
      favRow = found;
      listid = cloudPlaylistListId(found);
    }
  }
  if (!favRow) throw makeErr('未找到酷狗「我喜欢」歌单，无法' + (label || '获取我喜欢歌单'));
  if (listid <= 0) throw makeErr('酷狗「我喜欢」歌单缺少有效 listid，无法' + (label || '获取我喜欢歌单'));
  if (isCollectionAlbumRow(favRow) && toInt(favRow.is_def, toInt(favRow.isDef, 0)) !== 2) {
    throw makeErr('酷狗「我喜欢」歌单记录异常，无法' + (label || '获取我喜欢歌单'));
  }
  // 「我喜欢」使用独立的喜欢歌曲链路：先定位 is_def=2 的喜欢歌单，再按该 listid + type=0 拉取；
  // 不把喜欢歌单当作普通自建/收藏歌单处理，也不走公开 special 回退。
  return await fetchCloudTracksByListId(creds, listid, 0, label || '获取我喜欢歌单');
}

async function fetchPublicSpecialPlaylistTracks(specialId, label) {
  const sid = toInt(specialId, 0);
  if (sid <= 0) throw makeErr('无效的公开歌单 ID');
  let info;
  try {
    info = await fetchSpecialInfo(sid);
  } catch (e) {
    throw makeErr('special/info 获取歌单信息失败：' + cleanMsg(e));
  }
  const rows = [];
  const seen = {};
  let total = 0;
  let totalKnown = false;
  let rawReceived = 0;
  let duplicates = 0;
  let stalled = false;
  const pageSize = 300;
  for (let page = 1; page <= 50; page++) {
    const r = await fetchSpecialSongsPage(sid, page, pageSize);
    if (page === 1 && r.total > 0) {
      total = r.total;
      totalKnown = true;
    } else if (r.total > total) {
      total = r.total;
      totalKnown = true;
    }
    rawReceived += r.raw.length;
    let added = 0;
    for (let i = 0; i < r.raw.length; i++) {
      const row = r.raw[i];
      const key = cloudTrackDedupeKey(row) || ('row:' + page + ':' + i);
      if (seen[key]) {
        duplicates++;
        continue;
      }
      seen[key] = true;
      rows.push(row);
      added++;
    }
    if (!r.raw.length) break;
    if (totalKnown && rows.length >= total) break;
    if (!totalKnown && r.raw.length < pageSize) break;
    if (added === 0) {
      stalled = true;
      break;
    }
  }
  return {
    rows: rows,
    total: totalKnown ? Math.max(total, rows.length) : rows.length,
    listInfo: info,
    rawCount: rawReceived,
    duplicates: duplicates,
    stalled: stalled,
    incomplete: totalKnown && rows.length < total,
  };
}

function cloudTrackIdentity(row, fallbackCover) {
  const m = asMap(row);
  const normalized = normalizeCloudTrackRaw(m);
  const ex = extractTrack(normalized, fallbackCover);
  if (!ex) return null;
  return {
    id: ex.dto.id,
    hash: ex.entry.hash,
    fileid: toInt(m.fileid, toInt(m.file_id, 0)),
    dto: ex.dto,
    entry: ex.entry,
  };
}

function mapCloudTrackRowsToDtos(rows, fallbackCover) {
  const list = asList(rows);
  const normalized = [];
  for (let i = 0; i < list.length; i++) normalized.push(normalizeCloudTrackRaw(list[i]));
  return normalizeTrackList(normalized, fallbackCover || '');
}

function cloudPlaylistCover(row) {
  const m = asMap(row);
  return fixImage(firstText([
    m.pic, m.cover, m.cover_url, m.coverUrl, m.imgurl, m.sizable_cover, m.img_9, m.album_img_9,
  ]));
}

function findCloudAddedRow(j, fallback) {
  const fb = asMap(fallback);
  const wantedName = clean(toStr(fb.name, ''));
  function findIn(node, depth) {
    if (!node || depth > 4) return null;
    if (Array.isArray(node)) {
      for (let i = 0; i < node.length; i++) {
        const hit = findIn(node[i], depth + 1);
        if (hit) return hit;
      }
      return null;
    }
    if (typeof node !== 'object') return null;
    const listid = cloudPlaylistListId(node);
    if (listid > 0) return node;
    const keys = ['info', 'data', 'list', 'playlists'];
    for (let i = 0; i < keys.length; i++) {
      const child = node[keys[i]];
      if (child && typeof child === 'object') {
        if (Array.isArray(child) && child.length && typeof child[0] === 'string' && keys[i] === 'info') {
          continue;
        }
        const hit = findIn(child, depth + 1);
        if (hit) return hit;
      }
    }
    return null;
  }
  const hit = findIn(asMap(j && j.data), 0) || findIn(asMap(j), 0);
  if (!hit) return null;
  const row = Object.assign({}, fb, asMap(hit));
  if (!clean(toStr(row.name, '')) && wantedName) row.name = wantedName;
  if (row.type === undefined && fb.type !== undefined) row.type = fb.type;
  return row;
}

async function playlistCreate(name) {
  const creds = requireCloudActionLogin('创建歌单');
  const title = clean(stripHtml(toStr(name)));
  if (!title) throw makeErr('歌单名称不能为空');
  const now = Math.floor(Date.now() / 1000);
  const j = await cloudPost('/cloudlist.service/v5/add_list', {
    userid: creds.userId,
    token: creds.token,
    total_ver: 0,
    name: title,
    type: 0,
    source: 1,
    is_pri: 0,
    list_create_userid: 0,
    list_create_listid: 0,
    list_create_gid: '',
    from_shupinmv: 0,
  }, creds, '创建歌单', { last_time: now, last_area: 'gztx' });
  let row = findCloudAddedRow(j, { name: title, type: 0, count: 0, is_pri: 0 });
  let listid = row ? cloudPlaylistListId(row) : 0;
  if (!listid) {
    // 回执未直接包含 listid 时，重读账号歌单并按名称与最大 listid 定位新歌单。
    try {
      const snap = await fetchCloudPlaylists(creds);
      let best = null;
      for (let i = 0; i < snap.rows.length; i++) {
        const r = asMap(snap.rows[i]);
        if (toInt(r.type, 0) !== 0) continue;
        if (clean(toStr(r.name, '')) !== title) continue;
        if (!best || cloudPlaylistListId(r) > cloudPlaylistListId(best)) best = r;
      }
      if (best) {
        row = best;
        listid = cloudPlaylistListId(best);
      }
    } catch (_) {}
  }
  if (!listid) throw makeErr('创建歌单成功但接口未返回歌单 ID，请刷新歌单列表确认');
  if (!row) row = { name: title, type: 0, count: 0, is_pri: 0 };
  row = Object.assign({}, row, { listid: listid, name: title, type: 0 });
  memoCloudPlaylistRow(row);
  hostLog('playlist.create listid=' + listid + ' ok');
  return CLOUD_PLAYLIST_ID_BASE + listid;
}

async function playlistUpdate(params) {
  const creds = requireCloudActionLogin('编辑歌单');
  const p = asMap(params);
  const pid = toInt(p.id, 0);
  if (pid <= 0) throw makeErr('无效的歌单 ID');
  const hasName = p.name !== undefined && p.name !== null;
  const hasDesc = p.description !== undefined && p.description !== null;
  if (!hasName && !hasDesc) return { ok: true };
  const target = await resolveOwnedCloudPlaylist(creds, pid, '编辑歌单');
  const row = target.row;
  const isDef = toInt(row.is_def, toInt(row.isDef, 0));
  if (isDef === 1 || isDef === 2) throw makeErr('系统歌单无法编辑');
  if (toInt(row.type, 0) !== 0) throw makeErr('只能编辑自建歌单');
  const newName = hasName ? clean(stripHtml(toStr(p.name))) : clean(toStr(row.name, ''));
  if (hasName && !newName) throw makeErr('歌单名称不能为空');
  const newIntro = hasDesc ? toStr(p.description).trim() : toStr(row.intro, '');
  const cipher = cloudTokenCipher(creds.token);
  const body = {
    userid: creds.userId,
    listid: target.listid,
    total_ver: toInt(target.snap.totalVer, 0),
    type: 0,
    sort: toInt(row.sort, 0),
    tags: toStr(row.tags, ''),
    intro: newIntro,
    is_pri: toInt(row.is_pri, toInt(row.isPri, 0)) === 1 ? 1 : 0,
    enckey: cipher.enckey,
    encstr: cipher.encstr,
  };
  if (hasName) body.name = newName;
  await cloudPost('/cloudlist.service/v4/modify_list', body, creds, '编辑歌单');
  const nextRow = Object.assign({}, row, {
    listid: target.listid,
    intro: newIntro,
    name: hasName ? newName : toStr(row.name, ''),
  });
  memoCloudPlaylistRow(nextRow);
  hostLog('playlist.update listid=' + target.listid + ' ok');
  return { ok: true };
}

async function playlistDelete(id) {
  const creds = requireCloudActionLogin('删除歌单');
  const target = await resolveOwnedCloudPlaylist(creds, id, '删除歌单');
  const row = target.row;
  const isDef = toInt(row.is_def, toInt(row.isDef, 0));
  if (isDef === 1 || isDef === 2) throw makeErr('系统歌单无法删除');
  const kind = toInt(row.type, 0) === 1 ? 1 : 0;
  await cloudPost('/cloudlist.service/v3/delete_list', {
    userid: creds.userId,
    token: creds.token,
    listid: target.listid,
    total_ver: toInt(target.snap.totalVer, 0),
    type: kind,
  }, creds, kind === 1 ? '取消收藏歌单' : '删除歌单');
  delete cloudPlaylistMemo[String(target.listid)];
  hostLog('playlist.delete listid=' + target.listid + ' type=' + kind + ' ok');
  return { ok: true };
}

async function playlistSubscribe(params) {
  const creds = requireCloudActionLogin('收藏或取消收藏歌单');
  const p = asMap(params);
  const pid = toInt(p.id, 0);
  if (pid <= 0) throw makeErr('无效的歌单 ID');
  const sub = toInt(p.t, 0) === 1 || p.t === true;
  const snap = await fetchCloudPlaylists(creds);
  if (!sub) {
    let row = null;
    if (pid >= CLOUD_PLAYLIST_ID_BASE) {
      const listid = pid - CLOUD_PLAYLIST_ID_BASE;
      row = findCloudPlaylistRow(snap.rows, listid) || cloudPlaylistMemo[String(listid)] || null;
    } else {
      let info = null;
      try { info = await fetchSpecialInfo(pid); } catch (_) {}
      const gid = info ? cloudPlaylistGid(info) : '';
      const suid = info ? toInt(info.suid, toInt(info.userid, toInt(info.uid, 0))) : 0;
      const slid = info ? toInt(info.slid, toInt(info.listid, 0)) : 0;
      for (let i = 0; i < snap.rows.length; i++) {
        const r = asMap(snap.rows[i]);
        if (toInt(r.type, 0) !== 1) continue;
        const rgid = cloudPlaylistGid(r);
        if (gid && rgid && gid === rgid) { row = r; break; }
        if (!gid && suid > 0 && slid > 0 &&
            toInt(r.list_create_userid, toInt(r.create_userid, 0)) === suid &&
            toInt(r.list_create_listid, toInt(r.create_listid, 0)) === slid) {
          row = r;
          break;
        }
      }
    }
    if (!row) throw makeErr('未找到对应的收藏歌单，可能已取消收藏');
    const listid = cloudPlaylistListId(row);
    if (toInt(row.type, 0) !== 1) throw makeErr('该歌单不是收藏歌单，无法取消收藏');
    await cloudPost('/cloudlist.service/v3/delete_list', {
      userid: creds.userId,
      token: creds.token,
      listid: listid,
      total_ver: toInt(snap.totalVer, 0),
      type: 1,
    }, creds, '取消收藏歌单');
    delete cloudPlaylistMemo[String(listid)];
    hostLog('playlist.subscribe listid=' + listid + ' subscribe=0 ok');
    return { ok: true };
  }
  if (pid >= CLOUD_PLAYLIST_ID_BASE) {
    const listid = pid - CLOUD_PLAYLIST_ID_BASE;
    const row = findCloudPlaylistRow(snap.rows, listid) || cloudPlaylistMemo[String(listid)] || null;
    if (row && toInt(row.type, 0) === 1) {
      hostLog('playlist.subscribe listid=' + listid + ' already=1');
      return { ok: true };
    }
    throw makeErr('该歌单已在账号歌单中，无法重复收藏');
  }
  const infoRaw = await fetchSpecialInfo(pid);
  const info = asMap(infoRaw);
  const gid = cloudPlaylistGid(info);
  const suid = toInt(info.suid, toInt(info.userid, toInt(info.uid, 0)));
  const slid = toInt(info.slid, toInt(info.listid, 0));
  if (!gid && (!suid || !slid)) throw makeErr('该歌单缺少可收藏的来源信息');
  let existing = null;
  for (let i = 0; i < snap.rows.length; i++) {
    const r = asMap(snap.rows[i]);
    if (toInt(r.type, 0) !== 1) continue;
    const rgid = cloudPlaylistGid(r);
    if (gid && rgid && gid === rgid) { existing = r; break; }
    if (!gid && suid > 0 && slid > 0 &&
        toInt(r.list_create_userid, toInt(r.create_userid, 0)) === suid &&
        toInt(r.list_create_listid, toInt(r.create_listid, 0)) === slid) {
      existing = r;
      break;
    }
  }
  if (existing) {
    hostLog('playlist.subscribe listid=' + cloudPlaylistListId(existing) + ' already=1');
    return { ok: true };
  }
  const title = clean(stripHtml(toStr(info.specialname, toStr(info.special_name, toStr(info.name, '收藏歌单'))))) || '收藏歌单';
  const now = Math.floor(Date.now() / 1000);
  const j = await cloudPost('/cloudlist.service/v5/add_list', {
    userid: creds.userId,
    token: creds.token,
    total_ver: 0,
    name: title,
    type: 1,
    source: 1,
    is_pri: 0,
    list_create_userid: suid,
    list_create_listid: gid ? 0 : slid,
    list_create_gid: gid,
    from_shupinmv: 0,
  }, creds, '收藏歌单', { last_time: now, last_area: 'gztx' });
  const added = findCloudAddedRow(j, { name: title, type: 1 });
  if (added && cloudPlaylistListId(added) > 0) {
    memoCloudPlaylistRow(Object.assign({}, added, { name: title, type: 1 }));
  }
  hostLog('playlist.subscribe subscribe=1 ok');
  return { ok: true };
}

async function resolveWritableTrack(id) {
  const tid = toInt(id, 0);
  if (tid <= 0) throw makeErr('无效的曲目 ID');
  let e = getCache(tid);
  let hash = e ? firstHash(e.hash, e.hqHash, e.sqHash, e.superHash) : '';
  if (!e || !hash) {
    let lookup = getLookup(tid);
    if (!lookup) {
      try {
        lookup = await rebuildLookup(tid);
        e = getCache(tid) || e;
      } catch (err) {
        throw makeErr('未找到歌曲信息（ID ' + tid + '，' + cleanMsg(err) + '）');
      }
    }
    hash = e ? firstHash(e.hash, e.hqHash, e.sqHash, e.superHash) : '';
    if (!e || !hash) {
      const lookupHash = lookup && lookup.hash ? lookup.hash : hash;
      if (lookupHash) {
        try {
          const r = await fetchSongInfo(lookupHash);
          if (r && r.ok && r.data) {
            const enriched = enrichFromSongInfo(Object.assign({ id: tid, hash: lookupHash, durationMs: lookup ? lookup.durationMs : 0 }, e || {}), r.data);
            rememberEntry(enriched);
            flushCache();
            e = getCache(tid) || enriched;
            hash = firstHash(e.hash, e.hqHash, e.sqHash, e.superHash);
          }
        } catch (_) {}
      }
    }
  }
  if (!e || !hash) throw makeErr('未找到歌曲可用音源信息，无法写入歌单，ID ' + tid);
  return e;
}

function cloudTrackAddWire(entry) {
  const e = asMap(entry);
  const id = toInt(e.id, 0);
  const name = clean(stripHtml(toStr(e.name, ''))) || ('酷狗曲目' + id);
  const artist = clean(stripHtml(toStr(e.artistName, '')));
  const displayName = artist ? (artist + ' - ' + name) : name;
  return {
    number: 1,
    name: displayName,
    hash: firstHash(e.hash, e.hqHash, e.sqHash, e.superHash),
    size: 0,
    sort: 0,
    timelen: toInt(e.durationMs, 0),
    bitrate: 0,
    album_id: toInt(e.albumId, 0),
    mixsongid: id,
  };
}

async function cloudAddTracks(creds, listid, entries, label) {
  const data = [];
  for (let i = 0; i < entries.length; i++) {
    const wire = cloudTrackAddWire(entries[i]);
    if (!wire.hash) throw makeErr((label || '添加歌曲') + '失败：曲目缺少音源 hash');
    data.push(wire);
  }
  if (!data.length) throw makeErr((label || '添加歌曲') + '失败：缺少歌曲');
  const now = Math.floor(Date.now() / 1000);
  await cloudPost('/cloudlist.service/v6/add_song', {
    userid: creds.userId,
    token: creds.token,
    listid: listid,
    list_ver: 0,
    type: 0,
    slow_upload: 1,
    scene: 'false;null',
    data: data,
  }, creds, label || '添加歌曲', { last_time: now, last_area: 'gztx' });
}

async function cloudDeleteFileIds(creds, listid, fileids, label) {
  const data = [];
  const seen = {};
  for (let i = 0; i < fileids.length; i++) {
    const fid = toInt(fileids[i], 0);
    if (fid > 0 && !seen[String(fid)]) {
      seen[String(fid)] = true;
      data.push({ fileid: fid });
    }
  }
  if (!data.length) throw makeErr((label || '移除歌曲') + '失败：缺少可删除的曲目 ID');
  await cloudPost('/cloudlist.service/v4/delete_songs', {
    listid: listid,
    userid: creds.userId,
    token: creds.token,
    type: 0,
    list_ver: 0,
    data: data,
  }, creds, label || '移除歌曲');
}

async function playlistModifyTracks(params) {
  const creds = requireCloudActionLogin('管理歌单曲目');
  const p = asMap(params);
  const pid = toInt(p.pid, toInt(p.id, 0));
  if (pid <= 0) throw makeErr('无效的歌单 ID');
  if (pid < CLOUD_PLAYLIST_ID_BASE) throw makeErr('只能管理当前酷狗账号的云歌单曲目');
  const listid = pid - CLOUD_PLAYLIST_ID_BASE;
  if (listid <= 0) throw makeErr('无效的歌单 ID');
  const ids = parseIdList(p.ids);
  const add = p.add === true || p.add === 1 || p.add === '1' || p.add === 'true';
  if (!ids.length) return { ok: true };
  if (add) {
    const entries = [];
    for (let i = 0; i < ids.length; i++) {
      try {
        entries.push(await resolveWritableTrack(ids[i]));
      } catch (e) {
        throw makeErr('添加歌曲失败：' + cleanMsg(e));
      }
    }
    await cloudAddTracks(creds, listid, entries, '添加歌曲');
    hostLog('playlist.tracks listid=' + listid + ' add=1 count=' + ids.length + ' ok');
    return { ok: true };
  }
  const env = await fetchCloudTracksByListId(creds, listid, 0, '获取歌单曲目');
  const rows = env.rows;
  const identities = [];
  for (let i = 0; i < rows.length; i++) {
    const ident = cloudTrackIdentity(rows[i]);
    if (ident) identities.push(ident);
  }
  const cachedHashById = {};
  for (let i = 0; i < ids.length; i++) {
    const c = getCache(ids[i]);
    if (c) {
      const h = firstHash(c.hash, c.hqHash, c.sqHash, c.superHash);
      if (h) cachedHashById[String(ids[i])] = h;
    }
  }
  const used = {};
  const fileids = [];
  for (let i = 0; i < ids.length; i++) {
    const tid = ids[i];
    const hash = cachedHashById[String(tid)] || '';
    let matched = -1;
    for (let j = 0; j < identities.length; j++) {
      if (used[String(j)]) continue;
      if (identities[j].id === tid || (hash && identities[j].hash === hash)) {
        matched = j;
        break;
      }
    }
    if (matched < 0) throw makeErr('从歌单移除歌曲失败：歌单中未找到曲目 ID ' + tid);
    if (!identities[matched].fileid) throw makeErr('从歌单移除歌曲失败：曲目 ID ' + tid + ' 缺少歌单曲目 ID（fileid）');
    used[String(matched)] = true;
    fileids.push(identities[matched].fileid);
  }
  await cloudDeleteFileIds(creds, listid, fileids, '从歌单移除歌曲');
  hostLog('playlist.tracks listid=' + listid + ' add=0 count=' + fileids.length + ' ok');
  return { ok: true };
}

async function playlistReorder(params) {
  const creds = requireCloudActionLogin('调整歌单顺序');
  const p = asMap(params);
  const pid = toInt(p.pid, toInt(p.id, 0));
  if (pid <= 0) throw makeErr('无效的歌单 ID');
  if (pid < CLOUD_PLAYLIST_ID_BASE) throw makeErr('只能调整当前酷狗账号的云歌单曲目顺序');
  const listid = pid - CLOUD_PLAYLIST_ID_BASE;
  if (listid <= 0) throw makeErr('无效的歌单 ID');
  const ids = parseIdList(p.ids);
  if (!ids.length) throw makeErr('缺少曲目顺序，无法保存排序');
  const target = await resolveOwnedCloudPlaylist(creds, pid, '调整歌单顺序');
  if (toInt(target.row.type, 0) !== 0) throw makeErr('只能调整自建歌单的曲目顺序');
  const env = await fetchCloudTracksByListId(creds, listid, 0, '获取歌单曲目');
  const rows = env.rows;
  const identities = [];
  for (let i = 0; i < rows.length; i++) {
    const ident = cloudTrackIdentity(rows[i]);
    if (ident) identities.push(ident);
  }
  if (!identities.length) throw makeErr('歌单中没有可排序的曲目');
  const used = {};
  const orderIndexes = [];
  for (let i = 0; i < ids.length; i++) {
    const tid = ids[i];
    const hash = (function () {
      const c = getCache(tid);
      return c ? firstHash(c.hash, c.hqHash, c.sqHash, c.superHash) : '';
    })();
    let matched = -1;
    for (let j = 0; j < identities.length; j++) {
      if (used[String(j)]) continue;
      if (identities[j].id === tid || (hash && identities[j].hash === hash)) {
        matched = j;
        break;
      }
    }
    if (matched < 0) throw makeErr('保存排序失败：歌单中未找到曲目 ID ' + tid);
    if (!identities[matched].fileid) throw makeErr('保存排序失败：曲目 ID ' + tid + ' 缺少歌单曲目 ID（fileid）');
    used[String(matched)] = true;
    orderIndexes.push(matched);
  }
  for (let i = 0; i < identities.length; i++) {
    if (!used[String(i)]) orderIndexes.push(i);
  }
  const dataMap = {};
  let sortValue = 1;
  for (let i = 0; i < orderIndexes.length; i++) {
    const ident = identities[orderIndexes[i]];
    if (!ident.fileid) continue;
    dataMap[String(ident.fileid)] = sortValue++;
  }
  if (!Object.keys(dataMap).length) throw makeErr('保存排序失败：曲目缺少歌单曲目 ID（fileid）');
  await cloudPost('/cloudlist.service/v3/modify_song_sort', {
    userid: creds.userId,
    token: creds.token,
    listid: listid,
    list_ver: 0,
    type: 0,
    data: dataMap,
  }, creds, '调整歌单顺序');
  hostLog('playlist.reorder listid=' + listid + ' count=' + Object.keys(dataMap).length + ' ok');
  return { ok: true };
}

function findFavoriteCloudRow(rows) {
  const list = asList(rows);
  for (let i = 0; i < list.length; i++) {
    const r = asMap(list[i]);
    if (toInt(r.is_def, toInt(r.isDef, 0)) === 2) return r;
  }
  for (let i = 0; i < list.length; i++) {
    const r = asMap(list[i]);
    if (clean(toStr(r.name, '')) === '我喜欢') return r;
  }
  for (let i = 0; i < list.length; i++) {
    const r = asMap(list[i]);
    if (toInt(r.type, 0) === 0 && cloudPlaylistListId(r) === 2) return r;
  }
  return null;
}

async function resolveFavoriteList(creds) {
  const snap = await fetchCloudPlaylists(creds);
  const row = findFavoriteCloudRow(snap.rows);
  if (!row) throw makeErr('未找到酷狗「我喜欢」歌单，无法收藏或取消收藏歌曲');
  const listid = cloudPlaylistListId(row);
  if (listid <= 0) throw makeErr('酷狗「我喜欢」歌单缺少有效 listid，无法收藏或取消收藏歌曲');
  return { row: row, listid: listid, snap: snap };
}

async function likeSet(params) {
  const creds = requireCloudActionLogin('收藏歌曲');
  const p = asMap(params);
  const id = toInt(p.id, 0);
  if (id <= 0) throw makeErr('无效的歌曲 ID');
  const liked = p.like === true || p.like === 1 || p.like === '1' || p.like === 'true';
  const fav = await resolveFavoriteList(creds);
  const env = await fetchLikedCloudTracks(creds, fav.row, '获取我喜欢歌单');
  if (liked) {
    let entry;
    try {
      entry = await resolveWritableTrack(id);
    } catch (e) {
      throw makeErr('收藏歌曲失败：' + cleanMsg(e));
    }
    const entryHash = firstHash(entry.hash, entry.hqHash, entry.sqHash, entry.superHash);
    for (let i = 0; i < env.rows.length; i++) {
      const ident = cloudTrackIdentity(env.rows[i]);
      if (ident && (ident.id === id || (entryHash && ident.hash === entryHash))) {
        hostLog('like.set id=' + id + ' unchanged=1');
        return { ok: true };
      }
    }
    await cloudAddTracks(creds, fav.listid, [entry], '收藏歌曲');
    hostLog('like.set id=' + id + ' liked=1 ok');
    return { ok: true };
  }
  const cached = getCache(id);
  const cachedHash = cached ? firstHash(cached.hash, cached.hqHash, cached.sqHash, cached.superHash) : '';
  let matched = null;
  for (let i = 0; i < env.rows.length; i++) {
    const ident = cloudTrackIdentity(env.rows[i]);
    if (ident && (ident.id === id || (cachedHash && ident.hash === cachedHash))) {
      matched = ident;
      break;
    }
  }
  if (!matched) throw makeErr('取消收藏失败：该歌曲不在「我喜欢」歌单中');
  if (!matched.fileid) throw makeErr('取消收藏失败：该歌曲缺少歌单曲目 ID（fileid）');
  await cloudDeleteFileIds(creds, fav.listid, [matched.fileid], '取消收藏歌曲');
  hostLog('like.set id=' + id + ' liked=0 ok');
  return { ok: true };
}

async function userCloudPlaylists(uid, limit, offset) {
  const base = currentAuthCreds();
  if (!base) return [];
  const creds = requireResolvedCredsForAppid(base, 1005, '读取酷狗账号歌单');
  const uidNum = toInt(uid, 0);
  if (uidNum > 0 && uidNum !== creds.userId) throw makeErr('酷狗插件仅支持读取当前登录账号的歌单');
  const snap = await fetchCloudPlaylists(creds);
  const out = [];
  const seen = {};
  for (let i = 0; i < snap.rows.length; i++) {
    const dto = mapCloudPlaylistDto(snap.rows[i], creds);
    if (!dto || seen[String(dto.id)]) continue;
    seen[String(dto.id)] = true;
    out.push(dto);
  }
  return pagedSlice(out, limit, offset);
}

async function userLikedIds(uid) {
  const base = currentAuthCreds();
  if (!base) throw makeErr('读取我喜欢歌曲需要先登录酷狗账号');
  const creds = requireResolvedCredsForAppid(base, 1005, '读取我喜欢歌曲');
  const uidNum = toInt(uid, 0);
  if (uidNum > 0 && uidNum !== creds.userId) {
    throw makeErr('酷狗插件仅支持读取当前登录账号的喜欢歌曲');
  }
  let snap;
  try {
    snap = await fetchCloudPlaylists(creds);
  } catch (e) {
    throw makeErr('获取我喜欢歌曲失败：' + cleanMsg(e));
  }
  const row = findFavoriteCloudRow(snap.rows);
  if (!row) throw makeErr('未找到酷狗「我喜欢」歌单，无法读取或更新喜欢歌曲');
  const listid = cloudPlaylistListId(row);
  if (listid <= 0) throw makeErr('获取我喜欢歌曲失败：歌单缺少有效 listid');
  const rowCount = toInt(row.count, toInt(row.song_count, toInt(row.songcount, 0)));
  let env;
  try {
    env = await fetchLikedCloudTracks(creds, row, '获取我喜欢歌单');
  } catch (e) {
    throw makeErr('获取我喜欢歌曲失败：' + cleanMsg(e));
  }
  const rawRows = asList(env.rows);
  const statedTotal = Math.max(rowCount, toInt(env.total, 0));
  if (!rawRows.length && statedTotal > 0) {
    throw makeErr('获取我喜欢歌曲失败：曲目接口返回 0 首，但歌单标注 ' + statedTotal + ' 首');
  }
  const dtos = mapCloudTrackRowsToDtos(rawRows, cloudPlaylistCover(row));
  flushCache();
  if (rawRows.length > 0 && !dtos.length) {
    throw makeErr('获取我喜欢歌曲失败：曲目接口返回 ' + rawRows.length + ' 首，但未能解析出有效曲目');
  }
  const ids = [];
  const seen = {};
  for (let i = 0; i < dtos.length; i++) {
    const id = toInt(dtos[i].id, 0);
    if (id > 0 && !seen[String(id)]) {
      seen[String(id)] = true;
      ids.push(id);
    }
  }
  if (!ids.length && (statedTotal > 0 || rawRows.length > 0)) {
    throw makeErr('获取我喜欢歌曲失败：未能解析出有效曲目 ID（歌单标注 ' + statedTotal + ' 首，接口返回 ' + rawRows.length + ' 条）');
  }
  return ids;
}

async function cloudPlaylistDetail(id) {
  const creds = requireCloudActionLogin('查看账号歌单');
  const pid = toInt(id, 0);
  if (pid < CLOUD_PLAYLIST_ID_BASE || pid >= CHART_ID_BASE) throw makeErr('无效的账号云歌单 ID');
  const rawListid = pid - CLOUD_PLAYLIST_ID_BASE;
  if (rawListid <= 0) throw makeErr('无效的歌单 ID');
  let snap = null;
  let row = null;
  let snapError = null;
  try {
    snap = await fetchCloudPlaylists(creds);
    row = findCloudPlaylistRowByHostId(snap.rows, pid);
  } catch (e) {
    snapError = e;
  }
  if (!row) {
    row = (rawListid < CLOUD_PLAYLIST_SYNTH_OFFSET ? cloudPlaylistMemo[String(rawListid)] : null) ||
      cloudPlaylistGhostMemo[String(pid)] || null;
  }
  if (!row) {
    if (snapError) throw snapError;
    throw makeErr('未找到对应歌单（可能已删除或尚未同步），请刷新歌单列表后重试');
  }
  const rowName = clean(stripHtml(firstText([
    row.name, row.listname, row.specialname, row.special_name,
  ]))) || (cloudPlaylistIsLikedRow(row) ? '我喜欢' : (cloudPlaylistIsDefaultRow(row) ? '默认收藏' : '未命名歌单'));
  const listid = cloudPlaylistListId(row) || (rawListid < CLOUD_PLAYLIST_SYNTH_OFFSET ? rawListid : 0);
  const rowListType = toInt(row.type, toInt(row.list_type, 0)) === 1 ? 1 : 0;
  const isLiked = cloudPlaylistIsLikedRow(row);
  const isDefault = cloudPlaylistIsDefaultRow(row);
  const isCollected = !isLiked && !isDefault && rowListType === 1;
  const rowCount = toInt(row.count, toInt(row.song_count, toInt(row.songcount, 0)));
  const cover = cloudPlaylistCover(row);
  const gidCandidates = cloudPlaylistGidCandidates(row);
  const gid = gidCandidates[0] || '';
  const specialIds = cloudPlaylistSpecialCandidates(row);
  const baseLabel = '获取歌单「' + rowName + '」曲目';
  const attempts = [];
  function addAttempt(name, run) {
    attempts.push({ name: name, run: run });
  }

  if (isLiked) {
    // 「我喜欢」只走专用喜欢歌曲链路，不与普通云歌单或公开 special 混用。
    addAttempt('我喜欢专用喜欢歌曲接口(listid=' + (listid || '?') + ',type=0)', async function () {
      return await fetchLikedCloudTracks(creds, row, baseLabel);
    });
  } else if (isCollected) {
    // 收藏的他人歌单：优先源歌单 global_collection_id 接口（list_create_gid 优先于收藏壳
    // global_collection_id）；缺失/为空时用 specialid/global_specialid/musiclib_id/list_create_listid
    // 尝试公开 special/info + special/song；最后保留云歌单 type=1 链路作为兜底。
    for (let gi = 0; gi < gidCandidates.length; gi++) {
      (function (gidValue, gidIndex) {
        addAttempt('收藏歌单 global_collection_id 接口(' + (gidIndex === 0 ? '源歌单' : '备用') + ',' + gidValue + ')', async function () {
          return await fetchCloudTracksByGid(creds, gidValue, baseLabel);
        });
      })(gidCandidates[gi], gi);
    }
    for (let si = 0; si < specialIds.length; si++) {
      (function (sid) {
        addAttempt('公开歌单 special/info+song(specialid=' + sid + ')', async function () {
          return await fetchPublicSpecialPlaylistTracks(sid, baseLabel);
        });
      })(specialIds[si]);
    }
    if (listid > 0) {
      addAttempt('云歌单曲目接口(type=1,listid=' + listid + ')', async function () {
        return await fetchCloudTracksByListId(creds, listid, 1, baseLabel);
      });
    }
  } else {
    // 自建 / 私有歌单与「默认收藏」：按真实 type 走云歌单 v3 接口。
    const trackType = rowListType;
    if (listid > 0) {
      addAttempt((isDefault ? '默认收藏云歌单接口' : '自建/私有歌单云歌单接口') +
        '(type=' + trackType + ',listid=' + listid + ')', async function () {
        return await fetchCloudTracksByListId(creds, listid, trackType, baseLabel);
      });
    }
    // 缺 listid 但保留 gid / specialid 的有效歌单不能直接跳过，继续尝试可用回退链路。
    for (let gi = 0; gi < gidCandidates.length; gi++) {
      (function (gidValue) {
        addAttempt('歌单 global_collection_id 接口', async function () {
          return await fetchCloudTracksByGid(creds, gidValue, baseLabel);
        });
      })(gidCandidates[gi]);
    }
    if (listid <= 0) {
      for (let si = 0; si < specialIds.length; si++) {
        (function (sid) {
          addAttempt('公开歌单 special/info+song(specialid=' + sid + ')', async function () {
            return await fetchPublicSpecialPlaylistTracks(sid, baseLabel);
          });
        })(specialIds[si]);
      }
    }
  }

  if (!attempts.length) {
    throw makeErr('打开歌单「' + rowName + '」(ID ' + pid + ') 失败：歌单缺少可用 listid/global_collection_id/specialid，无法获取曲目');
  }

  const attemptLogs = [];
  const warnings = [];
  let chosen = null;
  for (let ai = 0; ai < attempts.length; ai++) {
    const attempt = attempts[ai];
    let next;
    try {
      next = await attempt.run();
    } catch (e) {
      const msg = attempt.name + '失败：' + cleanMsg(e);
      attemptLogs.push(msg);
      hostLog('cloudPlaylistDetail pid=' + pid + ' name=' + rowName + ' path=' + attempt.name + ' failed=' + cleanMsg(e));
      continue;
    }
    const rawRows = asList(next && next.rows);
    const stated = Math.max(rowCount || 0, toInt(next && next.total, 0));
    if (!rawRows.length && stated > 0) {
      const msg = attempt.name + '返回 0 首，但歌单标注 ' + stated + ' 首';
      attemptLogs.push(msg);
      hostLog('cloudPlaylistDetail pid=' + pid + ' name=' + rowName + ' path=' + attempt.name + ' empty-mismatch=' + stated);
      continue;
    }
    if (rawRows.length) {
      const mapped = mapCloudTrackRowsToDtos(rawRows, cover);
      if (!mapped.length) {
        const msg = attempt.name + '返回 ' + rawRows.length + ' 条曲目，但未能解析出有效曲目';
        attemptLogs.push(msg);
        hostLog('cloudPlaylistDetail pid=' + pid + ' name=' + rowName + ' path=' + attempt.name + ' parse-failed=' + rawRows.length);
        continue;
      }
      if (mapped.length < rawRows.length) {
        warnings.push(attempt.name + '部分曲目无法解析（原始 ' + rawRows.length + ' 条，解析 ' + mapped.length + ' 条）');
      }
      if (next && next.incomplete) {
        warnings.push(attempt.name + '分页不完整（已加载 ' + mapped.length + ' 首，服务端总数 ' + (next.total || 0) + '）');
      }
      chosen = { env: next, tracks: mapped, name: attempt.name };
      hostLog('cloudPlaylistDetail pid=' + pid + ' name=' + rowName + ' path=' + attempt.name + ' loaded=' + mapped.length + ' ok');
      break;
    }
    // 接口成功且歌单标注 0 首、返回 0 条：真实空歌单，不是接口失败。
    chosen = { env: next, tracks: [], name: attempt.name };
    hostLog('cloudPlaylistDetail pid=' + pid + ' name=' + rowName + ' path=' + attempt.name + ' empty-ok');
    break;
  }
  if (!chosen) {
    throw makeErr('打开歌单「' + rowName + '」(ID ' + pid +
      (listid ? ', listid=' + listid : '') + ') 失败：' + attemptLogs.join('；'));
  }
  flushCache();
  if (warnings.length) {
    hostLog('cloudPlaylistDetail pid=' + pid + ' name=' + rowName + ' 警告：' + warnings.join('；'));
  }
  const env = chosen.env;
  const tracks = chosen.tracks;
  const info = mapCloudPlaylistDto(row, creds) || {
    id: pid,
    name: rowName,
    coverUrl: cover,
    trackCount: rowCount,
    creatorName: creds.nickname || '酷狗音乐',
    subscribed: isCollected,
    kind: isLiked
      ? 'liked'
      : (isDefault ? 'systemDefault' : (isCollected ? 'collected' : 'created')),
  };
  info.id = pid;
  info.name = rowName;
  info.trackCount = Math.max(rowCount || 0, toInt(env && env.total, 0), tracks.length);
  return { info: info, tracks: tracks };
}

async function cloudPlaylistTracksWindow(pid, offset, limit) {
  const detail = await cloudPlaylistDetail(pid);
  const off = Math.max(0, toInt(offset, 0));
  const lim = clampLimit(limit, 100);
  const items = detail.tracks.slice(off, off + lim);
  return pageResult(items, detail.tracks.length, off, lim);
}

function parseUserBirthdayMs(v) {
  if (v === undefined || v === null) return 0;
  if (typeof v === 'string' && !clean(v)) return 0;
  const ms = parseDateMs(v);
  if (!isFinite(ms) || ms < -2208988800000) return 0;
  return Math.floor(ms);
}

async function fetchKugouProfile(creds) {
  if (!creds || toInt(creds.appid, 0) !== 1005) {
    throw makeErr('获取酷狗账号资料需要 appid=1005 的登录凭证，不能使用其他 appid 的 token', 'auth_appid_mismatch');
  }
  const resolved = requireResolvedCredsForAppid(creds, 1005, '获取酷狗账号资料');
  const now = Math.floor(Date.now() / 1000);
  const p = kugouRsaRawHex(JSON.stringify({ token: resolved.token, clienttime: now }), KG_RSA_STD_MODULUS);
  const body = { visit_time: now, usertype: 1, p: p, userid: resolved.userId };
  const j = await longaudioRequest('POST', '/v3/get_my_info', {
    plat: '1',
    userid: resolved.userId,
    token: resolved.token,
    appid: '1005',
    clientver: KG_ACCOUNT_CLIENTVER,
    clienttime: now,
  }, body, { 'x-router': 'usercenter.kugou.com' }, '获取酷狗账号资料');
  const data = asMap(j.data);
  if (!Object.keys(data).length) {
    throw makeErr('获取酷狗账号资料返回结构异常（缺少账号资料数据）');
  }
  return data;
}

function mapRecentSongs(rawRows, limit) {
  const rows = asList(rawRows);
  const lim = Math.min(KG_USER_RECENT_MAX, Math.max(1, toInt(limit, KG_USER_RECENT_MAX) || KG_USER_RECENT_MAX));
  const out = [];
  const seen = {};
  for (let i = 0; i < rows.length && out.length < lim; i++) {
    const row = asMap(rows[i]);
    const info = asMap(row.info);
    const merged = Object.assign({}, row, info);
    const ex = extractTrack(merged);
    if (!ex) continue;
    const key = String(ex.dto.id);
    if (seen[key]) continue;
    seen[key] = true;
    const existed = getCache(ex.dto.id);
    if (existed) {
      if (!ex.dto.coverUrl && existed.coverUrl) ex.dto.coverUrl = existed.coverUrl;
      if (!ex.dto.albumName && existed.albumName) ex.dto.albumName = existed.albumName;
      const freshUnknown = ex.dto.artists.length === 1 && ex.dto.artists[0].name === '未知歌手';
      if (freshUnknown && Array.isArray(existed.artists) && existed.artists.length) {
        const oldArtists = existed.artists.map(function (a) {
          return { id: toInt(a.id), name: toStr(a.name) };
        }).filter(function (a) { return a.name; });
        if (oldArtists.length) ex.dto.artists = oldArtists;
      }
    }
    rememberEntry(ex.entry);
    out.push(ex.dto);
  }
  return out;
}

async function fetchKugouRecentSongs(creds, limit) {
  if (!creds || toInt(creds.appid, 0) !== 1005) {
    throw makeErr('获取酷狗最近播放需要 appid=1005 的登录凭证，不能使用其他 appid 的 token', 'auth_appid_mismatch');
  }
  const resolved = requireResolvedCredsForAppid(creds, 1005, '获取酷狗最近播放');
  const now = Math.floor(Date.now() / 1000);
  const j = await longaudioRequest('POST', '/playhistory/v1/get_songs', {
    userid: resolved.userId,
    token: resolved.token,
    appid: '1005',
    clientver: KG_ACCOUNT_CLIENTVER,
    clienttime: now,
  }, {
    token: resolved.token,
    userid: resolved.userId,
    source_classify: 'app',
    to_subdivide_sr: 1,
  }, null, '获取酷狗最近播放');
  if (!j.data || typeof j.data !== 'object' || Array.isArray(j.data)) {
    throw makeErr('获取酷狗最近播放返回结构异常（缺少 data 数据）');
  }
  const data = asMap(j.data);
  const hasSongs = Array.isArray(data.songs);
  const hasList = Array.isArray(data.list);
  if (!hasSongs && !hasList) {
    throw makeErr('获取酷狗最近播放返回结构异常（缺少 songs/list 字段）');
  }
  let rows = hasSongs ? data.songs : data.list;
  if (!rows.length && hasSongs && hasList) rows = data.list;
  if (!rows.length) return [];
  const songs = mapRecentSongs(rows, limit);
  flushCache();
  if (!songs.length) {
    throw makeErr('获取酷狗最近播放返回 ' + rows.length + ' 条记录，但未能解析出有效曲目');
  }
  return songs;
}

async function fetchKugouGrade(creds) {
  const appid = toInt(creds && creds.appid, 0);
  if (appid !== 1005 && appid !== 3116) {
    throw makeErr(
      '获取酷狗听歌等级需要 appid=1005 或 appid=3116 的登录凭证；当前凭证 appid=' +
        authAppidDiagnostic(creds) + '，不同 appid 的 token 不能混用，本地登录态未清除，请重新登录',
      'auth_appid_mismatch'
    );
  }
  // 必须使用与当前登录凭证匹配的 appid 签名配置，禁止固定 3116 却携带 1005 的 token 混用。
  const resolved = requireResolvedCredsForAppid(creds, appid, '获取酷狗听歌等级');
  const isLite = appid === 3116;
  const clientver = isLite ? KG_LITE_CLIENTVER : KG_ACCOUNT_CLIENTVER;
  const signSalt = isLite ? CONCEPT_SIGN_SALT : GATEWAY_SIGN_SALT;
  const modulus = isLite ? KG_RSA_LITE_MODULUS : KG_RSA_STD_MODULUS;
  const now = Math.floor(Date.now() / 1000);
  const key = md5Hex(String(appid) + signSalt + clientver + now);
  const p = kugouRsaRawHex(JSON.stringify({
    clienttime: now,
    userid: resolved.userId,
    token: resolved.token,
  }), modulus);
  const body = JSON.stringify({
    mid: '-',
    type: 1,
    uuid: '-',
    userid: resolved.userId,
    p: p,
    appid: appid,
    clientver: toInt(clientver, 0),
    clienttime: now,
    key: key,
  });
  const resp = await rawRequest('http://userinfo.user.kugou.com/v2/get_grade_info?dfid=-', {
    method: 'POST',
    noCookie: true,
    userAgent: 'Android15-1070-' + clientver + '-201-0-get_user_grade_info-wifi',
    headers: {
      'Accept': '*/*',
      'Content-Type': 'text/plain; charset=ISO-8859-1',
      'KG-THash': '1234abc',
      'KG-Rec': '1',
      'KG-RC': '1',
    },
    body: body,
  });
  const status = toInt(resp.status, 0);
  if (status < 200 || status >= 300) throw makeErr('获取酷狗听歌等级失败（HTTP ' + status + '）');
  const text = toStr(resp.body).replace(/^\ufeff/, '');
  let j;
  try {
    j = JSON.parse(text);
  } catch (_) {
    throw makeErr('获取酷狗听歌等级返回异常（非 JSON 数据）');
  }
  if (toInt(j.status, 0) !== 1 || toInt(j.error_code, 0) !== 0) {
    const code = toInt(j.error_code, 0) || toInt(j.errcode, 0);
    throw makeErr('获取酷狗听歌等级返回异常' + (code ? '（错误码 ' + code + '）' : ''));
  }
  const data = asMap(j.data);
  if (!Object.keys(data).length || (
    data.p_grade === undefined && data.p_grade_point === undefined &&
    data.p_current_point === undefined && data.p_next_grade_point === undefined
  )) {
    throw makeErr('获取酷狗听歌等级返回结构异常（缺少等级字段）');
  }
  return data;
}

function buildUserDetail(info, creds, recentSongs, socialCounts) {
  const d = asMap(info);
  const sc = asMap(socialCounts);
  const fallbackUid = creds ? creds.userId : 0;
  const userId = toInt(d.userid, toInt(d.user_id, fallbackUid));
  const nickname = clean(stripHtml(toStr(d.nickname, ''))) ||
    clean(stripHtml(toStr(d.username, ''))) ||
    clean(stripHtml(toStr(d.name, ''))) ||
    (creds ? clean(creds.nickname) : '') ||
    (userId ? '酷狗用户' + userId : '');
  const avatarUrl = fixImage(toStr(d.pic, '')) ||
    fixImage(toStr(d.avatar, '')) ||
    fixImage(toStr(d.user_pic, '')) ||
    fixImage(toStr(d.head_img, '')) ||
    (creds ? fixImage(creds.avatarUrl) : '');
  const signature = clean(stripHtml(toStr(d.descri, ''))) ||
    clean(stripHtml(toStr(d.intro, ''))) ||
    clean(stripHtml(toStr(d.signature, ''))) ||
    clean(stripHtml(toStr(d.usersign, '')));
  const profileFollows = firstFiniteInt([d.follows, d.follow_count]);
  const profileFolloweds = firstFiniteInt([d.fans, d.fans_count, d.followers]);
  const hasRelationFollows = sc.follows !== undefined && sc.follows !== null && isFinite(Number(sc.follows));
  const hasRelationFolloweds = sc.followeds !== undefined && sc.followeds !== null && isFinite(Number(sc.followeds));
  const follows = hasRelationFollows ? Math.max(0, toInt(sc.follows, 0)) : (profileFollows === null ? 0 : Math.max(0, profileFollows));
  const followeds = hasRelationFolloweds ? Math.max(0, toInt(sc.followeds, 0)) : (profileFolloweds === null ? 0 : Math.max(0, profileFolloweds));
  // /v3/get_my_info 没有 listen_songs 字段；duration 为服务端累计听歌时长（分钟），
  // 其余接口若提供明确曲目计数则优先采用，不能再把旧字段缺失固定解析成 0。
  const listenRaw = firstFiniteInt([
    d.listen_songs, d.listen_song_count, d.play_count, d.listen_count, d.duration,
  ]);
  const rawProvince = d.province !== undefined && d.province !== null && regionText(d.province)
    ? d.province : d.province_id;
  const province = resolveProvinceCode(rawProvince);
  const rawCity = d.city !== undefined && d.city !== null && regionText(d.city)
    ? d.city : d.city_id;
  const city = resolveCityCode(rawCity, province);
  return {
    userId: userId,
    nickname: nickname,
    avatarUrl: avatarUrl,
    signature: signature,
    follows: follows,
    followeds: followeds,
    listenSongs: listenRaw === null ? 0 : Math.max(0, listenRaw),
    birthdayMs: parseUserBirthdayMs(d.birthday),
    province: province,
    city: city,
    recentSongs: asList(recentSongs),
  };
}

async function userDetail(limit) {
  const creds = currentAuthCreds();
  if (!creds) {
    throw makeErr('查看酷狗账号资料需要先登录');
  }
  const standardCreds = resolveCredsForAppid(creds, 1005);
  if (!standardCreds) {
    throw makeErr(
      '获取酷狗账号资料需要 appid=1005 的登录凭证；当前凭证 appid=' +
        authAppidDiagnostic(creds) + '，不同 appid 的 token 不能混用，本地登录态未清除，请重新登录酷狗账号获取匹配凭证',
      'auth_appid_mismatch'
    );
  }
  let info;
  try {
    info = await fetchKugouProfile(standardCreds);
  } catch (e) {
    if (e && e.code === 'auth_appid_mismatch') throw e;
    throw makeErr('获取酷狗账号资料失败：' + cleanMsg(e));
  }
  const freshNick = clean(stripHtml(toStr(info.nickname, toStr(info.username, ''))));
  const freshAvatar = fixImage(toStr(info.pic, toStr(info.avatar, toStr(info.user_pic, toStr(info.head_img, '')))));
  let changed = false;
  if (freshNick && state.auth && freshNick !== state.auth.nickname) {
    state.auth.nickname = freshNick;
    changed = true;
  }
  if (freshAvatar && state.auth && freshAvatar !== state.auth.avatarUrl) {
    state.auth.avatarUrl = freshAvatar;
    changed = true;
  }
  if (changed) saveState();

  let recentSongs;
  try {
    recentSongs = await fetchKugouRecentSongs(standardCreds, limit);
  } catch (e) {
    if (e && e.code === 'auth_appid_mismatch') throw e;
    throw makeErr('获取酷狗最近播放失败：' + cleanMsg(e));
  }
  if (!recentSongs.length) hostLog('user.detail 最近播放确认为空（接口成功返回空列表）');

  const socialCounts = {};
  const relationCreds = resolveCredsForAppid(creds, 3116) || standardCreds;
  if (relationCreds) {
    try {
      const followSnap = await fetchKugouFollowsSnapshot(relationCreds);
      socialCounts.follows = followSnap.total;
    } catch (e) {
      hostLog('user.detail 关注列表接口失败，沿用资料字段：' + cleanMsg(e));
    }
    try {
      const fansSnap = await fetchKugouFansSnapshot(relationCreds);
      socialCounts.followeds = fansSnap.total;
    } catch (e) {
      hostLog('user.detail 粉丝列表接口失败，沿用资料字段：' + cleanMsg(e));
    }
  } else {
    hostLog('user.detail 缺少可用的关系接口凭证，沿用资料字段');
  }
  return buildUserDetail(info, creds, recentSongs, socialCounts);
}

async function userLevel() {
  const creds = currentAuthCreds();
  if (!creds) {
    throw makeErr('查看酷狗听歌等级需要先登录');
  }
  const appid = toInt(creds.appid, 0) || 1005;
  if (appid !== 1005 && appid !== 3116) {
    throw makeErr(
      '获取酷狗听歌等级需要 appid=1005 或 appid=3116 的登录凭证；当前凭证 appid=' +
        authAppidDiagnostic(creds) + '，本地登录态未清除，请重新登录酷狗账号',
      'auth_appid_mismatch'
    );
  }
  // 按当前凭证 appid 选择标准版(1005)/概念版(3116)签名，失败直接抛明确错误，不返回伪造的 Lv.0。
  const data = await fetchKugouGrade(creds);
  const level = toInt(data.p_grade, toInt(data.grade, 0));
  const basePoint = toNum(data.p_grade_point, 0);
  const currentPoint = toNum(data.p_current_point, toNum(data.p_grade_point, 0));
  const nextPoint = toNum(data.p_next_grade_point, 0);
  let progress = 0;
  if (nextPoint > basePoint) {
    progress = Math.max(0, Math.min(1, (currentPoint - basePoint) / (nextPoint - basePoint)));
  } else if (toInt(data.p_next_grade, 0) > level && nextPoint > 0) {
    progress = Math.max(0, Math.min(1, currentPoint / nextPoint));
  }
  const listenRaw = firstFiniteInt([
    data.listen_songs, data.listen_song_count, data.play_count, data.listen_count, data.p_current_point,
  ]);
  const nextRaw = firstFiniteInt([
    data.next_play_count, data.nextPlayCount, data.p_next_grade_point,
  ]);
  return {
    level: level,
    progress: progress,
    listenSongs: listenRaw === null ? 0 : Math.max(0, listenRaw),
    nextPlayCount: nextRaw === null ? 0 : Math.max(0, nextRaw),
  };
}

// ---------------- 方法分发 ----------------
async function dispatch(method, params) {
  const m = toStr(method);
  const p = asMap(params);
  function s(k, def) {
    return toStr(p[k], def === undefined ? '' : def);
  }
  function i(k, def) {
    return toInt(p[k], def === undefined ? 0 : def);
  }
  function b(k, def) {
    const v = p[k];
    if (v === undefined || v === null) return !!def;
    if (typeof v === 'number') return v !== 0;
    if (typeof v === 'boolean') return v;
    const t = toStr(v).toLowerCase();
    return t === 'true' || t === '1' || t === 'yes';
  }

  switch (m) {
    case 'handshake':
      return { protocol: PROTOCOL_VERSION, plugin: 'kugou', version: PLUGIN_VERSION };
    case 'shutdown':
      flushCache();
      return { ok: true };

    // ---- 搜索 ----
    case 'search.tracks':
      return await searchTracks(s('keyword', s('q')), i('offset'), i('limit', 30));
    case 'search.artists':
      return await searchArtists(s('keyword', s('q')), i('offset'), i('limit', 30));
    case 'search.albums':
      return await searchAlbums(s('keyword', s('q')), i('offset'), i('limit', 30));
    case 'search.podcastShows':
      return await searchPodcastShows(s('q', s('keyword')), i('offset'), i('limit', 30));
    case 'search.playlists':
      return await searchPlaylists(s('keyword', s('q')), i('offset'), i('limit', 30));
    case 'search.users':
      throw makeErr('酷狗插件暂不支持用户搜索：官方公开接口未提供可用的用户搜索能力');

    // ---- 曲目 / 取流 / 歌词 ----
    case 'track.detail': {
      const ids = parseIdList(p.ids);
      const out = [];
      let lastErr = null;
      for (let k = 0; k < ids.length; k++) {
        let e = getCache(ids[k]);
        if (!e) {
          let lookup = getLookup(ids[k]);
          let rebuildErr = '';
          if (!lookup) {
            try {
              lookup = await rebuildLookup(ids[k]);
              e = getCache(ids[k]);
            } catch (err) {
              rebuildErr = cleanMsg(err);
            }
          }
          if (lookup && !e) {
            try {
              const r = await fetchSongInfo(lookup.hash);
              if (r && r.data) {
                const enriched = enrichFromSongInfo({ id: ids[k], hash: lookup.hash, durationMs: lookup.durationMs }, r.data);
                rememberEntry(enriched);
                flushCache();
                e = getCache(ids[k]) || enriched;
              }
            } catch (_) {}
          }
          if (!e) {
            lastErr = makeErr('未找到酷狗曲目详情，ID ' + ids[k] + (rebuildErr ? '，自动重建索引失败：' + rebuildErr : '，请重新搜索该歌曲'));
            continue;
          }
        }
        out.push(dtoFromCache(e));
      }
      if (!out.length && lastErr) throw lastErr;
      return out;
    }
    case 'stream.resolve': {
      const ids = parseIdList(p.ids);
      if (!ids.length) throw makeErr('缺少曲目 ID，无法获取播放地址');
      const br = i('br', 128000);
      const result = {};
      let okCount = 0;
      let lastErr = null;
      for (let k = 0; k < ids.length; k++) {
        try {
          result[String(ids[k])] = await resolveOneTrack(ids[k], br);
          okCount++;
        } catch (e) {
          lastErr = e;
          hostLog('stream.resolve 失败 id=' + ids[k] + '：' + cleanMsg(e));
        }
      }
      flushCache();
      if (!okCount) throw lastErr || makeErr('未获取到可用播放地址');
      return result;
    }
    case 'lyric.get': {
      const lid = i('id');
      if (lid <= 0) return emptyLyric('无效的曲目 ID');
      return await fetchLyric(lid, b('withRomaji', true));
    }

    // ---- 歌单 ----
    case 'playlist.get': {
      return await playlistDetail(i('id', i('pid')));
    }
    case 'playlist.tracks': {
      if (Array.isArray(p.ids) || Array.isArray(p.add) || p.add !== undefined || p.ids !== undefined) {
        return await playlistModifyTracks(p);
      }
      const pid = toInt(p.pid !== undefined ? p.pid : p.id);
      return await fetchPlaylistWindowById(pid, i('offset'), i('limit', 30));
    }
    case 'playlist.hot':
      return await hotPlaylists(i('offset'), i('limit', 30));
    case 'playlist.user':
      return await userCloudPlaylists(i('uid'), i('limit', 100), i('offset', 0));
    case 'playlist.likedIds':
      return await userLikedIds(i('uid'));
    case 'playlist.create':
      return await playlistCreate(s('name'));
    case 'playlist.subscribe':
      return await playlistSubscribe(p);
    case 'playlist.update':
      return await playlistUpdate(p);
    case 'playlist.delete':
      return await playlistDelete(i('id'));
    case 'playlist.reorder':
      return await playlistReorder(p);
    case 'like.set':
      return await likeSet(p);

    // ---- 推荐 ----
    case 'recommend.playlists':
      return await recommendPlaylists();
    case 'recommend.daily':
      return await recommendDaily();
    case 'recommend.fm':
      return await recommendFm();
    case 'fm.trash':
      return fmTrash(i('id'));

    // ---- 听书 / 播客 ----
    case 'podcast.recommend':
      return await recommendPodcasts(i('limit', 20));
    case 'podcast.episodes':
      return await podcastEpisodes(i('showId'), s('showName'), i('offset'), i('limit', 50), b('asc', true));
    case 'podcast.detail':
      return await podcastDetail(i('showId'));
    case 'podcast.subscribed':
      return await podcastSubscribed(i('limit', 30), i('offset'));
    case 'podcast.recentVoices':
      return await podcastRecentVoices(i('limit', 50));

    // ---- 账号资料 / 等级 / 最近在听 ----
    case 'user.detail':
      return await userDetail(i('limit', KG_USER_RECENT_MAX));
    case 'user.level':
      return await userLevel();
    case 'user.follows':
      return await userFollows(i('uid'), i('limit', 30), i('offset', 0));
    case 'user.followers':
      return await userFollowers(i('uid'), i('limit', 30), i('offset', 0));
    case 'user.subscribedArtists':
      return await userSubscribedArtists(i('limit', 30), i('offset', 0));
    case 'user.subscribedAlbums':
      return await userSubscribedAlbums(i('limit', 30), i('offset', 0));
    case 'user.events':
      return await userEvents();

    // ---- 评论（只读） ----
    case 'comments.get':
      return await commentsGet(i('id'), i('limit', 20), i('offset', 0));
    case 'comments.add':
    case 'comments.delete':
      throw makeErr('酷狗音乐插件评论为只读：公开网页接口不支持发布或删除评论');

    // ---- 榜单 ----
    case 'charts.list':
      return await chartsList();

    // ---- 艺人 / 专辑 ----
    case 'artist.detail':
      return await artistDetail(i('id'));
    case 'artist.songs':
      return await artistSongs(i('id'), i('offset'), i('limit', 30));
    case 'album.detail':
      return await albumDetail(i('id'));

    // ---- 登录 ----
    case 'auth.state': {
      if (!state.auth || !state.auth.cookies) return loggedOut();
      return {
        loggedIn: true,
        userId: toInt(state.auth.userId),
        nickname: clean(toStr(state.auth.nickname)),
        avatarUrl: fixImage(toStr(state.auth.avatarUrl)),
        vip: state.auth.vip === true,
      };
    }
    case 'auth.account':
      return await fetchAccount();
    case 'auth.cookie.help':
      return cookieHelp();
    case 'auth.cookie.export':
      return exportCookie();
    case 'auth.login.cookie':
      return await loginWithCookie(s('cookie', s('raw', s('value'))));
    case 'auth.logout':
      return await logoutAccount();
    case 'auth.qr.create':
      return await createQrLogin();
    case 'auth.qr.poll':
      return await pollQrLogin(s('key'));
    case 'auth.login.phone':
    case 'auth.login.sms':
    case 'auth.sms.send':
      throw makeErr('酷狗插件暂不支持手机号或短信登录（公开网页短信接口需要额外加密与风控校验），请使用扫码或 Cookie 登录');
    case 'mv.detail':
      return await mvDetail(i('id'));
  }

  const e = new Error('method not found: ' + m);
  e.code = -32601;
  throw e;
}

module.exports = { dispatch };