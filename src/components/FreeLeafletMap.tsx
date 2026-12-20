import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { COLORS } from '../theme/tokens';
import type { PersonProfile } from '../types/app';
import { LEAFLET_INLINE_CSS, LEAFLET_INLINE_JS } from '../utils/leafletInline';
import { buildAvatarHtmlSvg, buildCoupleHugHtmlSvg } from './AvatarSvg';

export type MapFocusMode = 'both' | 'me';

interface FreeLeafletMapProps {
  me: PersonProfile;
  partner: PersonProfile;
  isUnder100m: boolean;
  showPartner?: boolean;
  focusMode?: MapFocusMode;
  focusTick?: number;
  height?: number;
  onInteractionChange?: (interacting: boolean) => void;
}

function resolveCouplePair(me: PersonProfile, partner: PersonProfile) {
  return me.gender === 'female'
    ? { male: partner, female: me }
    : { male: me, female: partner };
}

export function FreeLeafletMap({
  me,
  partner,
  isUnder100m,
  showPartner = false,
  focusMode = 'both',
  focusTick = 0,
  height = 280,
  onInteractionChange,
}: FreeLeafletMapProps) {
  const webViewRef = useRef<WebView<object> | null>(null);
  const loadedRef = useRef(false);
  const latestPropsRef = useRef({
    me,
    partner,
    isUnder100m,
    showPartner,
    focusMode,
  });
  latestPropsRef.current = { me, partner, isUnder100m, showPartner, focusMode };

  const syncMapToWebView = useCallback(() => {
    if (!loadedRef.current) return;
    const snap = latestPropsRef.current;
    const meSvg = JSON.stringify(buildAvatarHtmlSvg(snap.me));
    const partnerSvg = JSON.stringify(buildAvatarHtmlSvg(snap.partner));
    const pair = resolveCouplePair(snap.me, snap.partner);
    const hugSvg = JSON.stringify(buildCoupleHugHtmlSvg(pair.male, pair.female));
    const focusArg = JSON.stringify(snap.focusMode);
    const script = `if (window.updateCoupleMap) { window.updateCoupleMap(${snap.me.lat}, ${snap.me.lng}, ${snap.partner.lat}, ${snap.partner.lng}, ${meSvg}, ${partnerSvg}, ${hugSvg}, ${snap.isUnder100m}, ${snap.showPartner}, ${focusArg}); } true;`;
    webViewRef.current?.injectJavaScript(script);
  }, []);

  const initialHtml = useMemo(() => {
    const meSvg = JSON.stringify(buildAvatarHtmlSvg(me));
    const partnerSvg = JSON.stringify(buildAvatarHtmlSvg(partner));
    const pair = resolveCouplePair(me, partner);
    const hugSvg = JSON.stringify(buildCoupleHugHtmlSvg(pair.male, pair.female));
    const initialFocus = JSON.stringify(focusMode);
    const centerLat = (
      focusMode === 'me' || !showPartner ? me.lat : (me.lat + partner.lat) / 2
    ).toFixed(5);
    const centerLng = (
      focusMode === 'me' || !showPartner ? me.lng : (me.lng + partner.lng) / 2
    ).toFixed(5);

    return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <style>
${LEAFLET_INLINE_CSS}
    html, body, #map {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background-color: #EAE3D4;
      overflow: hidden;
      font-family: system-ui, -apple-system, sans-serif;
    }
    .leaflet-tile-pane {
      filter: sepia(8%) saturate(94%) contrast(99%);
    }
    .leaflet-control-zoom a {
      background-color: #FAF7F0 !important;
      color: #182538 !important;
      border-color: rgba(24, 37, 56, 0.18) !important;
      font-weight: 600 !important;
    }
    .layer-switcher {
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 999;
      display: flex;
      gap: 4px;
      background: rgba(250, 247, 240, 0.94);
      border: 1px solid rgba(24, 37, 56, 0.18);
      border-radius: 8px;
      padding: 3px;
      box-shadow: 0 2px 8px rgba(24, 37, 56, 0.12);
    }
    .layer-btn {
      border: 0;
      background: transparent;
      color: #47586E;
      font-size: 11px;
      font-weight: 600;
      padding: 4px 8px;
      border-radius: 6px;
      cursor: pointer;
    }
    .layer-btn.active {
      background: #2B548A;
      color: #FAF7F0;
    }
    .pin-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 42px;
      height: 50px;
    }
    .avatar-map-pin {
      display: flex;
      align-items: flex-end;
      justify-content: center;
      border-radius: 11px;
      background-color: #FAF7F0;
      padding: 0;
      overflow: hidden;
      border: 1.5px solid #2B548A;
      box-shadow: 0 3px 10px rgba(24, 37, 56, 0.18);
      width: 42px;
      height: 42px;
      box-sizing: border-box;
    }
    .avatar-map-pin.partner-pin {
      border-color: #C28D2E;
    }
    .pin-anchor-dot {
      width: 7px;
      height: 7px;
      border-radius: 999px;
      margin-top: 2px;
      background-color: #2B548A;
      border: 1.5px solid #FAF7F0;
    }
    .pin-anchor-dot.partner-dot {
      background-color: #C28D2E;
    }
    @keyframes mapHeartRise {
      0% { transform: translateY(6px) scale(0.55); opacity: 0; }
      25% { opacity: 0.96; }
      100% { transform: translateY(-20px) scale(1.08); opacity: 0; }
    }
    .hug-pin-wrap {
      width: 88px;
      height: 84px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: flex-end;
      position: relative;
    }
    .hug-hearts {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 28px;
      pointer-events: none;
    }
    .hug-h1 {
      position: absolute;
      left: 36px;
      top: 8px;
      animation: mapHeartRise 2.1s ease-out infinite;
    }
    .hug-h2 {
      position: absolute;
      left: 22px;
      top: 11px;
      animation: mapHeartRise 2.3s ease-out 0.7s infinite;
    }
    .hug-h3 {
      position: absolute;
      right: 22px;
      top: 11px;
      animation: mapHeartRise 2.5s ease-out 1.4s infinite;
    }
    .hug-map-pin {
      width: 84px;
      height: 56px;
      border-radius: 12px;
      background-color: #FAF7F0;
      border: 2px solid #2B548A;
      box-shadow: 0 4px 12px rgba(24, 37, 56, 0.22);
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      box-sizing: border-box;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <div class="layer-switcher">
    <button id="btn-osm" class="layer-btn active" type="button">Harita</button>
    <button id="btn-voyager" class="layer-btn" type="button">Sade</button>
    <button id="btn-esri" class="layer-btn" type="button">Uydu</button>
  </div>
  <script>
${LEAFLET_INLINE_JS}
  </script>
  <script>
    (function() {
      var currentMeSvg = ${meSvg};
      var currentPartnerSvg = ${partnerSvg};
      var currentHugSvg = ${hugSvg};
      var currentSolid = ${isUnder100m};
      var currentShowPartner = ${showPartner};

      if (typeof L === 'undefined') {
        document.getElementById('map').innerHTML = '<div style="padding:20px;color:#182538;font-size:13px;">Harita motoru baslatilamadi</div>';
        return;
      }

      var map = L.map('map', {
        zoomControl: true,
        attributionControl: false
      }).setView([${centerLat}, ${centerLng}], ${focusMode === 'me' || !showPartner ? 16 : 13});

      var layers = {
        osm: L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }),
        voyager: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd' }),
        esri: L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19 })
      };

      var activeLayerKey = 'osm';
      var activeLayer = layers.osm.addTo(map);
      var tileErrCount = 0;

      function switchLayer(key) {
        if (!layers[key]) return;
        if (activeLayer) {
          map.removeLayer(activeLayer);
        }
        activeLayerKey = key;
        tileErrCount = 0;
        activeLayer = layers[key].addTo(map);
        ['osm', 'voyager', 'esri'].forEach(function(k) {
          var el = document.getElementById('btn-' + k);
          if (el) el.className = 'layer-btn' + (k === key ? ' active' : '');
        });
      }

      layers.osm.on('tileerror', function() {
        tileErrCount += 1;
        if (activeLayerKey === 'osm' && tileErrCount >= 4) {
          switchLayer('voyager');
        }
      });
      layers.voyager.on('tileerror', function() {
        tileErrCount += 1;
        if (activeLayerKey === 'voyager' && tileErrCount >= 4) {
          switchLayer('esri');
        }
      });

      document.getElementById('btn-osm').addEventListener('click', function() { switchLayer('osm'); });
      document.getElementById('btn-voyager').addEventListener('click', function() { switchLayer('voyager'); });
      document.getElementById('btn-esri').addEventListener('click', function() { switchLayer('esri'); });

      function makeIcon(svg, isPartner) {
        return L.divIcon({
          className: '',
          html: '<div class="pin-wrap"><div class="avatar-map-pin ' + (isPartner ? 'partner-pin' : '') + '">' + svg + '</div><div class="pin-anchor-dot ' + (isPartner ? 'partner-dot' : '') + '"></div></div>',
          iconSize: [42, 50],
          iconAnchor: [21, 46]
        });
      }

      var HEART_SVG_NAVY = '<svg width="15" height="15" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill="#2B548A" /></svg>';
      var HEART_SVG_HONEY = '<svg width="12" height="12" viewBox="0 0 24 24"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" fill="#C9932E" /></svg>';

      function makeHugIcon(svg) {
        return L.divIcon({
          className: '',
          html: '<div class="hug-pin-wrap"><div class="hug-hearts"><span class="hug-h1">' + HEART_SVG_NAVY + '</span><span class="hug-h2">' + HEART_SVG_HONEY + '</span><span class="hug-h3">' + HEART_SVG_NAVY + '</span></div><div class="hug-map-pin">' + svg + '</div><div class="pin-anchor-dot"></div></div>',
          iconSize: [88, 84],
          iconAnchor: [44, 80]
        });
      }

      var meMarker = L.marker([${me.lat}, ${me.lng}], {
        draggable: false,
        icon: makeIcon(currentMeSvg, false)
      });

      var partnerMarker = L.marker([${partner.lat}, ${partner.lng}], {
        draggable: false,
        icon: makeIcon(currentPartnerSvg, true)
      });

      var line = L.polyline([[${me.lat}, ${me.lng}], [${partner.lat}, ${partner.lng}]], {
        color: '#2B548A',
        weight: 2.5,
        dashArray: currentSolid ? null : '6, 6',
        opacity: 0.9
      });

      var hugMarker = L.marker([(${me.lat} + ${partner.lat}) / 2, (${me.lng} + ${partner.lng}) / 2], {
        draggable: false,
        icon: makeHugIcon(currentHugSvg)
      });

      function syncMarkerVisibility(meLat, meLng, pLat, pLng) {
        if (currentShowPartner && currentSolid) {
          if (map.hasLayer(meMarker)) map.removeLayer(meMarker);
          if (map.hasLayer(partnerMarker)) map.removeLayer(partnerMarker);
          if (map.hasLayer(line)) map.removeLayer(line);
          hugMarker.setLatLng([(meLat + pLat) / 2, (meLng + pLng) / 2]);
          hugMarker.setIcon(makeHugIcon(currentHugSvg));
          if (!map.hasLayer(hugMarker)) hugMarker.addTo(map);
        } else {
          if (map.hasLayer(hugMarker)) map.removeLayer(hugMarker);
          if (!map.hasLayer(meMarker)) meMarker.addTo(map);
          if (currentShowPartner) {
            if (!map.hasLayer(partnerMarker)) partnerMarker.addTo(map);
            if (!map.hasLayer(line)) line.addTo(map);
          } else {
            if (map.hasLayer(partnerMarker)) map.removeLayer(partnerMarker);
            if (map.hasLayer(line)) map.removeLayer(line);
          }
        }
      }

      syncMarkerVisibility(${me.lat}, ${me.lng}, ${partner.lat}, ${partner.lng});

      function applyViewport(meLat, meLng, pLat, pLng, mode, withPartner, solidLine) {
        if (withPartner && solidLine) {
          map.setView([(meLat + pLat) / 2, (meLng + pLng) / 2], 17, { animate: true });
        } else if (!withPartner || mode === 'me') {
          map.setView([meLat, meLng], 16, { animate: true });
        } else {
          var b = L.latLngBounds([[meLat, meLng], [pLat, pLng]]);
          map.fitBounds(b, { padding: [40, 40], maxZoom: 16 });
        }
      }

      function forceResize() {
        try { map.invalidateSize(true); } catch (e) {}
      }
      if (typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(forceResize).observe(document.getElementById('map'));
      }
      setTimeout(forceResize, 60);
      setTimeout(forceResize, 260);
      setTimeout(forceResize, 750);

      applyViewport(${me.lat}, ${me.lng}, ${partner.lat}, ${partner.lng}, ${initialFocus}, currentShowPartner, currentSolid);

      window.updateCoupleMap = function(meLat, meLng, pLat, pLng, meSvgHtml, pSvgHtml, hugSvgHtml, solidLine, withPartner, mode) {
        currentMeSvg = meSvgHtml;
        currentPartnerSvg = pSvgHtml;
        currentHugSvg = hugSvgHtml;
        currentSolid = Boolean(solidLine);
        currentShowPartner = Boolean(withPartner);

        meMarker.setLatLng([meLat, meLng]);
        meMarker.setIcon(makeIcon(meSvgHtml, false));
        partnerMarker.setLatLng([pLat, pLng]);
        partnerMarker.setIcon(makeIcon(pSvgHtml, true));
        line.setLatLngs([[meLat, meLng], [pLat, pLng]]);
        line.setStyle({ dashArray: currentSolid ? null : '6, 6' });

        syncMarkerVisibility(meLat, meLng, pLat, pLng);

        forceResize();
        applyViewport(meLat, meLng, pLat, pLng, mode || 'both', currentShowPartner, currentSolid);
      };
    })();
  </script>
