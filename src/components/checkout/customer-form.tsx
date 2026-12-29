"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { maskCPF, maskPhone } from "@/lib/format";
import { customerSchema, type Customer } from "@/lib/schemas";
import { Field } from "./field";

export function CustomerForm({
  defaultValues,
  onSubmit,
  onBack,
}: {
  defaultValues?: Customer | null;
  onSubmit: (data: Customer) => void;
  onBack?: () => void;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Customer>({
    resolver: zodResolver(customerSchema),
    mode: "onTouched", // validate on blur, then re-validate on every keystroke
    defaultValues: defaultValues ?? { name: "", email: "", cpf: "", phone: "" },
  });

  const masked = (name: "cpf" | "phone", fn: (v: string) => string) => {
    const field = register(name);
    return {
      ...field,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
        e.target.value = fn(e.target.value);
        return field.onChange(e);
      },
    };
  };

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
      <Field id="name" label="Nome completo" autoComplete="name" error={errors.name?.message} {...register("name")} />
      <Field
        id="email"
        label="E-mail"
        type="email"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          id="cpf"
          label="CPF"
          inputMode="numeric"
          placeholder="000.000.000-00"
          error={errors.cpf?.message}
          {...masked("cpf", maskCPF)}
        />
        <Field
          id="phone"
          label="Telefone / WhatsApp"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="(11) 91234-5678"
          error={errors.phone?.message}
          {...masked("phone", maskPhone)}
        />
      </div>
      <div className="mt-2 flex flex-col-reverse gap-3 sm:flex-row">
        {onBack && (
          <Button type="button" size="pill" variant="outline" onClick={onBack} className="sm:w-40">
            Voltar
          </Button>
        )}
        <Button type="submit" size="pill" className="sm:flex-1">
          Continuar para pagamento
        </Button>
      </div>
    </form>
  );
}
