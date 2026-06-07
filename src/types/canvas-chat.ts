import type { UIMessage } from "ai";

// Canvas更新をAI SDKのdata partとして扱うための共通データ型。
export type CanvasData = {
  content: string;
};

// チャット本文とCanvas更新イベントを同じmessage streamで扱うための共通message型。
export type CanvasChatMessage = UIMessage<unknown, { canvas: CanvasData }>;

// /api/chatへ送るbody。Canvasはクライアントstateなので、送信時に現在値を同梱する。
export type CanvasChatRequestBody = {
  canvas?: Partial<CanvasData>;
  messages?: CanvasChatMessage[];
};
