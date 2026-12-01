import { bancoDeDados } from "@/firebase-config";
import { TipoOcorrencia } from "@/types/ocorrencia";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

// Formato dos dados que a tela precisa mandar para gravar um reporte.
export type DadosDoReporte = {
  idNotificante: string; // uid de quem está reportando (vem do login)
  nomeNotificante: string | null; // nome do usuário, para o ranking
  titulo: string;
  descricao: string;
  latitude: number;
  longitude: number;
  tipo: TipoOcorrencia; // EXTRA
  endereco: string | null; // EXTRA
};

/**
 * Grava um reporte na coleção "ocorrencias" e devolve o id do documento criado.
 *
 * Meu entendimento: o Firestore guarda coleção -> documento -> campos.
 * O addDoc cria um documento novo dentro da coleção e o Firebase gera o id sozinho.
 */
export async function criarReporte(dados: DadosDoReporte): Promise<string> {
  const documento = await addDoc(collection(bancoDeDados, "ocorrencias"), {
    idNotificante: dados.idNotificante,
    nomeNotificante: dados.nomeNotificante,
    titulo: dados.titulo.trim(), // trim tira espaços sobrando no começo e no fim
    descricao: dados.descricao.trim() || null, // descrição vazia vira null
    status: "aberto", // todo reporte novo começa como "aberto"
    tipo: dados.tipo,
    latitude: dados.latitude,
    longitude: dados.longitude,
    endereco: dados.endereco,
    criadoEm: serverTimestamp(), // horário do servidor do Firebase (não depende do relógio do celular)
  });
  return documento.id;
}
