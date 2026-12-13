// Every page the theme renders carries the colour of its sidebar author links'
// dots, derived from the page itself: the first three bytes of the SHA-256 of
// the page's HTML as it stands before this element is written, each taken as a
// channel the way NexT's stylesheet takes its random-color(0, 255) draw, an
// integer in [0, 255] less 50% in Stylus, which scales it by 255/200 and
// clamps it at 255. One page's bytes give one colour, so the colour changes
// only in a build that rewrites the page anyway, and css/main.css carries none
// (custom/styles/mixin.styl).
//
// The colour is a <style class="pjax"> at the end of the page's head, setting
// --links-of-author-dot, which custom/styles/index.styl applies to the dots.
// NexT's pjax swaps every .pjax element when it navigates without a page
// load, so the dots take the colour of the page navigated to.
import crypto from 'crypto';

const channel = n => Math.min(255, Math.round(n * 1.275));

export default function register(hexo) {
    function authorDots(html) {
        const end = html.indexOf('</head>');
        if (end < 0) {
            return html;
        }
        const digest = crypto.createHash('sha256').update(html).digest();
        const colour = '#' + [...digest.subarray(0, 3)]
            .map(n => channel(n).toString(16).padStart(2, '0'))
            .join('');
        const style = `<style class="pjax">:root{--links-of-author-dot:${colour}}</style>`;
        return html.slice(0, end) + style + html.slice(end);
    }

    // A priority past the default of 10, so the digest covers the page as the
    // theme renders it and the other after_render:html filters leave it. A
    // filter on the generated routes (after_generate) runs later still and
    // can change the page's bytes without changing its colour.
    hexo.extend.filter.register('after_render:html', authorDots, 1000);
}
