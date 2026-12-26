// hexo-excerpt sets each post's excerpt inside its generator (lib/hexo-excerpt.js,
// at 1.1.6), and hexo-generator-feed reads it inside its own for the entry's
// summary (lib/generator.js, at 4.0.0). hexo runs generators in the order they
// were registered, which is the order in which it finished reading the
// plugins, and that order differs between builds. In a build that runs the
// feed's first, the summary of a post whose excerpt hexo-excerpt sets is the
// first 140 characters of its HTML, cut wherever they end. This wraps the
// feed's generator so that it runs the excerpt's first. That one leaves a post
// that has an excerpt as it is, so its own turn changes nothing.
//
// Remove it once hexo-excerpt sets the excerpts before any generator runs.
export default function register(hexo) {
    // The feed plugin names its generator after the feed's type.
    const name = hexo.config.feed.type;
    const excerpt = hexo.extend.generator.get('excerpt');
    const generate = hexo.extend.generator.get(name);
    if (!excerpt || !generate) {
        throw new Error(`feed_order: hexo has no 'excerpt' or no '${name}' generator to order`);
    }
    hexo.extend.generator.register(name, async function (locals) {
        await excerpt.call(this, locals);
        return generate.call(this, locals);
    });
}
