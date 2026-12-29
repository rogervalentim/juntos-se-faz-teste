import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CustomerForm } from "@/components/checkout/customer-form";
import { PaymentStep } from "@/components/checkout/payment-step";
import { createSandboxGateway, SANDBOX_CARDS } from "@/lib/payment/gateway";
import { useCart } from "@/store/cart";

describe("CustomerForm", () => {
  it("mostra erros ao enviar vazio e não chama onSubmit", async () => {
    const onSubmit = jest.fn();
    render(<CustomerForm onSubmit={onSubmit} />);
    await userEvent.click(screen.getByRole("button", { name: /continuar para pagamento/i }));

    expect(await screen.findByText("Informe seu nome completo")).toBeInTheDocument();
    expect(screen.getByText("Informe seu e-mail")).toBeInTheDocument();
    expect(screen.getByText("CPF inválido")).toBeInTheDocument();
    expect(screen.getByLabelText("CPF")).toHaveAttribute("aria-invalid", "true");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("aplica máscaras e envia dados válidos", async () => {
    const onSubmit = jest.fn();
    render(<CustomerForm onSubmit={onSubmit} />);
    await userEvent.type(screen.getByLabelText("Nome completo"), "Ana Souza");
    await userEvent.type(screen.getByLabelText("E-mail"), "ana@exemplo.com");
    await userEvent.type(screen.getByLabelText("CPF"), "52998224725");
    await userEvent.type(screen.getByLabelText("Telefone / WhatsApp"), "11912345678");

    expect(screen.getByLabelText("CPF")).toHaveValue("529.982.247-25");
    expect(screen.getByLabelText("Telefone / WhatsApp")).toHaveValue("(11) 91234-5678");

    await userEvent.click(screen.getByRole("button", { name: /continuar para pagamento/i }));
    expect(onSubmit).toHaveBeenCalledWith(
      { name: "Ana Souza", email: "ana@exemplo.com", cpf: "529.982.247-25", phone: "(11) 91234-5678" },
      expect.anything(),
    );
  });

  it("valida em tempo real após o campo ser tocado", async () => {
    render(<CustomerForm onSubmit={jest.fn()} />);
    const cpf = screen.getByLabelText("CPF");
    await userEvent.type(cpf, "11111111111");
    await userEvent.tab();
    expect(await screen.findByText("CPF inválido")).toBeInTheDocument();
    await userEvent.clear(cpf);
    await userEvent.type(cpf, "52998224725");
    expect(screen.queryByText("CPF inválido")).not.toBeInTheDocument();
  });
});

describe("PaymentStep — estados visuais", () => {
  const initial = useCart.getState();

  beforeEach(() => {
    useCart.setState({ ...initial, gateway: createSandboxGateway(20) }, true);
    useCart.getState().setSize("M");
    useCart.getState().addVest();
    useCart.getState().setCustomer({
      name: "Ana Souza",
      email: "ana@exemplo.com",
      cpf: "529.982.247-25",
      phone: "(11) 91234-5678",
    });
  });

  it("Pix: loading → initiated (QR + copia e cola) → cancelled → retry", async () => {
    render(<PaymentStep onBack={jest.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: /pagar r\$/i }));

    expect(screen.getByRole("button", { name: /conectando ao ambiente seguro/i })).toBeDisabled();
    expect(await screen.findByLabelText("Pix copia e cola")).toBeInTheDocument();
    expect(screen.getByRole("timer")).toHaveTextContent(/\d{2}:\d{2}/);

    await userEvent.click(screen.getByRole("button", { name: /cancelar pagamento/i }));
    expect(screen.getByText("Pagamento cancelado")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /tentar novamente/i })).toBeEnabled();
  });

  it("Pix: confirmação leva a success", async () => {
    render(<PaymentStep onBack={jest.fn()} />);
    await userEvent.click(screen.getByRole("button", { name: /pagar r\$/i }));
    await userEvent.click(await screen.findByRole("button", { name: /simular pagamento confirmado/i }));
    await waitFor(() => expect(useCart.getState().payment.status).toBe("success"));
    expect(useCart.getState().payment.order?.transactionId).toMatch(/^sbx_/);
  });

  it("cartão recusado mostra erro e mantém os dados preenchidos", async () => {
    render(<PaymentStep onBack={jest.fn()} />);
    await userEvent.click(screen.getByRole("radio", { name: /cartão de crédito/i }));
    await userEvent.type(screen.getByLabelText("Número do cartão"), SANDBOX_CARDS.declined);
    await userEvent.type(screen.getByLabelText(/nome do titular/i), "ANA SOUZA");
    await userEvent.type(screen.getByLabelText("Validade"), "1230");
    await userEvent.type(screen.getByLabelText("CVV"), "123");
    await userEvent.click(screen.getByRole("button", { name: /pagar r\$/i }));

    expect(await screen.findByText("Não foi possível concluir o pagamento")).toBeInTheDocument();
    expect(screen.getByText(/recusou o pagamento/)).toBeInTheDocument();
    expect(screen.getByLabelText("Número do cartão")).toHaveValue(SANDBOX_CARDS.declined);
  });

  it("cartão inválido não chama a gateway", async () => {
    render(<PaymentStep onBack={jest.fn()} />);
    await userEvent.click(screen.getByRole("radio", { name: /cartão de crédito/i }));
    await userEvent.type(screen.getByLabelText("Número do cartão"), "1234 5678");
    await userEvent.click(screen.getByRole("button", { name: /pagar r\$/i }));
    expect(await screen.findByText("Número de cartão inválido")).toBeInTheDocument();
    expect(useCart.getState().payment.status).toBe("idle");
  });

  it("cartão aprovado: autorização do banco → cancelar mantém os dados", async () => {
    render(<PaymentStep onBack={jest.fn()} />);
    await userEvent.click(screen.getByRole("radio", { name: /cartão de crédito/i }));
    await userEvent.type(screen.getByLabelText("Número do cartão"), SANDBOX_CARDS.approved);
    await userEvent.type(screen.getByLabelText(/nome do titular/i), "ANA SOUZA");
    await userEvent.type(screen.getByLabelText("Validade"), "1230");
    await userEvent.type(screen.getByLabelText("CVV"), "123");
    await userEvent.click(screen.getByRole("button", { name: /pagar r\$/i }));

    expect(await screen.findByRole("dialog", { name: /autenticação do banco emissor/i })).toHaveTextContent("•••• 1111");
    await userEvent.click(screen.getByRole("button", { name: /^cancelar$/i }));
    expect(screen.getByText("Pagamento cancelado")).toBeInTheDocument();
    expect(screen.getByLabelText("Número do cartão")).toHaveValue(SANDBOX_CARDS.approved);
  });
});
