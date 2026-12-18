import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from "node:http";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  calculateTotals,
  products,
  type CartLine,
  type Order,
} from "./domain.ts";

type Session = { lines: CartLine[]; coupon: string | null; orders: Order[] };
const sessions = new Map<string, Session>();
const port = Number(process.env.PORT ?? 4173);

class HttpError extends Error {
  constructor(publicStatus: number, message: string) {
    super(message);
    this.status = publicStatus;
  }
  readonly status: number;
}

async function body(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    bytes += buffer.length;
    if (bytes > 16384) throw new HttpError(413, "Request too large");
    chunks.push(buffer);
  }
  try {
    const value: unknown = JSON.parse(Buffer.concat(chunks).toString());
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new Error("Invalid body");
    }
    return value as Record<string, unknown>;
  } catch {
    throw new HttpError(400, "Invalid JSON object");
  }
}
function json(res: ServerResponse, status: number, value: unknown) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(value));
}
function sessionId(req: IncomingMessage): string | undefined {
  return req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("session="))
    ?.slice(8);
}
function requireSession(req: IncomingMessage): Session {
  const id = sessionId(req);
  const session = id && sessions.get(id);
  if (!session) throw new HttpError(401, "Sign in required");
  return session;
}
function cart(session: Session) {
  return {
    lines: session.lines,
    coupon: session.coupon,
    totals: calculateTotals(session.lines, session.coupon),
  };
}

const staticFiles: Record<string, { name: string; type: string }> = {
  "/": { name: "index.html", type: "text/html; charset=utf-8" },
  "/app.js": { name: "app.js", type: "text/javascript; charset=utf-8" },
  "/styles.css": { name: "styles.css", type: "text/css; charset=utf-8" },
};
async function handleRequest(req: IncomingMessage, res: ServerResponse) {
  const path = new URL(req.url ?? "/", "http://localhost").pathname;
  const method = req.method;
  try {
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (method === "GET" && path === "/health")
      return json(res, 200, { status: "ok" });
    const file = staticFiles[path];
    if (method === "GET" && file) {
      const contents = await readFile(
        new URL("./public/" + file.name, import.meta.url),
      );
      res.writeHead(200, { "Content-Type": file.type });
      return res.end(contents);
    }
    if (method === "POST" && path === "/api/login") {
      const data = await body(req);
      if (
        data.email !== "shopper@example.test" ||
        data.password !== "DemoPass!24"
      ) {
        throw new HttpError(401, "Invalid email or password");
      }
      const previous = sessionId(req);
      if (previous) sessions.delete(previous);
      const id = randomUUID();
      sessions.set(id, { lines: [], coupon: null, orders: [] });
      res.setHeader(
        "Set-Cookie",
        "session=" + id + "; HttpOnly; SameSite=Lax; Path=/",
      );
      return json(res, 200, { email: "shopper@example.test" });
    }
    if (method === "POST" && path === "/api/logout") {
      const id = sessionId(req);
      if (id) sessions.delete(id);
      res.setHeader(
        "Set-Cookie",
        "session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0",
      );
      return json(res, 200, { status: "signed-out" });
    }
    if (method === "GET" && path === "/api/products")
      return json(res, 200, { products });
    if (!path.startsWith("/api/")) throw new HttpError(404, "Not found");
    const session = requireSession(req);
    if (method === "GET" && path === "/api/cart")
      return json(res, 200, cart(session));
    if (method === "PUT" && path === "/api/cart/items") {
      const data = await body(req);
      const product = products.find((item) => item.id === data.productId);
      if (!product) throw new HttpError(404, "Product not found");
      const quantity = data.quantity;
      if (
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        quantity > product.stock
      ) {
        throw new HttpError(
          422,
          "Quantity exceeds available stock or is invalid",
        );
      }
      session.lines = session.lines.filter(
        (line) => line.productId !== product.id,
      );
      if (quantity > 0) session.lines.push({ productId: product.id, quantity });
      return json(res, 200, cart(session));
    }
    if (method === "POST" && path === "/api/cart/coupon") {
      const data = await body(req);
      if (data.code !== "NORTH10")
        throw new HttpError(422, "Promo code is invalid");
      session.coupon = "NORTH10";
      return json(res, 200, cart(session));
    }
    if (method === "POST" && path === "/api/checkout") {
      const data = await body(req);
      if (!session.lines.length) throw new HttpError(409, "Your cart is empty");
      const name = typeof data.name === "string" ? data.name.trim() : "";
      const address =
        typeof data.address === "string" ? data.address.trim() : "";
      const postal = typeof data.postal === "string" ? data.postal.trim() : "";
      if (!name || !address || !postal)
        throw new HttpError(422, "Complete all shipping details");
      // Authoritative totals are computed on the server, never taken from the client.
      const order: Order = {
        id: randomUUID(),
        lines: [...session.lines],
        totals: calculateTotals(session.lines, session.coupon),
        shippingName: name,
        status: "confirmed",
      };
      session.orders.push(order);
      session.lines = [];
      session.coupon = null;
      return json(res, 201, order);
    }
    if (method === "GET" && path.startsWith("/api/orders/")) {
      const order = session.orders.find(
        (item) => item.id === path.slice("/api/orders/".length),
      );
      if (!order) throw new HttpError(404, "Order not found");
      return json(res, 200, order);
    }
    throw new HttpError(404, "Not found");
  } catch (error) {
    if (error instanceof HttpError)
      return json(res, error.status, { error: error.message });
    console.error(error);
    return json(res, 500, { error: "Internal server error" });
  }
}
const server = createServer((req, res) => {
  void handleRequest(req, res);
});
server.listen(port, "127.0.0.1", () =>
  console.log("Northstar QA sandbox listening on " + port),
);
