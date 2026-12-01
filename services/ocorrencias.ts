import { Coordenadas } from "@/context/cidade-context";
import { SIMULAR_ANDAMENTO } from "@/constants/simulacao";
import { bancoDeDados } from "@/firebase-config";
import { Ocorrencia, StatusOcorrencia } from "@/types/ocorrencia";
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from "firebase/firestore";

// Converte um documento do Firestore no tipo Ocorrencia que as telas usam.
// Fica em um lugar só para o mapa, a lista, o perfil, o ranking e as
// notificações lerem os dados do mesmo jeito.
function converterDocumento(documento: any): Ocorrencia {
  const dados = documento.data();
  return {
    id: documento.id, // o id fica fora de data(), por isso pegamos do documento
    titulo: dados.titulo,
    descricao: dados.descricao ?? undefined, // null vira undefined
    status: dados.status,
    latitude: dados.latitude,
    longitude: dados.longitude,
    tipo: dados.tipo ?? undefined,
    endereco: dados.endereco ?? undefined,
    idNotificante: dados.idNotificante,
    nomeNotificante: dados.nomeNotificante ?? undefined,
    // criadoEm chega como Timestamp do Firebase; .toDate() vira Date do JavaScript.
    // O "?." evita erro caso o campo ainda não tenha sido preenchido pelo servidor.
    criadoEm: dados.criadoEm?.toDate?.(),
  };
}

/**
 * Simula o andamento dos reportes (veja constants/simulacao.ts).
 * Do mais antigo para o mais novo, os reportes "aberto" viram: resolvido,
 * em execução, aberto, resolvido... O mais novo sempre fica "aberto".
 * Como é calculado sobre a lista inteira, todas as telas mostram o mesmo status.
 */
function aplicarSimulacao(lista: Ocorrencia[]): Ocorrencia[] {
  if (!SIMULAR_ANDAMENTO) return lista;

  const maisAntigoPrimeiro = [...lista].sort(
    (a, b) => (a.criadoEm?.getTime() ?? 0) - (b.criadoEm?.getTime() ?? 0)
  );
  const simulados: Record<string, StatusOcorrencia> = {};
  maisAntigoPrimeiro.forEach((ocorrencia, i) => {
    const ehOMaisNovo = i === maisAntigoPrimeiro.length - 1;
    if (ocorrencia.status !== "aberto" || ehOMaisNovo) return; // mantém o status real
    simulados[ocorrencia.id] = i % 3 === 0 ? "resolvido" : i % 3 === 1 ? "em_execucao" : "aberto";
  });

  return lista.map((o) => (simulados[o.id] ? { ...o, status: simulados[o.id] } : o));
}

/**
 * Busca no Firebase os últimos 200 reportes, do mais novo para o mais antigo,
 * e aplica a simulação de andamento. Todas as funções abaixo partem daqui.
 *
 * Meu entendimento: o `query` monta o pedido (qual coleção, em que ordem e
 * quantos itens), o `getDocs` executa o pedido, e o `map` transforma cada
 * documento do Firestore no tipo Ocorrencia que as telas já conhecem.
 */
async function carregarTodas(): Promise<Ocorrencia[]> {
  const consulta = query(
    collection(bancoDeDados, "ocorrencias"),
    orderBy("criadoEm", "desc"), // mais novo primeiro
    limit(200) // limite para não carregar o banco inteiro
  );
  const resultado = await getDocs(consulta);
  return aplicarSimulacao(resultado.docs.map(converterDocumento));
}

/**
 * Mapa e lista de ocorrências: os 50 reportes mais novos.
 * O parâmetro `_centro` ainda não é usado (desafio extra: filtrar por proximidade).
 */
export async function buscarOcorrencias(_centro: Coordenadas): Promise<Ocorrencia[]> {
  return (await carregarTodas()).slice(0, 50);
}

/** Perfil e Notificações: só os reportes de um usuário (mais novo primeiro). */
export async function buscarReportesDoUsuario(uid: string): Promise<Ocorrencia[]> {
  return (await carregarTodas()).filter((o) => o.idNotificante === uid);
}

/** Ranking: todos os reportes, do MAIS ANTIGO para o mais novo. */
export async function buscarReportesDoMaisAntigo(): Promise<Ocorrencia[]> {
  return (await carregarTodas()).reverse();
}

/**
 * Tela de detalhe: busca UMA ocorrência pelo id (com o mesmo status das listas).
 * Se não estiver entre os 200 mais novos, lê o documento direto. Devolve null se não existir.
 */
export async function buscarOcorrenciaPorId(id: string): Promise<Ocorrencia | null> {
  const achada = (await carregarTodas()).find((o) => o.id === id);
  if (achada) return achada;
  const documento = await getDoc(doc(bancoDeDados, "ocorrencias", id));
  return documento.exists() ? converterDocumento(documento) : null;
}
