import { MessageResponse } from "@/components/ai-elements/message";
import type { CanvasChatMessage } from "@/types/canvas-chat";

type MessagePartProps = {
  part: CanvasChatMessage["parts"][number];
  role: CanvasChatMessage["role"];
};

// AI SDKのmessage partを、チャット欄で表示できるReact要素に変換する。
export const MessagePart = ({ part, role }: MessagePartProps) => {
  if (part.type === "text") {
    return role === "assistant" ? (
      <MessageResponse>{part.text}</MessageResponse>
    ) : (
      <p className="whitespace-pre-wrap">{part.text}</p>
    );
  }

  if (part.type === "file") {
    return (
      <p className="text-muted-foreground text-xs">
        {part.filename ?? "添付ファイル"}
      </p>
    );
  }

  return null;
};
