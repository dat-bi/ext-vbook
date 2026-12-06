load('config.js');
load('utils.js');

// input: story URL (comments are rendered on the story page, 20 per page).
// page: "" for the first page, then the absolute href of the "Cũ hơn" link (?cpage=N).
function execute(input, page) {
    let url = page && page.indexOf("http") === 0 ? page : normalizeUrl(input);

    let response = fetch(url);
    if (!response.ok) return Response.error("HTTP " + response.status);
    let doc = response.html();

    let comments = [];
    doc.select("#comment-list > li.comment").forEach(function(el) {
        let item = parseComment(el);
        if (item) comments.push(item);
    });

    let next = "";
    let nextLinks = doc.select(".comments-pager a.next");
    if (nextLinks.size() > 0) {
        next = normalizeUrl(nextLinks.first().attr("href").split("#")[0]);
    }
    return Response.success(comments, next);
}

function parseComment(el) {
    let content = el.select("> .comment-body .comment-text").html();
    if (!content) return null;

    let meta = [];
    let time = el.select("> .comment-body .comment-meta time").text().trim();
    if (time) meta.push(time);
    // The badge repeats the page title: "Chương 1: X - Đọc truyện online 《Truyện》 -".
    let source = el.select("> .comment-body .source-badge a").text().split(" - Đọc truyện")[0].trim();
    if (source) meta.push("Viết tại: " + source);

    let replies = [];
    el.select("> ol.children > li.comment").forEach(function(child) {
        let reply = parseComment(child);
        if (reply) replies.push(reply);
    });

    return {
        name: el.select("> .comment-body .comment-author").text().trim(),
        content: content,
        description: meta.join(" · "),
        replies: replies
    };
}
