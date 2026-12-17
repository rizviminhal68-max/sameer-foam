const preferred = Number(process.env.PORT) || 3000;

function start(port, triesLeft) {
  try {
    return Bun.serve({
      port,
      async fetch(req) {
        const url = new URL(req.url);
        let pathname = decodeURIComponent(url.pathname);
        if (pathname === "/") pathname = "/index.html";
        const filePath = "." + pathname;
        const file = Bun.file(filePath);
        if (await file.exists()) return new Response(file);
        return new Response("Not found", { status: 404 });
      },
    });
  } catch (err) {
    if (err && err.code === "EADDRINUSE" && triesLeft > 0) {
      console.log(`Port ${port} in use, trying ${port + 1}...`);
      return start(port + 1, triesLeft - 1);
    }
    throw err;
  }
}

const server = start(preferred, 10);
console.log(`Dev server running at http://localhost:${server.port}`);
