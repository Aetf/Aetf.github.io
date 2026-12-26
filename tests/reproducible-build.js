import test from 'ava';

import { getHexo } from './helpers/index.js';

// The time of the commit under build, in 2001 in the site's timezone and in 2002 in UTC.
process.env.SOURCE_DATE_EPOCH = String(Date.parse('2002-01-01T02:00:00Z') / 1000);

// The feed of a site of one post, as the feed's generator writes it when it runs before any other.
async function feedOf(content) {
    const hexo = await getHexo();
    const Post = hexo.model('Post');
    await Post.insert({ source: '_posts/one.md', slug: 'one', title: 'One', date: new Date(0), content });
    const { data } = await hexo.extend.generator.get('atom').call(hexo, { posts: Post.find({}) });
    return data;
}

test("a feed entry's summary is the post's excerpt, whichever generator runs first", async t => {
    const paragraph = `<p>${'word '.repeat(60)}</p>`;

    const feed = await feedOf(paragraph);

    t.true(feed.match(/<summary.*?<\/summary>/s)[0].includes(paragraph));
});

test('the copyright year is that of the commit under build', async t => {
    const hexo = await getHexo();
    await hexo.theme.process();
    const theme = { ...hexo.theme.config, injects: { footer: [] } };

    const footer = await hexo.theme.getView('_partials/footer.njk')
        .render({ config: hexo.config, theme, page: { lang: 'en' }, __: key => key });

    t.regex(footer, /itemprop="copyrightYear">2001</);
    t.regex(await feedOf('<p>text</p>'), /<rights>All rights reserved 2001, /);
});
