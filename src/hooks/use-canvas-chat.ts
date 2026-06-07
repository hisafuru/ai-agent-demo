"use client";

import { useChat } from "@ai-sdk/react";
import type { FileUIPart } from "ai";
import { useCallback, useState } from "react";

import type { CanvasChatMessage } from "@/types/canvas-chat";

type PromptMessage = {
  files: FileUIPart[];
  text: string;
};

// チャットUIと右側Canvasをつなぐための状態管理をまとめたhook。
export const useCanvasChat = () => {
  const [canvasContent, setCanvasContent] = useState("");
  const { clearError, error, messages, sendMessage, status, stop } =
    useChat<CanvasChatMessage>({
      onData: (part) => {
        // サーバーがwriteCanvasの結果をdata-canvasとして流したら、右側Canvasを更新する。
        if (part.type === "data-canvas") {
          setCanvasContent(part.data.content);
        }
      },
    });

  const lastMessage = messages.at(-1);
  const lastAssistantMessageHasText =
    lastMessage?.role === "assistant" &&
    lastMessage.parts.some(
      (part) => part.type === "text" && part.text.length > 0
    );
  const lastAssistantMessageIsEmpty =
    lastMessage?.role === "assistant" && !lastAssistantMessageHasText;

  // 送信直後、またはassistantメッセージが作られても本文がまだ空の間だけローディングを出す。
  const showResponseLoading =
    status === "submitted" ||
    (status === "streaming" &&
      (lastMessage?.role === "user" || lastAssistantMessageIsEmpty));

  const handlePromptSubmit = useCallback(
    async ({ files, text }: PromptMessage) => {
      const trimmed = text.trim();

      if (!trimmed && files.length === 0) {
        return;
      }

      clearError();
      // Canvasはクライアントstateなので、送信時点の内容を毎回APIへ同梱する。
      await sendMessage(
        { files, text: trimmed },
        { body: { canvas: { content: canvasContent } } }
      );
    },
    [canvasContent, clearError, sendMessage]
  );

  return {
    canvasContent,
    clearError,
    error,
    handlePromptSubmit,
    messages,
    setCanvasContent,
    showResponseLoading,
    status,
    stop,
  };
};
