// ==UserScript==
// @name         Windy.com Watermark Remover
// @namespace    https://github.com/ySpica
// @version      1.3
// @description  Remove the watermark and greyscale filter for better viewing experience
// @author       Spica Yeung
// @match        https://*.windy.com/*
// @match        https://windy.com/*
// @icon         none
// @grant        none
// @run-at       document-end
// @license      MIT
// ==/UserScript==

(function() {
    'use strict';

    const STYLE_ID = 'windy-watermark-remover-style';

    const css = `
        /* Remove text/image watermarks */
        html body .premium-calendar #map-container::after,
        html body .premium-calendar #map-container::before,
        html body.premium-calendar #map-container::after,
        html body.premium-calendar #map-container::before,
        html body [class*="premium"] #map-container::after,
        html body [class*="premium"] #map-container::before,
        html body #map-container[class*="premium"]::after,
        html body #map-container[class*="premium"]::before,
        html body #map-container::after,
        html body .leaflet-container::after,
        html body [class*="watermark"],
        html body [id*="watermark"] {
            background-image: none !important;
            background: none !important;
            content: none !important;
            display: none !important;
            opacity: 0 !important;
        }

        /* Remove greyscale filter on the map container */
        html body #map-container div#leaflet-map.maplibregl-map,
        html body div#leaflet-map.maplibregl-map,
        html body #map-container #leaflet-map,
        html body #leaflet-map,
        html body .maplibregl-map {
            filter: none !important;
            -webkit-filter: none !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
        }
    `;

    function injectStyle() {
        if (!document.getElementById(STYLE_ID)) {
            const style = document.createElement('style');
            style.id = STYLE_ID;
            style.textContent = css;
            (document.head || document.documentElement).appendChild(style);
        }
    }

    function clearInlineGrayscale(el) {
        if (el.style.filter && el.style.filter.includes('grayscale')) {
            el.style.setProperty('filter', 'none', 'important');
        }
    }

    function hookMapElement() {
        const mapEl = document.getElementById('leaflet-map');
        if (!mapEl || mapEl.dataset.grayscaleFixed) return false;

        mapEl.dataset.grayscaleFixed = 'true';
        clearInlineGrayscale(mapEl);

        new MutationObserver(() => clearInlineGrayscale(mapEl)).observe(mapEl, {
            attributes: true,
            attributeFilter: ['style']
        });

        return true;
    }

    injectStyle();

    if (!hookMapElement()) {
        const domObserver = new MutationObserver(() => {
            if (hookMapElement()) {
                domObserver.disconnect();
            }
        });
        domObserver.observe(document.documentElement, { childList: true, subtree: true });
    }

    window.addEventListener('load', () => {
        injectStyle();
        hookMapElement();
    });
})();
