"use client";

import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
} from "@/components/ai-elements/message";
import { MessagePart } from "@/components/canvas-chat/message-part";
import {
  PromptInput,
  PromptInputBody,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { useCanvasChat } from "@/hooks/use-canvas-chat";

export default function Home() {
  // チャット状態、Canvas内容、送信処理はhook側にまとめ、ここでは画面構成に集中する。
  const {
    canvasContent,
    clearError,
    error,
    handlePromptSubmit,
    messages,
    setCanvasContent,
    showResponseLoading,
    status,
    stop,
  } = useCanvasChat();

  return (
    <main className="grid h-dvh w-full grid-cols-2 overflow-hidden bg-background">
      {/* 左側は会話履歴と入力欄。AI ElementsのConversation/Message/PromptInputを組み合わせる。 */}
      <section className="flex min-w-0 flex-col border-border border-r p-4">
        <Conversation className="min-h-0 flex-1">
          <ConversationContent className="gap-4 px-0 py-0">
            {messages.length === 0 ? (
              <p className="text-muted-foreground py-10 text-center text-sm">
                メッセージを入力してください
              </p>
            ) : (
              messages.map((message) => (
                <Message from={message.role} key={message.id}>
                  <MessageContent>
                    {message.parts.map((part, index) =>
                      <MessagePart
                        key={index}
                        part={part}
                        role={message.role}
                      />
                    )}
                  </MessageContent>
                </Message>
              ))
            )}
            {/* APIから最初の本文が届くまで、assistant側の仮メッセージとして待機状態を出す。 */}
            {showResponseLoading ? (
              <Message from="assistant" key="response-loading">
                <MessageContent>
                  <div
                    aria-live="polite"
                    className="flex items-center gap-2 text-muted-foreground"
                  >
                    <Spinner className="size-3.5" />
                    <span>応答を生成中...</span>
                  </div>
                </MessageContent>
              </Message>
            ) : null}
          </ConversationContent>
          <ConversationScrollButton />
        </Conversation>

        {/* streamやAPI呼び出しで発生したエラーを入力欄の直上に表示する。 */}
        {error ? (
          <p
            className="mb-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-red-700 text-sm"
            role="alert"
          >
            {error.message}
          </p>
        ) : null}

        <PromptInput
          onSubmit={async ({ files, text }) =>
            handlePromptSubmit({ files, text })
          }
        >
          <PromptInputBody>
            <PromptInputTextarea placeholder="メッセージを入力" />
          </PromptInputBody>
          <PromptInputFooter>
            <div />
            <PromptInputSubmit
              onClick={(event) => {
                // エラー状態では送信ボタンを「エラー解除」として扱い、誤送信を避ける。
                if (status === "error") {
                  event.preventDefault();
                  clearError();
                }
              }}
              onStop={stop}
              status={status}
            />
          </PromptInputFooter>
        </PromptInput>
      </section>
      {/* 右側は単一Canvas。今回はDB保存せず、クライアントstateとして保持する。 */}
      <section className="flex min-w-0 flex-col bg-muted/20">
        <div className="border-border border-b px-4 py-3">
          <h1 className="font-medium text-sm">Canvas</h1>
        </div>
        <Textarea
          className="min-h-0 flex-1 resize-none rounded-none border-0 bg-transparent p-4 font-mono text-sm shadow-none focus-visible:ring-0"
          onChange={(event) => setCanvasContent(event.target.value)}
          placeholder="Canvas"
          value={canvasContent}
        />
      </section>
    </main>
  );
}
