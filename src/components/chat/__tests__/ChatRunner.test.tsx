import {
  render,
  screen,
  waitFor,
} from "@testing-library/react";

import userEvent from "@testing-library/user-event";

import {
  describe,
  expect,
  test,
  vi,
} from "vitest";

import ChatRunner from "../ChatRunner";

import {
  createJsonErrorResponse,
  createStreamingResponse,
  mockFetchResponse,
  mockPendingFetch,
} from "../../../test/mocks/chatFetchMock";

function getMessageInput() {
  return screen.getByRole("textbox", {
    name: /digite sua mensagem/i,
  });
}

function getSendButton() {
  return screen.getByRole("button", {
    name: /enviar/i,
  });
}

describe("ChatRunner", () => {
  test("renderiza a interface inicial por nome acessível", () => {
    render(<ChatRunner />);

    expect(
      screen.getByRole("heading", {
        name: /streaming chat fe-06/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/histórico da conversa/i)
    ).toBeInTheDocument();

    expect(
      screen.getByText(/sou seu assistente de ia/i)
    ).toBeInTheDocument();

    expect(getMessageInput()).toBeEnabled();

    expect(getSendButton()).toBeDisabled();
  });

  test("não envia mensagem composta apenas por espaços", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch");

    render(<ChatRunner />);

    const input = getMessageInput();

    await user.type(input, "   ");

    expect(getSendButton()).toBeDisabled();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("mostra estado pendente e bloqueia novo envio", async () => {
    const user = userEvent.setup();

    mockPendingFetch();

    render(<ChatRunner />);

    const input = getMessageInput();

    await user.type(input, "Explique streaming");
    await user.click(getSendButton());

    expect(
      screen.getByText("Pensando...")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", {
        name: /parar/i,
      })
    ).toBeEnabled();

    expect(input).toBeDisabled();

    expect(
      screen.queryByRole("button", {
        name: /^enviar$/i,
      })
    ).not.toBeInTheDocument();
  });

  test("renderiza os fragmentos recebidos por streaming", async () => {
    const user = userEvent.setup();

    mockFetchResponse(
      createStreamingResponse({
        chunks: [
          "Resposta ",
          "transmitida ",
          "em partes.",
        ],
        delayBetweenChunks: 10,
      })
    );

    render(<ChatRunner />);

    await user.type(
      getMessageInput(),
      "Como funciona?"
    );

    await user.click(getSendButton());

    expect(
      await screen.findByText(
        "Resposta transmitida em partes."
      )
    ).toBeInTheDocument();

    await waitFor(() => {
      expect(getMessageInput()).toBeEnabled();
      expect(getSendButton()).toBeDisabled();
    });
  });

  test("interrompe a geração e reativa a entrada", async () => {
    const user = userEvent.setup();

    mockPendingFetch();

    render(<ChatRunner />);

    await user.type(
      getMessageInput(),
      "Interrompa esta resposta"
    );

    await user.click(getSendButton());

    const stopButton = screen.getByRole(
      "button",
      {
        name: /parar/i,
      }
    );

    await user.click(stopButton);

    await waitFor(() => {
      expect(getMessageInput()).toBeEnabled();

      expect(
        screen.getByRole("button", {
          name: /^enviar$/i,
        })
      ).toBeDisabled();
    });

    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();
  });

  test("mostra erro da rota e permite nova tentativa", async () => {
    const user = userEvent.setup();

    mockFetchResponse(
      createJsonErrorResponse(
        "Serviço temporariamente indisponível.",
        503
      )
    );

    render(<ChatRunner />);

    await user.type(
      getMessageInput(),
      "Teste de erro"
    );

    await user.click(getSendButton());

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent(
      "Serviço temporariamente indisponível."
    );

    expect(getMessageInput()).toBeEnabled();

    await user.type(
      getMessageInput(),
      "Tentar novamente"
    );

    expect(getSendButton()).toBeEnabled();
  });

  test("recupera após erro e conclui a tentativa seguinte", async () => {
    const user = userEvent.setup();

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        createJsonErrorResponse(
          "Falha temporária.",
          500
        )
      )
      .mockResolvedValueOnce(
        createStreamingResponse({
          chunks: [
            "Recuperação ",
            "concluída.",
          ],
        })
      );

    render(<ChatRunner />);

    await user.type(
      getMessageInput(),
      "Primeira tentativa"
    );

    await user.click(getSendButton());

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Falha temporária.");

    await user.type(
      getMessageInput(),
      "Segunda tentativa"
    );

    await user.click(getSendButton());

    expect(
      await screen.findByText(
        "Recuperação concluída."
      )
    ).toBeInTheDocument();

    expect(fetchSpy).toHaveBeenCalledTimes(2);

    expect(
      screen.queryByRole("alert")
    ).not.toBeInTheDocument();
  });

  test("envia o histórico em múltiplas interações", async () => {
    const user = userEvent.setup();

    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        createStreamingResponse({
          chunks: [
            "Primeira resposta.",
          ],
        })
      )
      .mockResolvedValueOnce(
        createStreamingResponse({
          chunks: [
            "Segunda resposta.",
          ],
        })
      );

    render(<ChatRunner />);

    await user.type(
      getMessageInput(),
      "Primeira pergunta"
    );

    await user.click(getSendButton());

    expect(
      await screen.findByText(
        "Primeira resposta."
      )
    ).toBeInTheDocument();

    await user.type(
      getMessageInput(),
      "Segunda pergunta"
    );

    await user.click(getSendButton());

    expect(
      await screen.findByText(
        "Segunda resposta."
      )
    ).toBeInTheDocument();

    expect(fetchSpy).toHaveBeenCalledTimes(2);

    const secondRequest =
      fetchSpy.mock.calls[1];

    const requestOptions =
      secondRequest[1] as RequestInit;

    const requestBody = JSON.parse(
      String(requestOptions.body)
    ) as {
      messages: Array<{
        role: string;
        content: string;
      }>;
    };

    expect(requestBody.messages).toEqual([
      {
        role: "user",
        content: "Primeira pergunta",
      },
      {
        role: "assistant",
        content: "Primeira resposta.",
      },
      {
        role: "user",
        content: "Segunda pergunta",
      },
    ]);
  });
});