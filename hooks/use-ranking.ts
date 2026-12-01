import { buscarReportesDoMaisAntigo } from "@/services/ocorrencias";
import { Ocorrencia } from "@/types/ocorrencia";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/**
 * Carrega os reportes para a tela Ranking, do mais antigo para o mais novo.
 * Busca de novo toda vez que a tela volta ao foco.
 */
export function useRanking() {
  const [reportes, setReportes] = useState<Ocorrencia[]>([]);
  const [carregando, setCarregando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      let ativo = true; // evita atualizar o estado depois que a tela mudou
      setCarregando(true);
      buscarReportesDoMaisAntigo()
        .then((lista) => ativo && setReportes(lista))
        .catch((erro) => console.warn("Falha ao montar o ranking", erro))
        .finally(() => ativo && setCarregando(false));
      return () => {
        ativo = false;
      };
    }, [])
  );

  // Busca de novo sob demanda (puxar para atualizar).
  const recarregar = useCallback(async () => {
    try {
      setReportes(await buscarReportesDoMaisAntigo());
    } catch (erro) {
      console.warn("Falha ao atualizar o ranking", erro);
    }
  }, []);

  return { reportes, carregando, recarregar };
}
