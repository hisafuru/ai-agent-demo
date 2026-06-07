import { toAISdkStream } from "@mastra/ai-sdk";
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  type InferUIMessageChunk,
  type UIMessageStreamWriter,
} from "ai";
import type { MessageListInput } from "@mastra/core/agent/message-list";
import { RequestContext } from "@mastra/core/request-context";
import type { ChunkType, MastraModelOutput } from "@mastra/core/stream";
import type { Handler } from "hono";
import type { ReadableStream as NodeReadableStream } from "node:stream/web";

import { mastra } from "../mastra";
import type {
  CanvasChatMessage,
  CanvasChatRequestBody,
  CanvasData,
} from "@/types/canvas-chat";

type CanvasStreamWriter = UIMessageStreamWriter<CanvasChatMessage>;
type CanvasUIMessageStream = ReadableStream<
  InferUIMessageChunk<CanvasChatMessage>
>;
type MastraChunkStream = NodeReadableStream<ChunkType>;

// writeCanvas toolの返却値から、Canvas更新として扱える形だけを取り出す。
const getCanvasData = (value: unknown): CanvasData | null => {
  if (
    typeof value === "object" &&
    value !== null &&
    "content" in value &&
    typeof value.content === "string"
  ) {
    return { content: value.content };
  }

  return null;
};

// tool-result chunkから、どのtoolが何を返したかを読み取る。
const getToolResultPayload = (
  chunk: ChunkType,
): { result?: unknown; toolName?: string } | null => {
  if (chunk.type !== "tool-result") {
    return null;
  }

  return {
    result: chunk.payload.result,
    toolName: chunk.payload.toolName,
  };
};

const toCanvasUIMessageStream = (
  stream: MastraChunkStream,
): CanvasUIMessageStream => {
  // toAISdkStreamはMastraModelOutputを想定するため、teeしたfullStreamを同じ形に包む。
  const mastraStream = { fullStream: stream } as unknown as MastraModelOutput;

  // @mastra/ai-sdkは内部AI SDK v6型を使うため、このアプリ側のCanvasChatMessage型へ寄せる。
  return toAISdkStream(mastraStream, {
    from: "agent",
    version: "v6",
  }) as unknown as CanvasUIMessageStream;
};

const streamCanvasUpdates = async (
  stream: MastraChunkStream,
  writer: CanvasStreamWriter,
) => {
  for await (const chunk of stream) {
    const toolResult = getToolResultPayload(chunk);

    if (!toolResult) {
      continue;
    }

    const canvas = getCanvasData(toolResult.result);

    // writeCanvasが返した内容は、クライアント側でCanvasを更新するdata partとして流す。
    if (toolResult.toolName === "writeCanvas" && canvas) {
      writer.write({
        data: canvas,
        id: "canvas",
        type: "data-canvas",
      });
    }
  }
};

// /api/chat: useChatからのmessagesとCanvas内容を受け取り、Mastra agentのstreamを返す。
export const handleChat: Handler = async (c) => {
  const body = await c.req.json<CanvasChatRequestBody>().catch(() => null);
  const messages = body?.messages;
  const canvasContent = body?.canvas?.content ?? "";

  if (!Array.isArray(messages)) {
    return c.json({ error: "Request body must include messages." }, 400);
  }

  const agent = mastra.getAgent("chatAgent");
  const stream = createUIMessageStream<CanvasChatMessage>({
    originalMessages: messages as CanvasChatMessage[],
    execute: async ({ writer }) => {
      const requestContext = new RequestContext<{ canvasContent: string }>();

      // readCanvas toolが現在のCanvasを読めるように、リクエスト単位の文脈へ入れる。
      requestContext.set("canvasContent", canvasContent);

      const result = await agent.stream(messages as MessageListInput, {
        abortSignal: c.req.raw.signal,
        maxSteps: 4,
        requestContext,
      });
      const [agentStream, canvasStream] = result.fullStream.tee();

      writer.merge(toCanvasUIMessageStream(agentStream));
      await streamCanvasUpdates(canvasStream, writer);
    },
  });

  return createUIMessageStreamResponse({ stream });
};
