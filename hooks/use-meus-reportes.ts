import { useAuth } from "@/hooks/use-auth";
import { buscarReportesDoUsuario } from "@/services/ocorrencias";
import { Ocorrencia } from "@/types/ocorrencia";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/**
 * Carrega os reportes do usuário logado.
 * Roda toda vez que a tela volta ao foco, então um reporte novo aparece
 * sem precisar reiniciar o app (mesma ideia do use-ocorrencias).
 */
export function useMeusReportes() {
  const { user: usuario } = useAuth();
  const [reportes, setReportes] = useState<Ocorrencia[]>([]);
  const [carregando, setCarregando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!usuario) {
        return;
      }
      let ativo = true; // evita atualizar o estado depois que a tela mudou
      setCarregando(true);
      buscarReportesDoUsuario(usuario.uid)
        .then((lista) => ativo && setReportes(lista))
        .catch((erro) => console.warn("Falha ao buscar meus reportes", erro))
        .finally(() => ativo && setCarregando(false));
      return () => {
        ativo = false;
      };
    }, [usuario])
  );

  return { reportes, carregando };
}
