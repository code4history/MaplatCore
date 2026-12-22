import { normalizeArg } from "./functions";
import Weiwudi from "@c4h/weiwudi";
import { NowMap } from "./source/nowmap";
import { TmsMap } from "./source/tmsmap";
import { MapboxMap } from "./source/mapboxmap";
import { MapLibreMap } from "./source/maplibremap";
import { GoogleMap } from "./source/googlemap";
import { HistMap } from "./source/histmap";
import { HistMap_tin } from "./source/histmap_tin";
import { getHistMapDimensions } from "./source/store_handler";
import { isProviderMapType } from "./source/mixin";
import {
  applyIiifTileUrlFunction,
  isIiifDelivery,
  prepareIiifOptions,
  wantsIiifDelivery
} from "./iiif/delivery";
import "whatwg-fetch";

export type MaplatSource = HistMap | NowMap | GoogleMap;
export type BackmapSource = NowMap | GoogleMap;

import osm from "../parts/osm.jpg";
import gsi from "../parts/gsi.jpg";
import gsi_ortho from "../parts/gsi_ortho.jpg";

const baseDict = {
  osm: {
    mapID: "osm",
    title: {
      ja: "オープンストリートマップ",
      en: "OpenStreetMap"
    },
    label: {
      ja: "OSM(現在)",
      en: "OSM(Now)"
    },
    attr: "©︎ OpenStreetMap contributors",
    license: "Custom",
    dataLicense: "ODbL",
    licenseNote: {
      ja: "©︎ OpenStreetMap contributors（OpenStreetMap Copyright: https://www.openstreetmap.org/copyright）",
      en: "©︎ OpenStreetMap contributors (OpenStreetMap Copyright: https://www.openstreetmap.org/copyright)"
    },
    maptype: "base",
    // maxZoom必須: 未指定だとWeiwudi(SWタイルキャッシュ)登録時にズーム上限0と
    // 解釈される環境があり、キャッシュ経由の全タイルが404になる (#78)
    maxZoom: 19,
    thumbnail: osm,
    urls: [
      "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
      "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
      "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png"
    ]
  },
  gsi: {
    mapID: "gsi",
    title: {
      ja: "地理院地図",
      en: "Geospatial Information Authority of Japan Map"
    },
    label: {
      ja: "地理院地図",
      en: "GSI Map"
    },
    attr: {
      ja: "国土地理院",
      en: "The Geospatial Information Authority of Japan"
    },
    license: "Custom",
    dataLicense: "Custom",
    licenseNote: {
      ja: "公共データ利用規約 第1.0版（PDL1.0）／出典：国土地理院ウェブサイト",
      en: "Public Data License 1.0 / Source: GSI website"
    },
    dataLicenseNote: {
      ja: "公共データ利用規約 第1.0版（PDL1.0）",
      en: "Public Data License 1.0"
    },
    maptype: "base",
    url: "https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png",
    maxZoom: 18,
    thumbnail: gsi
  },
  gsi_ortho: {
    mapID: "gsi_ortho",
    title: {
      ja: "地理院地図オルソ航空写真",
      en: "Geospatial Information Authority of Japan Ortho aerial photo"
    },
    label: {
      ja: "地理院オルソ",
      en: "GSI Ortho"
    },
    attr: {
      ja: "国土地理院",
      en: "The Geospatial Information Authority of Japan"
    },
    license: "Custom",
    dataLicense: "Custom",
    licenseNote: {
      ja: "公共データ利用規約 第1.0版（PDL1.0）／出典：国土地理院ウェブサイト",
      en: "Public Data License 1.0 / Source: GSI website"
    },
    dataLicenseNote: {
      ja: "公共データ利用規約 第1.0版（PDL1.0）",
      en: "Public Data License 1.0"
    },
    maptype: "base",
    url: "https://cyberjapandata.gsi.go.jp/xyz/ort/{z}/{x}/{y}.jpg",
    maxZoom: 18,
    thumbnail: gsi_ortho
  }
};

