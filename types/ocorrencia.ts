export type StatusOcorrencia = "aberto" | "em_execucao" | "resolvido";

// EXTRA: categoria do problema, escolhida por botões na tela "Novo reporte".
export type TipoOcorrencia = "buraco" | "calcada" | "iluminacao" | "outro";

export type Ocorrencia = {
  id: string;
  titulo: string;
  descricao?: string;
  status: StatusOcorrencia;
  latitude: number;
  longitude: number;
  tipo?: TipoOcorrencia; // EXTRA: reportes antigos podem não ter
  endereco?: string; // EXTRA: preenchido com reverseGeocodeAsync
  idNotificante?: string; // uid de quem reportou (usado no perfil, ranking e notificações)
  nomeNotificante?: string; // nome de quem reportou (usado no ranking)
  criadoEm?: Date; // EXTRA: no Firestore é Timestamp, aqui já convertido com .toDate()
};
