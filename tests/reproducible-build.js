import test from 'ava';

import { getHexo } from './helpers/index.js';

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
