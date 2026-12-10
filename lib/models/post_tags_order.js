// A post's tags, in the order its front matter lists them. hexo's Post.tags
// (models/post.js, at hexo 8.1.2) returns them in the order the Tag model
// stored them, which is the order the tags were first created by whichever
// post the concurrent load of source/_posts saved first, and that order
// differs between builds. This wraps the Tag query that getter returns and
// orders it by the post's front matter, read from the post's raw source with
// the parser hexo uses; a tag its front matter does not list comes last, by
// name.
//
// Remove it once hexo returns a post's tags in a stable order.
import frontMatter from 'hexo-front-matter';

// The tag names a post's front matter lists, in order, as hexo reads them
// (`tag` stands in for `tags`, and one name need not be a list).
function listedTags(raw) {
    const data = frontMatter.parse(raw);
    const tags = data.tags ?? data.tag ?? [];
    return (Array.isArray(tags) ? tags : [tags]).map(String);
}

export default function register(hexo) {
    const tagsPath = hexo.model('Post').schema.path('tags');
    const tagsOf = tagsPath.getter;
    if (typeof tagsOf !== 'function') {
        throw new Error("post_tags_order: hexo's Post model has no 'tags' getter to order");
    }

    // The order is read once per version of a post's source.
    const listed = new Map();
    function listedOrder(post) {
        let entry = listed.get(post._id);
        if (entry?.raw !== post.raw) {
            entry = { raw: post.raw, names: listedTags(post.raw) };
            listed.set(post._id, entry);
        }
        return entry.names;
    }

    tagsPath.get(function () {
        const tags = tagsOf.call(this);
        const names = listedOrder(this);
        const rank = tag => {
            const at = names.indexOf(tag.name);
            return at < 0 ? names.length : at;
        };
        const ordered = tags.data.slice().sort((a, b) =>
            rank(a) - rank(b) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
        return Reflect.construct(tags.constructor, [ordered]);
    });
}
