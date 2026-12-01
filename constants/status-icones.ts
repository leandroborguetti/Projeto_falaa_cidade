import { StatusOcorrencia } from "@/types/ocorrencia";
import type { Feather } from "@react-native-vector-icons/feather";
import { ComponentProps } from "react";

// Tipo que representa o nome de um ícone Feather (evita erro de digitação).
export type NomeIcone = ComponentProps<typeof Feather>["name"];

// Um ícone para cada status. Complementa constants/status.ts (rótulo e cor).
export const ICONE_STATUS: Record<StatusOcorrencia, NomeIcone> = {
  aberto: "alert-circle",
  em_execucao: "tool",
  resolvido: "check-circle",
};
