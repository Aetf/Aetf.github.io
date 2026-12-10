// hexo-generator-searchdb writes the search index's entries in the order it
// iterates the site's posts and pages (lib/database.js, at 1.5.0), which is
// the order hexo loaded their files in, and that order differs between
// builds. This wraps the generator it registers so that it reads both sorted
// by date, oldest first, and by source file where two share a date, so one
// source writes one index.
//
// Remove it once hexo-generator-searchdb writes its entries in a stable order.
import pathFn from 'path';

export default function register(hexo) {
    // The plugin names its generator after the index's extension.
    const name = pathFn.extname(hexo.config.search.path).slice(1);
    const generate = hexo.extend.generator.get(name);
    if (!generate) {
        throw new Error(`search_order: hexo-generator-searchdb registered no '${name}' generator to order`);
    }
    hexo.extend.generator.register(name, function (locals) {
        return generate.call(this, {
            ...locals,
            posts: locals.posts.sort('date source'),
            pages: locals.pages.sort('date source'),
        });
    });
}
