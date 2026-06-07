import type { Handler } from "hono";

// Honoが動いていることを確認するための最小エンドポイント。
export const handleRoot: Handler = (c) => {
  return c.text("Hello Hono!");
};
