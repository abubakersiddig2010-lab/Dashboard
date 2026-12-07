import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

const pages = new Map([
  ["/", ["index.html", "text/html; charset=utf-8"]],
  ["/index.html", ["index.html", "text/html; charset=utf-8"]],
]);
const host = "127.0.0.1";
const port = Number(process.env.DASHBOARD_PORT ?? 8000);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("DASHBOARD_PORT must be an integer from 1 to 65535.");
}

const server = createServer(async (request, response) => {
  if (!["GET", "HEAD"].includes(request.method)) {
    response.writeHead(405, { Allow: "GET, HEAD" }).end();
    return;
  }

  const page = pages.get(request.url.split("?")[0]);
  if (!page) {
    response.writeHead(404).end();
    return;
  }

  const [filename, contentType] = page;
  try {
    const body = await readFile(new URL(filename, import.meta.url));
    response.writeHead(200, {
      "Content-Type": contentType,
      "Content-Length": body.length,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : body);
  } catch (error) {
    console.error(error.message);
    response.writeHead(500).end();
  }
});

server.listen(port, host, () => {
  console.log(`Dashboard is running at http://${host}:${port}/`);
});
