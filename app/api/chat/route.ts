import { StreamingTextResponse } from "ai";
import { NextResponse } from "next/server";

const encoder = new TextEncoder();

function createStreamedResponse(content: string) {
  let index = 0;
  let timer: ReturnType<typeof setInterval> | null = null;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const words = content.split(/(\s+)/);

      timer = setInterval(() => {
        if (index >= words.length) {
          if (timer) clearInterval(timer);
          controller.close();
          return;
        }

        const chunk = words[index];
        index += 1;
        controller.enqueue(encoder.encode(chunk));
      }, 60);
    },
    cancel() {
      if (timer) {
        clearInterval(timer);
      }
    }
  });

  return stream;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const messages = Array.isArray(body?.messages) ? body.messages : [];
    const lastMessage = messages[messages.length - 1]?.content ?? "";

    const reply =
      lastMessage.trim().length === 0
        ? "Hello there! Ask me anything and I'll respond here."
        : `You said: ${lastMessage}\n\nThis is a demo streaming response. Connect your provider key to power real-world conversations.\n- Responses stream in real time.\n- Markdown like **bold**, _italic_, and code blocks are supported.\n\n\`\`\`tsx\nconsole.log('Streaming reply for:', ${JSON.stringify(lastMessage)});\n\`\`\``;

    const stream = createStreamedResponse(reply);

    return new StreamingTextResponse(stream);
  } catch (error) {
    console.error("/api/chat error", error);
    return NextResponse.json(
      { error: "Unable to generate a response right now." },
      { status: 500 }
    );
  }
}
