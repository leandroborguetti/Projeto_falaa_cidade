import { TipoOcorrencia } from "@/types/ocorrencia";

// Texto de cada tipo de problema, usado nas telas de lista, detalhe e notificações.
export const TIPOS_ROTULO: Record<TipoOcorrencia, string> = {
  buraco: "Buraco",
  calcada: "Calçada",
  iluminacao: "Iluminação",
  outro: "Outro",
};