</body>
</html>`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    syncMapToWebView();
  }, [
    syncMapToWebView,
    me.lat,
    me.lng,
    me.gender,
    me.hairStyle,
    me.hairColor,
    me.shirtColor,
    me.glasses,
    partner.lat,
    partner.lng,
    partner.gender,
    partner.hairStyle,
    partner.hairColor,
    partner.shirtColor,
    partner.glasses,
    isUnder100m,
    showPartner,
    focusMode,
    focusTick,
  ]);

  return (
    <View
      style={[styles.wrapper, { height }]}
      onTouchStart={() => onInteractionChange?.(true)}
      onTouchEnd={() => onInteractionChange?.(false)}
      onTouchCancel={() => onInteractionChange?.(false)}
    >
      <WebView<object>
        ref={webViewRef}
        source={{ html: initialHtml, baseUrl: 'https://ikimiz.app/' }}
        originWhitelist={['*']}
        userAgent="Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36 IkimizApp/1.0.5"
        mixedContentMode="always"
        androidLayerType="hardware"
        cacheEnabled
        onLoadEnd={() => {
          loadedRef.current = true;
          syncMapToWebView();
        }}
        style={styles.webview}
        nestedScrollEnabled
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: COLORS.bgDeep,
    borderWidth: 1,
    borderColor: COLORS.hairline,
  },
  webview: {
    flex: 1,
    backgroundColor: COLORS.bgDeep,
  },
});
