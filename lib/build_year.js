// The copyright year is the year of the commit being built, so a commit builds
// to the same bytes in any year. NexT's footer prints `date(null, 'YYYY')`
// (layout/_partials/footer.njk, at 8.29.0), where hexo's `date` helper takes
// the clock for a null date, and hexo-generator-feed prints the clock's year in
// the feed's rights (lib/generator.js, at 4.0.0). This gives the helper the
// commit's time for a null date, and writes the commit's year over the feed's.
//
// The commit's time is SOURCE_DATE_EPOCH, whole seconds since the epoch, which
// `npm run build` sets. Where it is unset, as under `npm run serve`, the clock
// stands.
//
// Remove the feed's half once hexo-generator-feed reads SOURCE_DATE_EPOCH, and
// the helper's once hexo's `date` or NexT's footer does.
const RIGHTS = /(<(?:rights|copyright)>All rights reserved )\d{4}/;

export default function register(hexo) {
    const epoch = process.env.SOURCE_DATE_EPOCH;
    if (epoch === undefined) {
        return;
    }
    if (!/^\d+$/.test(epoch)) {
        throw new Error(`build_year: SOURCE_DATE_EPOCH is not a whole number of seconds: '${epoch}'`);
    }
    const built = new Date(Number(epoch) * 1000);

    const date = hexo.extend.helper.get('date');
    hexo.extend.helper.register('date', function (value, format) {
        return date.call(this, value ?? built, format);
    });

    // The feed plugin names its generator after the feed's type.
    const name = hexo.config.feed.type;
    const generate = hexo.extend.generator.get(name);
    if (!generate) {
        throw new Error(`build_year: hexo-generator-feed registered no '${name}' generator`);
    }
    const year = new Intl.DateTimeFormat('en', { timeZone: hexo.config.timezone || undefined, year: 'numeric' }).format(built);
    hexo.extend.generator.register(name, async function (locals) {
        const feed = await generate.call(this, locals);
        if (!RIGHTS.test(feed.data)) {
            throw new Error('build_year: the feed carries no copyright year to set');
        }
        return { ...feed, data: feed.data.replace(RIGHTS, `$1${year}`) };
    });
}
