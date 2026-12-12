import {
  vi,
} from "vitest";

type StreamOptions = {
  chunks: string[];
  status?: number;
  delayBetweenChunks?: number;
};

function encodeChunks(
  chunks: string[]
): Uint8Array[] {
  const encoder = new TextEncoder();

  return chunks.map((chunk) => {
    return encoder.encode(chunk);
  });
}

export function createStreamingResponse({
  chunks,
  status = 200,
  delayBetweenChunks = 0,
}: StreamOptions): Response {
  const encodedChunks = encodeChunks(chunks);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      for (const chunk of encodedChunks) {
        if (delayBetweenChunks > 0) {
          await new Promise<void>((resolve) => {
            window.setTimeout(
              resolve,
              delayBetweenChunks
            );
          });
        }

        controller.enqueue(chunk);
      }

      controller.close();
    },
  });

  return new Response(stream, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

export function createJsonErrorResponse(
  message: string,
  status = 500
): Response {
  return new Response(
    JSON.stringify({
      error: message,
    }),
    {
      status,
      headers: {
        "Content-Type": "application/json",
      },
    }
  );
}

export function mockFetchResponse(
  response: Response
) {
  return vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValue(response);
}

export function mockPendingFetch() {
  return vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      (_input, init) => {
        return new Promise<Response>(
          (_resolve, reject) => {
            const signal = init?.signal;

            signal?.addEventListener(
              "abort",
              () => {
                reject(
                  new DOMException(
                    "The operation was aborted.",
                    "AbortError"
                  )
                );
              },
              {
                once: true,
              }
            );
          }
        );
      }
    );
}