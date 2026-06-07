import { Hono } from "hono";

import { handleChat } from "./routes/chat";
import { handleRoot } from "./routes/root";

// ここではエンドポイント定義だけを持ち、各処理の中身はroutes配下に分離する。
const app = new Hono().basePath("/api");

app.get("/", handleRoot);
app.post("/chat", handleChat);

export default app;
