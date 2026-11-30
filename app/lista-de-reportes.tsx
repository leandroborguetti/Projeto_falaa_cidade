import { STATUS } from "@/constants/status";
import { useCidade } from "@/hooks/use-cidade";
import { useOcorrencias } from "@/hooks/use-ocorrencias";
import { cores } from "@/styles";
import { useState } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Rótulos dos tipos para mostrar na lista (EXTRA).
const ROTULO_TIPO: Record<string, string> = {
  buraco: "Buraco",
  calcada: "Calçada",
  iluminacao: "Iluminação",
  outro: "Outro",
};

export default function ListaDeReportes() {
  const { coordenadas } = useCidade();
  const { ocorrencias, carregando, recarregar } = useOcorrencias(coordenadas);
  const [atualizando, setAtualizando] = useState(false); // EXTRA: controla o "puxar para atualizar"

  async function aoPuxar() {
    setAtualizando(true);
    await recarregar();
    setAtualizando(false);
  }

  return (
    <SafeAreaView style={estilos.container} edges={["bottom"]}>
      {/* Spinner só na primeira carga; no puxar-para-atualizar o FlatList mostra o dele */}
      {carregando && !atualizando && <ActivityIndicator color={cores.verde} />}
      {!carregando && ocorrencias.length === 0 && (
        <Text style={estilos.vazio}>Nenhum reporte ainda.</Text>
      )}

      {/* FlatList: lista otimizada, só desenha o que cabe na tela.
          keyExtractor diz qual campo identifica cada item (o id do documento). */}
      <FlatList
        data={ocorrencias}
        keyExtractor={(ocorrencia) => ocorrencia.id}
        refreshControl={
          <RefreshControl refreshing={atualizando} onRefresh={aoPuxar} tintColor={cores.verde} />
        }
        renderItem={({ item }) => (
          <View style={estilos.cartao}>
            {/* bolinha com a cor do status (vermelho, amarelo ou verde) */}
            <View style={[estilos.bolinha, { backgroundColor: STATUS[item.status].cor }]} />
            <View style={estilos.textos}>
              <Text style={estilos.tituloDoReporte}>{item.titulo}</Text>
              {item.descricao && <Text style={estilos.descricao}>{item.descricao}</Text>}
              {item.endereco && <Text style={estilos.descricao}>{item.endereco}</Text>}
              <Text style={estilos.situacao}>
                {STATUS[item.status].rotulo}
                {item.tipo ? ` · ${ROTULO_TIPO[item.tipo] ?? item.tipo}` : ""}
                {/* EXTRA: data do reporte, convertida de Timestamp para Date */}
                {item.criadoEm ? ` · ${item.criadoEm.toLocaleDateString("pt-BR")}` : ""}
              </Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: cores.bgBrancoGelo },
  vazio: { textAlign: "center", color: cores.cinzaEscuro, marginTop: 24 },
  cartao: {
    flexDirection: "row",
    gap: 12,
    backgroundColor: cores.branco,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  bolinha: { width: 10, height: 10, borderRadius: 5, marginTop: 5 },
  textos: { flex: 1 },
  tituloDoReporte: { fontSize: 16, fontWeight: "700", color: cores.preto },
  descricao: { fontSize: 14, color: cores.cinzaEscuro, marginTop: 2 },
  situacao: { fontSize: 12, color: cores.cinzaClaro, marginTop: 4 },
});
