import { MapaView } from "@/components/mapa-view";
import { SeloStatus } from "@/components/selo-status";
import { STATUS } from "@/constants/status";
import { NomeIcone } from "@/constants/status-icones";
import { TIPOS_ROTULO } from "@/constants/tipos";
import { buscarOcorrenciaPorId } from "@/services/ocorrencias";
import { cores } from "@/styles";
import { Ocorrencia, StatusOcorrencia } from "@/types/ocorrencia";
import { Feather } from "@react-native-vector-icons/feather";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";

// As três etapas de uma ocorrência, na ordem em que acontecem.
const ETAPAS: StatusOcorrencia[] = ["aberto", "em_execucao", "resolvido"];

// Tela de detalhe: o id da ocorrência chega pela rota (/ocorrencia/ID).
export default function DetalheDaOcorrencia() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [ocorrencia, setOcorrencia] = useState<Ocorrencia | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(false);

  // Busca o documento no Firestore quando a tela abre.
  useEffect(() => {
    if (!id) return;
    let ativo = true; // evita atualizar o estado se a tela já fechou
    buscarOcorrenciaPorId(id)
      .then((o) => ativo && setOcorrencia(o))
      .catch(() => ativo && setErro(true))
      .finally(() => ativo && setCarregando(false));
    return () => {
      ativo = false;
    };
  }, [id]);

  if (carregando) {
    return (
      <View style={styles.centro}>
        <ActivityIndicator color={cores.verde} />
      </View>
    );
  }

  if (erro || !ocorrencia) {
    return (
      <View style={styles.centro}>
        <Feather name="alert-circle" size={36} color={cores.cinzaClaro} />
        <Text style={styles.textoCentro}>Não foi possível carregar esta ocorrência.</Text>
      </View>
    );
  }

  const etapaAtual = ETAPAS.indexOf(ocorrencia.status);
  const data = ocorrencia.criadoEm
    ? `${ocorrencia.criadoEm.toLocaleDateString("pt-BR")} às ${ocorrencia.criadoEm.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      })}`
    : null;

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      {/* Título, status e tipo */}
      <View style={styles.cartao}>
        <View style={styles.linhaTopo}>
          <SeloStatus status={ocorrencia.status} />
          {ocorrencia.tipo && <Text style={styles.tipo}>{TIPOS_ROTULO[ocorrencia.tipo]}</Text>}
        </View>
        <Text style={styles.titulo}>{ocorrencia.titulo}</Text>
      </View>

      {/* Andamento: aberto -> em execução -> resolvido */}
      <View style={styles.cartao}>
        <Text style={styles.secao}>Andamento</Text>
        <View style={styles.etapas}>
          {ETAPAS.map((etapa, i) => {
            const alcancada = i <= etapaAtual;
            return (
              <View key={etapa} style={styles.etapaLinha}>
                {i > 0 && <View style={[styles.conector, alcancada && styles.conectorAtivo]} />}
                <View style={styles.etapa}>
                  <View style={[styles.bolinha, alcancada && { backgroundColor: STATUS[ocorrencia.status].cor }]}>
                    {alcancada && <Feather name="check" size={14} color={cores.branco} />}
                  </View>
                  <Text style={[styles.etapaTexto, alcancada && styles.etapaTextoAtivo]}>{STATUS[etapa].rotulo}</Text>
                </View>
              </View>
            );
          })}
        </View>
      </View>

      {/* Informações */}
      <View style={styles.cartao}>
        {ocorrencia.endereco && <Linha icone="map-pin" rotulo="Local" valor={ocorrencia.endereco} />}
        {data && <Linha icone="calendar" rotulo="Enviado em" valor={data} />}
        <Linha icone="user" rotulo="Reportado por" valor={ocorrencia.nomeNotificante ?? "Cidadão"} />
      </View>

      {ocorrencia.descricao && (
        <View style={styles.cartao}>
          <Text style={styles.secao}>Descrição</Text>
          <Text style={styles.descricao}>{ocorrencia.descricao}</Text>
        </View>
      )}

      {/* Mapa pequeno com o ponto da ocorrência */}
      <View style={styles.mapaBox}>
        <MapaView
          coordenadas={{ latitude: ocorrencia.latitude, longitude: ocorrencia.longitude }}
          ocorrencias={[ocorrencia]}
          style={styles.mapa}
        />
      </View>
    </ScrollView>
  );
}

// Uma linha de informação: ícone + rótulo pequeno + valor.
function Linha({ icone, rotulo, valor }: { icone: NomeIcone; rotulo: string; valor: string }) {
  return (
    <View style={styles.linhaInfo}>
      <Feather name={icone} size={18} color={cores.verde} />
      <View style={{ flex: 1 }}>
        <Text style={styles.infoRotulo}>{rotulo}</Text>
        <Text style={styles.infoValor}>{valor}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.bgBrancoGelo },
  conteudo: { padding: 16, gap: 12 },
  centro: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: cores.bgBrancoGelo },
  textoCentro: { color: cores.cinzaEscuro },
  cartao: { backgroundColor: cores.branco, borderRadius: 16, padding: 16, gap: 12 },
  linhaTopo: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  tipo: { fontSize: 13, fontWeight: "600", color: cores.cinzaEscuro },
  titulo: { fontSize: 22, fontWeight: "700", color: cores.preto },
  secao: { fontSize: 14, fontWeight: "700", color: cores.cinzaEscuro },
  etapas: { flexDirection: "row", alignItems: "flex-start" },
  etapaLinha: { flex: 1, flexDirection: "row", alignItems: "flex-start" },
  etapa: { alignItems: "center", width: 72, gap: 6 },
  conector: { flex: 1, height: 2, backgroundColor: "#e5e7eb", marginTop: 11, marginHorizontal: -20 },
  conectorAtivo: { backgroundColor: cores.verde },
  bolinha: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
  etapaTexto: { fontSize: 12, color: cores.cinzaClaro, textAlign: "center" },
  etapaTextoAtivo: { color: cores.preto, fontWeight: "700" },
  linhaInfo: { flexDirection: "row", alignItems: "center", gap: 12 },
  infoRotulo: { fontSize: 12, color: cores.cinzaClaro },
  infoValor: { fontSize: 15, color: cores.preto },
  descricao: { fontSize: 15, color: cores.preto, lineHeight: 22 },
  mapaBox: { height: 180, borderRadius: 16, overflow: "hidden", backgroundColor: "#e8eee8" },
  mapa: { flex: 1 },
});
