load('config.js');
load('utils.js');

function execute(key, page) {
    if (!page) page = '1';

    let response = fetch(BASE_URL + "/", {
        method: "GET",
        queries: {
            s: key
        }
    });

    if (response.ok) {
        let doc = response.html();

        // A single match shows the story page itself (redirected or inline at ?s=...).
        // first() on an empty selection is not null on current apps: test size().
        let titleEls = doc.select("h1.truyen-title");
        if (titleEls.size() > 0 || String(response.url).indexOf("/truyen/") >= 0) {
            let entryTitle = titleEls.size() > 0 ? titleEls.first() : doc.select("h1").first();
            let name = entryTitle ? entryTitle.text().replace("Bộ truyện", "").trim() : "";
            let canonical = doc.select("link[rel=canonical]").attr("href");
            let link = canonical && canonical.indexOf("/truyen/") >= 0 ? canonical : String(response.url);
            let coverEl = doc.select(".truyen-cover img, .hs-thumb img").first();
            let cover = coverEl ? (coverEl.attr("data-src") || coverEl.attr("src")) : "";
            return Response.success([{
                name: name,
                link: link,
                cover: cover,
                host: BASE_URL
            }], "");
        }

        // "Bộ truyện" section (a.story-list-item).
        let novelList = parseNovelList(doc);

        // Only the "Chương truyện" section matched: list the stories of those chapters.
        if (novelList.length === 0) {
            let seen = {};
            doc.select(".ktc-search-chapters .story a").forEach(function(el) {
                let link = normalizeUrl(el.attr("href"));
                let name = el.text().trim();
                if (!name || seen[link]) return;
                seen[link] = true;
                novelList.push({
                    name: name,
                    link: link,
                    host: BASE_URL
                });
            });
        }

        return Response.success(novelList, "");
    }
    return null;
}
