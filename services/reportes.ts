import { bancoDeDados } from "@/firebase-config";
import { TipoOcorrencia } from "@/types/ocorrencia";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";

//  esse é o Formato dos dados que a tela precisa mandar para gravar um reporte.
export type DadosDoReporte = {
  idNotificante: string; // uid de quem está reportando (vem do login)
  titulo: string;
  descricao: string;
  latitude: number;
  longitude: number;
  tipo: TipoOcorrencia; //  do desafio EXTRA
  endereco: string | null; //  do desafio EXTRA
};

/**
 *
 * Minha ideia : o Firestore guarda coleção -> documento -> campos.
 * O addDoc cria um documento novo dentro da coleção e o Firebase gera o id sozinho.
 */
export async function criarReporte(dados: DadosDoReporte): Promise<string> {
  const documento = await addDoc(collection(bancoDeDados, "ocorrencias"), {
    idNotificante: dados.idNotificante,
    titulo: dados.titulo.trim(), // trim tira  os espaços sobrando no começo e no fim do titulo
    descricao: dados.descricao.trim() || null, // descrição vazia vira null
    status: "aberto", // todo reporte novo começa como "aberto" pra seguir a logica
    tipo: dados.tipo,
    latitude: dados.latitude,
    longitude: dados.longitude,
    endereco: dados.endereco,
    criadoEm: serverTimestamp(), // horário do servidor do Firebase (não depende do relógio do celular) por conta de estar errado
  });
  return documento.id;
}
