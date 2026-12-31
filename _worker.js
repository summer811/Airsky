export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/search") {
      if (request.method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed." }), {
          status: 405,
          headers: { "Content-Type": "application/json; charset=utf-8", "Allow": "GET" }
        });
      }
      const query = (url.searchParams.get("q") || "").trim();
      const headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
      };
      if (!query) return new Response(JSON.stringify({ error: "请输入搜索关键词。" }), { status: 400, headers });
      if (query.length > 200) return new Response(JSON.stringify({ error: "搜索关键词不能超过 200 个字符。" }), { status: 400, headers });
      if (!env.SERPER_API_KEY) return new Response(JSON.stringify({ error: "搜索服务尚未配置。" }), { status: 503, headers });
      try {
        const upstream = await fetch("https://google.serper.dev/search", {
          method: "POST",
          headers: { "X-API-KEY": env.SERPER_API_KEY, "Content-Type": "application/json" },
          body: JSON.stringify({ q: query, num: 10 })
        });
        if (!upstream.ok) return new Response(JSON.stringify({ error: "搜索服务暂时不可用，请稍后重试。" }), { status: 502, headers });
        const data = await upstream.json();
        const organic = Array.isArray(data.organic) ? data.organic.slice(0, 10).map(item => ({
          title: String(item.title || ""), link: String(item.link || ""), snippet: String(item.snippet || "")
        })) : [];
        return new Response(JSON.stringify({ query, organic }), { status: 200, headers });
      } catch {
        return new Response(JSON.stringify({ error: "连接搜索服务失败，请稍后重试。" }), { status: 502, headers });
      }
    }
    if (url.pathname === "/api/hitokoto") {
      if (request.method !== "GET") {
        return new Response(JSON.stringify({ error: "Method not allowed." }), {
          status: 405,
          headers: { "Content-Type": "application/json; charset=utf-8", "Allow": "GET", "Cache-Control": "no-store" }
        });
      }
      try {
        const upstream = await fetch("https://v1.hitokoto.cn/", {
          headers: { "Accept": "application/json" },
          cf: { cacheTtl: 300, cacheEverything: true }
        });
        if (!upstream.ok) throw new Error("Hitokoto request failed");
        const data = await upstream.json();
        return new Response(JSON.stringify({
          hitokoto: String(data.hitokoto || ""),
          from: String(data.from || "")
        }), {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" }
        });
      } catch {
        return new Response(JSON.stringify({ error: "一言服务暂时不可用。" }), {
          status: 502,
          headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }
        });
      }
    }
    if (url.pathname === "/api/background") {
      if (request.method !== "GET") {
        return new Response("Method not allowed.", {
          status: 405,
          headers: { "Allow": "GET", "Cache-Control": "no-store" }
        });
      }
      try {
        // Follow LoliAPI's redirect server-side and return the image from this origin.
        const upstream = await fetch("https://www.loliapi.com/acg/pc", {
          headers: { "Accept": "image/avif,image/webp,image/apng,image/*,*/*;q=0.8" },
          redirect: "follow"
        });
        const contentType = upstream.headers.get("content-type") || "";
        if (!upstream.ok || !contentType.startsWith("image/")) {
          return new Response("Wallpaper service returned an invalid image.", {
            status: 502,
            headers: { "Cache-Control": "no-store" }
          });
        }
        return new Response(upstream.body, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "no-store",
            "X-Content-Type-Options": "nosniff"
          }
        });
      } catch {
        return new Response("Wallpaper service is unavailable.", {
          status: 502,
          headers: { "Cache-Control": "no-store" }
        });
      }
    }
    return env.ASSETS.fetch(request);
  }
};