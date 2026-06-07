import { createTool } from "@mastra/core/tools";
import { z } from "zod";

type CanvasRequestContext = {
  canvasContent?: string;
};

const canvasOutputSchema = z.object({
  content: z.string(),
});

// クライアントから送られてきた現在のCanvas内容を読み取るtool。
export const readCanvasTool = createTool({
  id: "readCanvas",
  description: "Read the current content of the single Canvas document.",
  outputSchema: canvasOutputSchema,
  execute: async (_input, context) => {
    const requestContext =
      context.requestContext as
        | {
            get: <T>(key: keyof CanvasRequestContext) => T;
          }
        | undefined;

    return {
      content: requestContext?.get<string>("canvasContent") ?? "",
    };
  },
});

// Canvas全体を置き換えるtool。今回はDB保存せず、更新内容をクライアントへ返すだけにする。
export const writeCanvasTool = createTool({
  id: "writeCanvas",
  description:
    "Replace the single Canvas document. Use this when the user asks to draft, edit, rewrite, or update the Canvas.",
  inputSchema: z.object({
    content: z.string().describe("The full replacement content for the Canvas."),
  }),
  outputSchema: canvasOutputSchema,
  execute: async ({ content }) => {
    return { content };
  },
});
