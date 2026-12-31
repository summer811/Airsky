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
    return env.ASSETS.fetch(request);
  }
};