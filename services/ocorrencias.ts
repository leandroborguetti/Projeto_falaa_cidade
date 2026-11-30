import { Coordenadas } from "@/context/cidade-context";
import { bancoDeDados } from "@/firebase-config";
import { Ocorrencia } from "@/types/ocorrencia";
import { collection, getDocs, limit, orderBy, query } from "firebase/firestore";

/**
 *  o sistema Busca no Firebase os últimos 50 reportes, do mais novo para o mais antigo pra facilitar a visualizaçao.
 * O parâmetro `_centro` ainda não é usado  por conta do desafio extra (desafio extra: filtrar por proximidade).
 *
 * Minha ideia: o `query` monta o pedido (qual coleção, em que ordem e
 * quantos itens), o `getDocs` executa o pedido, e o `map` transforma cada
 * documento do Firestore no tipo Ocorrencia que as telas já conhecem.
 * Por isso as telas não precisaram mudar: só trocamos o jeito de buscar.
 */
export async function buscarOcorrencias(_centro: Coordenadas): Promise<Ocorrencia[]> {
  const consulta = query(
    collection(bancoDeDados, "ocorrencias"),
    orderBy("criadoEm", "desc"), // o mais novo primeiro
    limit(50) // no máximo 50, para não carregar o banco inteiro
  );

  const resultado = await getDocs(consulta);

  return resultado.docs.map((documento) => {
    const dados = documento.data();
    return {
      id: documento.id, // o id fica fora de data(), por isso pegamos do documento
      titulo: dados.titulo,
      descricao: dados.descricao ?? undefined, // null vira undefined pra nao ficar nulo
      status: dados.status,
      latitude: dados.latitude,
      longitude: dados.longitude,
      tipo: dados.tipo ?? undefined,
      endereco: dados.endereco ?? undefined,
      // EXTRA: criado Em chega como Timestamp do Firebase; .toDate() vira  o Date do JavaScript.
      // O "?." evita erro caso o campo ainda não tenha sido preenchido pelo servidor.
      criadoEm: dados.criadoEm?.toDate?.(),
    };
  });
}
