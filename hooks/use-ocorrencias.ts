import { Coordenadas } from "@/context/cidade-context";
import { buscarOcorrencias } from "@/services/ocorrencias";
import { Ocorrencia } from "@/types/ocorrencia";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/**
 * Carrega as ocorrências. A busca roda toda vez que a tela volta a ficar em foco,
 * assim um reporte recém-criado já aparece ao voltar da tela "Novo reporte".
 *
 * Meu entendimento: o useEffect só roda quando as coordenadas mudam, então ao
 * voltar do formulário a lista não atualizava. O useFocusEffect roda sempre que
 * a tela volta a ficar visível, resolvendo isso.
 */
export function useOcorrencias(coordenadas: Coordenadas | null) {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>([]);
  const [carregando, setCarregando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!coordenadas) {
        return;
      }
      let ativo = true; // evita atualizar o estado depois que a tela mudou
      setCarregando(true);
      buscarOcorrencias(coordenadas)
        .then((lista) => ativo && setOcorrencias(lista))
        .catch((erro) => console.warn("Falha ao buscar reportes", erro))
        .finally(() => ativo && setCarregando(false));

      // Função de limpeza: roda quando a tela perde o foco.
      return () => {
        ativo = false;
      };
    }, [coordenadas])
  );

  // EXTRA: busca de novo sob demanda (usada pelo puxar-para-atualizar da lista).
  const recarregar = useCallback(async () => {
    if (!coordenadas) return;
    try {
      setOcorrencias(await buscarOcorrencias(coordenadas));
    } catch (erro) {
      console.warn("Falha ao atualizar reportes", erro);
    }
  }, [coordenadas]);

  return { ocorrencias, carregando, recarregar };
}
