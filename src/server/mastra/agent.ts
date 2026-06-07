import { openai } from "@ai-sdk/openai";
import { Agent } from "@mastra/core/agent";

import { readCanvasTool, writeCanvasTool } from "./canvas-tools";

// Canvas上の単一ドキュメントを、ユーザーと一緒に作り上げるためのagent。
export const chatAgent = new Agent({
  id: "chat-agent",
  name: "Chat Agent",
  instructions:
    "あなたは、ユーザーと一緒にCanvas上でドキュメントを作り上げるアシスタントです。会話では簡潔に日本語で返答してください。Canvasには現在編集中の単一ドキュメントがあります。ユーザーが下書き、追記、編集、書き換え、構成変更、要約の反映などを依頼した場合は、必要に応じてreadCanvasで現在の内容を確認し、writeCanvasでCanvas全体を更新してください。Canvasを更新した後は、変更内容を短く説明してください。Canvasを更新しない場合は、会話で相談や提案だけを行ってください。",
  model: openai(process.env.MASTRA_MODEL ?? "gpt-5.5"),
  tools: {
    readCanvas: readCanvasTool,
    writeCanvas: writeCanvasTool,
  },
});
