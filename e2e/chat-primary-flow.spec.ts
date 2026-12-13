import {
  expect,
  test,
} from "@playwright/test";

type ChatRequestBody = {
  messages: Array<{
    role: string;
    content: string;
  }>;
};

test(
  "percorre o fluxo principal do chat com resposta simulada",
  async ({ page }) => {
    let interceptedRequestBody:
      | ChatRequestBody
      | undefined;

    await page.route(
      "**/api/chat",
      async (route) => {
        const request = route.request();

        interceptedRequestBody =
          request.postDataJSON() as ChatRequestBody;

        await route.fulfill({
          status: 200,
          contentType:
            "text/plain; charset=utf-8",
          body:
            "Resposta E2E simulada com sucesso.",
        });
      }
    );

    await page.goto(
      "/tools/lead-score-runner"
    );

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /streaming chat fe-06/i,
      })
    ).toBeVisible();

    const messageInput = page.getByRole(
      "textbox",
      {
        name: /digite sua mensagem/i,
      }
    );

    await messageInput.fill(
      "Explique o fluxo principal"
    );

    const sendButton = page.getByRole(
      "button",
      {
        name: /^enviar$/i,
      }
    );

    await expect(sendButton).toBeEnabled();

    await sendButton.click();

    await expect(
      page.getByText(
        "Explique o fluxo principal"
      )
    ).toBeVisible();

    await expect(
      page.getByText(
        "Resposta E2E simulada com sucesso."
      )
    ).toBeVisible();

    await expect(messageInput).toBeEnabled();

    await expect(
      page.getByRole("button", {
        name: /^enviar$/i,
      })
    ).toBeDisabled();

    expect(interceptedRequestBody).toEqual({
      messages: [
        {
          role: "user",
          content:
            "Explique o fluxo principal",
        },
      ],
    });
  }
);