import { BuscaFiltros, Filtro } from "@/components/busca-filtros";
import { SeloStatus } from "@/components/selo-status";
import { STATUS } from "@/constants/status";
import { TIPOS_ROTULO } from "@/constants/tipos";
import { useCidade } from "@/hooks/use-cidade";
import { useOcorrencias } from "@/hooks/use-ocorrencias";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela de ocorrências: lista com busca e filtro por status (Todos, Abertos,
// Em execução, Resolvidos). Tocar em um cartão abre o detalhe da ocorrência.
export default function ListaDeReportes() {
  const router = useRouter();
  const { coordenadas } = useCidade();
  const { ocorrencias, carregando, recarregar } = useOcorrencias(coordenadas);
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [atualizando, setAtualizando] = useState(false);

  // Mesma lógica do mapa: filtra por status e busca no texto sem acento/maiúscula.
  const normalizar = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const termo = normalizar(busca.trim());
  const visiveis = ocorrencias.filter(
    (o) =>
      (filtro === "todos" || o.status === filtro) &&
      normalizar(`${o.titulo} ${o.descricao ?? ""} ${o.endereco ?? ""}`).includes(termo)
  );

  async function aoPuxar() {
    setAtualizando(true);
    await recarregar();
    setAtualizando(false);
  }

  return (
    <SafeAreaView style={styles.container} edges={["bottom"]}>
      <BuscaFiltros busca={busca} aoMudarBusca={setBusca} filtro={filtro} aoMudarFiltro={setFiltro} />

      <Text style={styles.contador}>
        {visiveis.length} {visiveis.length === 1 ? "ocorrência" : "ocorrências"}
      </Text>

      {carregando && !atualizando && <ActivityIndicator color={cores.verde} />}

      <FlatList
        data={visiveis}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.lista}
        refreshControl={<RefreshControl refreshing={atualizando} onRefresh={aoPuxar} tintColor={cores.verde} />}
        ListEmptyComponent={
          !carregando ? (
            <View style={styles.vazio}>
              <Feather name="inbox" size={36} color={cores.cinzaClaro} />
              <Text style={styles.vazioTexto}>Nenhuma ocorrência encontrada.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() => router.push({ pathname: "/ocorrencia/[id]", params: { id: item.id } })}
            style={({ pressed }) => [styles.cartao, { borderLeftColor: STATUS[item.status].cor }, pressed && styles.cartaoPressionado]}
          >
            <View style={styles.textos}>
              <Text style={styles.titulo} numberOfLines={1}>{item.titulo}</Text>
              {item.endereco && (
                <View style={styles.linhaEndereco}>
                  <Feather name="map-pin" size={13} color={cores.cinzaClaro} />
                  <Text style={styles.endereco} numberOfLines={1}>{item.endereco}</Text>
                </View>
              )}
              <View style={styles.rodape}>
                <SeloStatus status={item.status} />
                <Text style={styles.meta}>
                  {item.tipo ? `${TIPOS_ROTULO[item.tipo]}` : ""}
                  {item.tipo && item.criadoEm ? " · " : ""}
                  {item.criadoEm ? item.criadoEm.toLocaleDateString("pt-BR") : ""}
                </Text>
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
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo },
  contador: { marginHorizontal: 16, marginTop: 14, marginBottom: 4, fontSize: 13, color: cores.cinzaEscuro },
  lista: { padding: 16, paddingTop: 8 },
  vazio: { alignItems: "center", gap: 8, marginTop: 40 },
  vazioTexto: { color: cores.cinzaEscuro },
  cartao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: cores.branco,
    borderRadius: 14,
    borderLeftWidth: 4,
    padding: 14,
    marginBottom: 10,
  },
  cartaoPressionado: { opacity: 0.7 },
  textos: { flex: 1, gap: 6 },
  titulo: { fontSize: 16, fontWeight: "700", color: cores.preto },
  linhaEndereco: { flexDirection: "row", alignItems: "center", gap: 4 },
  endereco: { flex: 1, fontSize: 13, color: cores.cinzaEscuro },
  rodape: { flexDirection: "row", alignItems: "center", gap: 10 },
  meta: { fontSize: 12, color: cores.cinzaClaro },
});
