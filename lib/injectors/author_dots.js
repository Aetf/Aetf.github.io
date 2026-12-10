// The colour of the sidebar author links' dots, drawn in the browser once per
// page view and handed to the stylesheet as the custom property
// --links-of-author-dot, which custom/styles/index.styl applies to the dots.
// Drawing it here rather than when the stylesheet compiles keeps
// css/main.css the same on every build (custom/styles/mixin.styl).
//
// Each channel is drawn as NexT's stylesheet draws it: an integer in [0, 255],
// less 50% in Stylus, which scales it by 255/200 and clamps it at 255. The
// script carries data-pjax, so a navigation the theme makes without a page
// load draws again.
const script = `<script data-pjax>(() => {
  const channel = () => Math.min(255, Math.round(Math.floor(Math.random() * 256) * 1.275));
  document.documentElement.style.setProperty('--links-of-author-dot',
    'rgb(' + channel() + ', ' + channel() + ', ' + channel() + ')');
})();</script>`;

export default function register(hexo) {
    hexo.extend.injector.register('head_end', script);
}