const checkMapTypeIsWMTS = (maptype?: string) => (maptype || '').match(/^(?:base|overlay|google(?:_(?:roadmap|satellite|hybrid|terrain))?|mapbox|maplibre|osm)$/);

/**
 * 全体の最大・最小ズーム（mercMinZoom / mercMaxZoom。アプリの設定の minZoom / maxZoom の写し）を、
 * 持たないレイヤの minZoom / maxZoom に写す。zoomRestriction のときだけ（表示を従来のまま保つため）。
 * 写すのは WMTS 系のレイヤだけで、古地図は画像から maxZoom を決め、minZoom は地図の設定が正本なので写さない。
 * ここでのみ全体の値を使い、以降はレイヤ単位の設定だけを見る（dropGlobalZoomKeys で全体の鍵を落とす）。
 */
function writeGlobalZoomIntoLayer(options: any) {
  if (options.zoomRestriction) {
    options.maxZoom = options.maxZoom || options.mercMaxZoom;
    options.minZoom = options.minZoom || options.mercMinZoom;
  }
}

/** 全体の最大・最小ズームの鍵（mercMinZoom / mercMaxZoom / zoomRestriction）を options から落とす */
function dropGlobalZoomKeys(options: any) {
  delete options.zoomRestriction;
  delete options.mercMaxZoom;
  delete options.mercMinZoom;
}
// provider（google/mapbox/maplibre）は
// Maplat 同梱タイルのテンプレート url を持たない。自動補完すると ol/source/Google.js の
// baseUrl(= options.url || 'https://tile.googleapis.com/') を汚染し、Google Maps Platform への
// createSession リクエストがプレビューサーバ宛てに誤送信される（404）。data.url に手動値が
// 残っていた場合も同様に汚染し得るため、provider は url/urls を自動補完・手動値の両方とも
// 対象から除外する（isProviderMapType の定義は source/mixin.ts が正本。addCommonOptions 経由で
// mapbox/maplibre にも同じ判定を効かせる必要があるため）

/**
 * 組み込みの地図をオブジェクトで書いた要素か（例: { "mapID": "osm", "minZoom": 10 }）。
 * maptype・settingFile・noload のどれかがあれば、自前の地図の定義なので組み込みとして扱わない。
 * ここで true でも、同じ mapID の自前の maps/<mapID>.json があれば、そちらを先に使う
 * （以前からこの書き方は maps/<mapID>.json を読んでいたので、読めた設定は変えない）。
 * 組み込みの定義へ落とすのは、その設定ファイルが読めなかったときだけ。
 */
function isBundledBaseObject(options: any): boolean {
  return (
    !!options &&
    typeof options.mapID === "string" &&
    Object.prototype.hasOwnProperty.call(baseDict, options.mapID) &&
    options.maptype == null &&
    options.settingFile == null &&
    !options.noload
  );
}

