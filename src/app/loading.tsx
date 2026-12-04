import { Loader } from "@/components/ui/Feedback";

export default function Loading() {
  return (
    <div className="flex min-h-[50dvh] items-center">
      <Loader label="Carregando a página" />
    </div>
  );
}
