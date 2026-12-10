import util from 'util';
import crypto from 'crypto';

import xkcdApi from 'xkcd-api';

const xkcd_get = util.promisify(xkcdApi.get);

export default function register(hexo) {
    async function randomXkcd() {
        // Hexo >= 7 invokes tags with the nunjucks render context as `this`, which has no
        // `site`. Go through hexo's locals instead, which works on every version.
        const comics = hexo.locals.get('data').xkcd || [];
        const infos = await Promise.all(comics.map(c => xkcd_get(c)));
        // build a JSON list with less info to include in the page
        const list = infos.map(el => ({
            num: el.num,
            alt: el.alt,
            title: el.title,
            img: el.img
        }));

        // The id is a digest of the comics the tag carries, so a build of the
        // same list writes the same page.
        const tag_id = 'xkcd-' + crypto.createHash('sha256').update(JSON.stringify(list)).digest('hex').slice(0, 8);
        return `<a id="${tag_id}" ref="external" target="_blank"><img data-proofer-ignore/></a>
    <script type="text/javascript" data-pjax>
        (() => {
            window.xkcd_infos = window.xkcd_infos || ${JSON.stringify(list)};
            const thecomic = xkcd_infos[Math.floor(Math.random() * xkcd_infos.length)];
            const atag = document.getElementById("${tag_id}");
            if (atag) {
                atag.setAttribute('href', 'https://xkcd.com/' + thecomic.num);
                atag.firstChild.setAttribute('src', thecomic.img);
                atag.firstChild.setAttribute('alt', thecomic.title);
                atag.firstChild.setAttribute('title', thecomic.alt);
            }
        })();
    </script>`;
    }

    hexo.extend.tag.register('random_xkcd', randomXkcd, { ends: false, async: true });
}