export async function mapSourceFactory(options: any, commonOptions: any): Promise<any> {
  let bundledFallback: any;
  if (typeof options === "string") {
    // baseDict エントリを破壊的に書き換えない
    options = { ...(baseDict as any)[options] };
  } else if (isBundledBaseObject(options)) {
    // 組み込みの地図（"osm"・"gsi" など）のオブジェクトの書き方。自前の maps/<mapID>.json が読めればそれを使い、
    // 読めなければ組み込みの定義に、書かれた鍵を重ねて使う（この控えは Object.assign で書き換わる前に取る）
    bundledFallback = { ...(baseDict as any)[options.mapID], ...options };
  }

  options = normalizeArg(Object.assign(options, commonOptions));
  // 解決結果が undefined のときは label キーを実体化しない。
  // 実体化すると、settingFile 経路（:188 の Object.assign(resp, options)）で
  // 設定ファイル側の label が undefined で潰れる（Object.assign は値が undefined でも
  // own enumerable property をコピーするため）。:189 のフォールバックは resp.year であり、
  // ベースマップは year を持たないため復旧もしない。
  // label / year のどちらかが存在する場合の結果は従来と同一。
  const resolvedLabel = options.label || options.year;
  if (resolvedLabel !== undefined) options.label = resolvedLabel;
  if (checkMapTypeIsWMTS(options.maptype)) {
    const targetSrc =
      options.maptype === "base"
        ? NowMap
        : options.maptype === "overlay"
          ? TmsMap
          : options.maptype === "mapbox"
            ? MapboxMap
            : options.maptype === "maplibre"
              ? MapLibreMap
              : GoogleMap;
    if (!targetSrc.isBasemap()) {
      if (!options.homePosition) options.homePosition = options.homePos;
      if (!options.mercZoom) options.mercZoom = options.defZoom;
    } else {
      options.homePosition = options.homePos;
      options.mercZoom = options.defZoom;
    }
    delete options.homePos;
    delete options.defZoom;
    writeGlobalZoomIntoLayer(options);
    dropGlobalZoomKeys(options);
    if (!options.imageExtension) options.imageExtension = "jpg";
    if (isProviderMapType(options.maptype)) {
      // 自動補完を止めるだけでは足りない。data.url に手動値が
      // 残っている場合はそのまま ol/source/Google 等の baseUrl を汚染し得た（同型バグ）。
      // provider は自動補完・手動値のいずれの url/urls も使わないため、ここで確実に除去する
      delete options.url;
      delete options.urls;
    } else if (options.mapID && !options.url && !options.urls) {
      options.url = options.tms
        ? `tiles/${options.mapID}/{z}/{x}/{-y}.${options.imageExtension}`
        : `tiles/${options.mapID}/{z}/{x}/{y}.${options.imageExtension}`;
    }
    options.weiwudi = await registerMapToSW(options);
    if (options.weiwudi) {
      options.url = options.weiwudi.url;
      delete options.urls;
    }
    const obj = await targetSrc.createAsync(options);
    await obj.initialWait;
    return obj;
  } else if (options.noload) {
    dropGlobalZoomKeys(options);
    // IIIF Image の地図だけ、URL の関数を解決してから作る（それ以外は await を挟まない）
    const iiifNoload = wantsIiifDelivery(options);
    if (iiifNoload) {
      await prepareIiifOptions(options, {
        width: options.width,
        height: options.height
      });
    }
    const obj = new HistMap_tin(options);
    if (iiifNoload) applyIiifTileUrlFunction(obj, options);
    return obj;
  }


  const url = options.settingFile || `maps/${options.mapID}.json`;

  let resp: any;
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Fail to load map json");
    }
    resp = await response.json();
  } catch (e) {
    // 組み込みの地図をオブジェクトで書いたのに自前の設定ファイルが無いときは、組み込みの定義で作る
    if (bundledFallback) return mapSourceFactory(bundledFallback, commonOptions);
    throw e;
  }
  options = normalizeArg(Object.assign(resp, options));
  options.label = options.label || resp.year;
  if (!options.maptype) options.maptype = "maplat";

  if (checkMapTypeIsWMTS(options.maptype)) {
    const targetSrc =
      options.maptype === "base"
        ? NowMap
        : options.maptype === "overlay"
          ? TmsMap
          : options.maptype === "mapbox"
            ? MapboxMap
            : options.maptype === "maplibre"
              ? MapLibreMap
              : GoogleMap;
    if (!targetSrc.isBasemap()) {
      if (!options.homePosition) options.homePosition = options.homePos;
      if (!options.mercZoom) options.mercZoom = options.defZoom;
    } else {
      options.homePosition = options.homePos;
      options.mercZoom = options.defZoom;
    }
    delete options.homePos;
    delete options.defZoom;
    writeGlobalZoomIntoLayer(options);
    dropGlobalZoomKeys(options);
    if (!options.imageExtension) options.imageExtension = "jpg";
    if (isProviderMapType(options.maptype)) {
      // 手動値からの汚染防止（上の分岐と同型。設定 json 経由の読み込み経路）
      delete options.url;
      delete options.urls;
    } else if (options.mapID && !options.url && !options.urls) {
      options.url = options.tms
        ? `tiles/${options.mapID}/{z}/{x}/{-y}.${options.imageExtension}`
        : `tiles/${options.mapID}/{z}/{x}/{y}.${options.imageExtension}`;
    }
    options.weiwudi = await registerMapToSW(options);
    if (options.weiwudi) {
      options.url = options.weiwudi.url;
      delete options.urls;
    }
    const obj = await targetSrc.createAsync(options);
    try {
      await obj.initialWait;
      return obj;
    } catch (_e) {
      return obj;
    }
  }

  dropGlobalZoomKeys(options);
  delete options.homePos;
  delete options.defZoom;
  if (!options.imageExtension) options.imageExtension = "jpg";
  // IIIF Image の地図は tiles/<mapID>/... の url を補わない（delivery の URL を使う）
  const iiifMap = wantsIiifDelivery(options);
  if (!iiifMap && options.mapID && !options.url && !options.urls) {
    options.url = `tiles/${options.mapID}/{z}/{x}/{y}.${options.imageExtension}`;
  }
  if (options.tinEnabled !== false && !options.compiled?.wh) {
    console.error(
      `[Maplat] Missing compiled.wh for mapID=${options.mapID}. Check map setting file: ${url}`
    );
  }
  const [width, height] = getHistMapDimensions(options);
  options.width = options.width || width;
  options.height = options.height || height;
  if (iiifMap) {
    await prepareIiifOptions(options, { width, height });
  }
  options.weiwudi = await registerMapToSW(options);
  if (options.weiwudi) {
    options.url = options.weiwudi.url;
    delete options.urls;
  }
  const obj = await HistMap_tin.createAsync(options);
  applyIiifTileUrlFunction(obj, options);
  await obj.initialWait;
  // setupMapParameter uses callback pattern, wrap it in Promise
  await new Promise<void>((resolve) => {
    obj.setupMapParameter(() => resolve());
  });
  return obj;
}

