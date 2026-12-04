"use client";

import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/Feedback";

/** Erro inesperado numa página: mensagem calma e saída. Detalhes técnicos não aparecem. */
export default function Error({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="flex flex-col gap-6 py-8">
      <ErrorState
        title="Esta tela travou"
        message="Algo saiu do previsto ao montar esta página. Seu Passaporte continua salvo. Tente de novo ou volte para o Início."
        onRetry={retry}
      />
      <ButtonLink href="/" variant="ghost" icon="home" className="w-fit">
        Voltar para o Início
      </ButtonLink>
    </div>
  );
}
