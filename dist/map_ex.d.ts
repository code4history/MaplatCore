import { Feature, Map } from 'ol';
import { Style } from 'ol/style';
import { StyleFunction } from 'ol/style/Style';
import { IconAnimationState, MarkerAnimation } from './icon_animation';
/**
 * ピンの Style を icon（画像の URL・Icon の設定・Style）から作る。
 * 前面と背面でピンの見た目を 1 つの規則に保つため、setMarker と範囲外の描画が共有する。
 */
export declare function markerStyleFrom(icon: any, animation?: MarkerAnimation, state?: IconAnimationState): Style | StyleFunction;
export declare class MaplatMap extends Map {
    fakeGps: any;
    fakeRadius: any;
    geolocation: any;
    homePosition: any;
    northUp: boolean;
    tapDuration: number;
    homeMarginPixels: number;
    tapUIVanish: boolean;
    alwaysGpsOn: boolean;
    private __ignore_first_move;
    constructor(optOptions: any);
    forEachFeatureAtPixel<T>(pixel: Parameters<Map["hasFeatureAtPixel"]>[0], callback: Parameters<typeof Map.prototype.forEachFeatureAtPixel<T>>[1], options?: Parameters<Map["hasFeatureAtPixel"]>[1]): T | undefined;
    hasFeatureAtPixel(...[pixel, options]: Parameters<Map["hasFeatureAtPixel"]>): boolean;
    static applyWmtsZoomGate(layer: any, source: any): void;
    static spawnLayer(layer: any, source: any, container: any): any;
    getLayer(name?: string): any;
    getSource(name?: string): any;
    setFeature(data: any, style: any, layer: any): Feature<any, {
        [x: string]: any;
    }>;
    removeFeature(feature: any, layer: any): void;
    resetFeature(layer: any): void;
    setGPSPosition(pos: any, type?: any): void;
    setMarker(xy: any, data: any, markerStyle: any, layer: any): Feature<any, {
        [x: string]: any;
    }>;
    resetMarker(layer: any): void;
    setLine(xys: any, stroke: any, layer: any): Feature<any, {
        [x: string]: any;
    }>;
    setVector(coords: any, type: string | undefined, style: any, layer: any): Feature<any, {
        [x: string]: any;
    }>;
    resetLine(layer: any): void;
    resetVector(layer: any): void;
    setEnvelope(xys: any, stroke: any, layer: any): Feature<any, {
        [x: string]: any;
    }>;
    removeEnvelope(feature: any, layer: any): void;
    resetEnvelope(layer: any): void;
    setFillEnvelope(xys: any, stroke: any, fill: any, layer: any): Feature<any, {
        [x: string]: any;
    }>;
    exchangeSource(source?: any): void;
    setLayer(source?: any): void;
    setTransparency(percentage: any): void;
    setGPSMarker(position: any, ignoreMove: any): void;
}