// ---- Service Worker の制御を待つ（初めて開いたページだけ） ----
// Weiwudi.registerMap は最初に Service Worker への確認（ping）を 1 回だけ出し、結果をページの間
// 覚える。Service Worker の登録が済んでも、ページが制御下に入る前に出した ping は失敗するので、
// そのページではすべての地図のキャッシュが無効になる。最初の登録の前に、制御を 1 回だけ待つ。

/** 待ち全体の上限。切れたら従来どおりキャッシュなしで進む */
const SW_CONTROL_TIMEOUT_MS = 3000;
/** 登録の状態を見直す間隔 */
const SW_POLL_INTERVAL_MS = 50;

/** enable-cache なのに Service Worker の登録が無い（警告は 1 回だけ） */
let warnedMissingSwRegistration = false;
/** 待っても制御が来なかった（警告は 1 回だけ） */
let warnedNoSwControl = false;

const warnMissingSwRegistration = () => {
  if (warnedMissingSwRegistration) return;
  warnedMissingSwRegistration = true;
  console.warn(
    "[Maplat] enableCache is on but no Service Worker registration was found; tile cache stays off. Register a Service Worker before creating maps."
  );
};

const warnNoSwControl = () => {
  if (warnedNoSwControl) return;
  warnedNoSwControl = true;
  console.warn(
    `[Maplat] Service Worker did not take control within ${SW_CONTROL_TIMEOUT_MS} ms; tile cache stays off for this page.`
  );
};

let swControl: Promise<void> | undefined;

/**
 * ページが Service Worker の制御下に入るのを待つ（ページで 1 回だけ。例外は出さない）。
 * 待つのは「制御が無く、登録があり、まだ有効になっていない（active が無いか activating）」ときだけ。
 * 登録が無いときは待たず、知らせる。制御がある・すでに有効な Service Worker だけのときは待たない。
 * 待っても制御が来なかったら上限（3 秒）で諦め、知らせて従来どおり進む。
 */
