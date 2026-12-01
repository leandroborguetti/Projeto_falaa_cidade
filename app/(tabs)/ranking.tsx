import { SeloStatus } from "@/components/selo-status";
import { STATUS } from "@/constants/status";
import { useRanking } from "@/hooks/use-ranking";
import { cores } from "@/styles";
import { tempoDesde } from "@/utils/tempo";
import { Feather } from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela Ranking: todos os reportes em ordem de chegada, do MAIS ANTIGO para o
// mais novo. Quem está esperando há mais tempo aparece primeiro.
export default function Ranking() {
  const router = useRouter();
  const { reportes, carregando, recarregar } = useRanking();
  const [atualizando, setAtualizando] = useState(false);

  // Quantos ainda não foram resolvidos (resumo no topo).
  const semSolucao = reportes.filter((r) => r.status !== "resolvido").length;

  async function aoPuxar() {
    setAtualizando(true);
    await recarregar();
    setAtualizando(false);
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.titulo}>Ranking</Text>
      <Text style={styles.subtitulo}>Do reporte mais antigo ao mais recente</Text>

      {reportes.length > 0 && (
        <View style={styles.resumo}>
          <Feather name="clock" size={26} color={cores.verde} />
          <Text style={styles.resumoTexto}>
            {reportes.length} {reportes.length === 1 ? "reporte" : "reportes"} · {semSolucao} ainda sem solução
          </Text>
        </View>
      )}

      {carregando && !atualizando && <ActivityIndicator color={cores.verde} />}

      <FlatList
        data={reportes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 16 }}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={aoPuxar} tintColor={cores.verde} />}
        ListEmptyComponent={
          !carregando ? (
            <View style={styles.vazio}>
              <Feather name="inbox" size={36} color={cores.cinzaClaro} />
              <Text style={styles.vazioTexto}>Ainda não há reportes.</Text>
            </View>
          ) : null
        }
        renderItem={({ item, index }) => (
          <Pressable
            onPress={() => router.push({ pathname: "/ocorrencia/[id]", params: { id: item.id } })}
            style={({ pressed }) => [styles.linha, pressed && { opacity: 0.7 }]}
          >
            {/* posição na fila: 1º = o mais antigo */}
            <View style={[styles.posicao, { backgroundColor: STATUS[item.status].cor + "1A" }]}>
              <Text style={[styles.posicaoTexto, { color: STATUS[item.status].cor }]}>{index + 1}º</Text>
            </View>

            <View style={styles.textos}>
              <Text style={styles.nome} numberOfLines={1}>{item.titulo}</Text>
              <View style={styles.rodape}>
                <SeloStatus status={item.status} />
                <Text style={styles.tempo}>{tempoDesde(item.criadoEm)}</Text>
              </View>
            </View>

            <Feather name="chevron-right" size={20} color={cores.cinzaClaro} />
          </Pressable>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 8, backgroundColor: cores.bgBrancoGelo },
  titulo: { fontSize: 22, fontWeight: "700", color: cores.preto },
  subtitulo: { fontSize: 14, color: cores.cinzaEscuro, marginTop: 2, marginBottom: 14 },
  resumo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: cores.branco,
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
  },
  resumoTexto: { flex: 1, fontSize: 15, fontWeight: "600", color: cores.preto },
  vazio: { alignItems: "center", gap: 8, marginTop: 40 },
  vazioTexto: { color: cores.cinzaEscuro },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: cores.branco,
    borderRadius: 14,
    padding: 12,
    marginBottom: 8,
  },
  posicao: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center" },
  posicaoTexto: { fontSize: 15, fontWeight: "800" },
  textos: { flex: 1, gap: 6 },
  nome: { fontSize: 16, fontWeight: "600", color: cores.preto },
  rodape: { flexDirection: "row", alignItems: "center", gap: 10 },
  tempo: { fontSize: 12, color: cores.cinzaClaro },
});
