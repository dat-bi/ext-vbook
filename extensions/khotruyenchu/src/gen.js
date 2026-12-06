load('config.js');
load('utils.js');

function execute(url, page) {
    if (!page) page = '1';
    
    let fetchUrl = url;
    if (page.indexOf("http") === 0) {
        // Token is the site's own "next" link (e.g. genre pages use /slug/?paged=2).
        fetchUrl = page;
    } else if (page !== '1') {
        if (fetchUrl.endsWith('/')) fetchUrl = fetchUrl.slice(0, -1);
        fetchUrl += "/page/" + page + "/";
    }

    let response = fetch(fetchUrl);
    if (response.ok) {
        let doc = response.html();
        let novelList = parseNovelList(doc);
        
        let next = "";
        let nextLinks = doc.select("a.next.page-numbers");
        if (nextLinks.size() > 0) {
            let nextHref = nextLinks.first().attr("href");
            next = nextHref ? normalizeUrl(nextHref) : String(parseInt(page) + 1);
        }

        return Response.success(novelList, next);
    }
    return null;
}