function waitSwControl(): Promise<void> {
  swControl ??= (async () => {
    const sw =
      typeof navigator !== "undefined" ? navigator.serviceWorker : undefined;
    if (!sw) {
      warnMissingSwRegistration();
      return;
    }
    if (sw.controller) return;

    let stopped = false;
    let timedOut = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<void>(resolve => {
      timer = setTimeout(() => {
        timedOut = true;
        resolve();
      }, SW_CONTROL_TIMEOUT_MS);
    });
    const pause = () =>
      new Promise<void>(resolve => setTimeout(resolve, SW_POLL_INTERVAL_MS));

    const wait = (async () => {
      // 制御が来たことの検知は Weiwudi の関数に任せる（登録が見えてから 1 回だけ呼ぶ）
      let controlled: Promise<void> | undefined;
      let idleCount = 0;
      while (!stopped && !sw.controller) {
        const reg = await sw.getRegistration().catch(() => undefined);
        if (stopped || sw.controller) return;
        if (!reg) {
          // 登録が無いときは待たない
          warnMissingSwRegistration();
          return;
        }
        controlled ??= Weiwudi.waitForController().catch(() => undefined);
        // activate の中で claim する Service Worker は、activated になる頃には制御を渡している。
        // 通知の前後を取り違えないよう、続けて 2 回見えたときだけ「来ない」と判断する
        // waiting の worker は自分では今のページの制御を取らないので、判定に入れない
        const idle = !reg.installing && reg.active?.state === "activated";
        idleCount = idle ? idleCount + 1 : 0;
        if (idleCount >= 2) return;
        await Promise.race([controlled, pause()]);
      }
    })();

    try {
      await Promise.race([wait, timeout]);
      if (timedOut && !sw.controller) warnNoSwControl();
    } finally {
      stopped = true;
      clearTimeout(timer);
    }
  })().catch(() => undefined);
  return swControl;
}

export async function registerMapToSW(options: any) {
  const setting: any = {};
  // #90: 地図ごとの noCache で Weiwudi への登録を外す。設定ファイルは JSON なので真偽値で書ける ∴ "true" 等の文字列は真とみなさない（=== true）
  // IIIF Image の地図は URL の関数を配信ごとに作り直すので、キャッシュの層を通さない
  if (options.maptype === "mapbox" || options.maptype === "maplibre" || options.maptype === "google" || !options.enableCache || options.noCache === true || isIiifDelivery(options)) return;
  else if (options.maptype === "base" || options.maptype === "overlay")
    setting.type = "wmts";
  else setting.type = "xyz";
  setting.url = options.urls ? options.urls : options.url;
  setting.width = options.width;
  setting.height = options.height;
  setting.maxZoom = options.maxZoom;
  setting.minZoom = options.minZoom;
  // タイルキャッシュ有効期間(ms)。Weiwudi側の既定は24時間 (code4history/Weiwudi#2)
  if (options.cacheTtl !== undefined) setting.cacheTtl = options.cacheTtl;
  const lngLats = options.envelopeLngLats;
  if (lngLats) {
    const minMax = lngLats.reduce(
      (prev: number[], curr: number[]) => {
        prev[0] = prev[0] > curr[0] ? curr[0] : prev[0];
        prev[1] = prev[1] < curr[0] ? curr[0] : prev[1];
        prev[2] = prev[2] > curr[1] ? curr[1] : prev[2];
        prev[3] = prev[3] < curr[1] ? curr[1] : prev[3];
        return prev;
      },
      [Infinity, -Infinity, Infinity, -Infinity]
    );
    ["minLng", "maxLng", "minLat", "maxLat"].map((key, index) => {
      setting[key] = minMax[index];
    });
  }
  let ret;
  try {
    await waitSwControl();
    ret = await Weiwudi.registerMap(options.mapID, setting);
  } catch (_e) {
    // Ignore error
  }
  return ret;
}
