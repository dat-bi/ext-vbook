load('config.js');

function execute(url) {
    let response = fetch(url);
    if (response.ok) {
        let doc = response.html();
        
        let contentEl = doc.select("div.entry-content").first();
        if (!contentEl) {
            contentEl = doc.select(".story-detail-content").first();
        }
        if (!contentEl) {
            contentEl = doc.select("article").first();
        }

        if (contentEl) {
            // Remove common junk blocks
            contentEl.select(".story-navigation, .reading-tools-bar, .social-share, .baoloi, .entry-meta, script, style, ins,em, .ads-responsive, [aria-hidden=true]").remove();

            // Selective removal of watermarks/ads (even nested ones)
            contentEl.select("div, span, i, a, strong, b").forEach(function(el) {
                let text = el.text().toLowerCase();
                let style = String(el.attr("style") || "").toLowerCase();

                // Remove hidden elements (position:absolute left:-9999px, clip-path:inset(100%), display:none)
                if (style.indexOf("display:none") >= 0 || style.indexOf("opacity:0") >= 0 || style.indexOf("absolute") >= 0 || style.indexOf("clip-path") >= 0) {
                    el.remove();
                    return;
                }

                // Remove small elements containing site name
                if ((text.indexOf("khotruyenchu") >= 0 || text.indexOf("sbs") >= 0) && text.length < 200) {
                    el.remove();
                }
                
            });

            let html = contentEl.html();
            return Response.success(cleanContent(html));
        }
    }
    return null;
}

function cleanContent(html) {
    if (!html) return "";
    
    let res = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<iframe[\s\S]*?<\/iframe>/gi, "")
        .replace(/<div[^>]*>/gi, "")
        .replace(/<\/div>/gi, "<br>")
        .replace(/<p[^>]*>/gi, "")
        .replace(/<\/p>/gi, "<br><br>")
        .replace(/\[\s*Nội\s*Dung\s*\]/gi, "")
        .replace(/&nbsp;/g, " ")
        .replace(/\<\!\-\-.*\-\>/g, " ")
        .replace(/<br\s*\/?>\s*<br\s*\/?>/gi, "<br><br>")
        .trim();
    
    // Final text-based cleanup
    res = res.replace(/Bạn đang đọc truyện tại khotruyenchu\.obs/gi, "");
    res = res.replace(/Truy cập khotruyenchu\.*? để đọc truyện không quảng cáo rác/gi, "");
    
    return res;
}
