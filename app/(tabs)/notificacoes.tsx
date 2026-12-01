import { STATUS } from "@/constants/status";
import { ICONE_STATUS } from "@/constants/status-icones";
import { useAuth } from "@/hooks/use-auth";
import { useMeusReportes } from "@/hooks/use-meus-reportes";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import { useRouter } from "expo-router";
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela Notificações: situação atual de cada reporte que o usuário fez.
// Tocar em um cartão abre a tela de detalhe daquela ocorrência.
// (Aviso automático de mudança de status exigiria um servidor; por enquanto
// a tela mostra o andamento atual de cada reporte.)
export default function Notificacoes() {
  const router = useRouter();
  const { user: usuario } = useAuth();
  const { reportes, carregando } = useMeusReportes();

  if (!usuario) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.vazioTexto}>Entre com a sua conta para ver as notificações.</Text>
      </SafeAreaView>
    );
  }

  // Quantos reportes em cada status (resumo no topo).
  const contar = (s: string) => reportes.filter((r) => r.status === s).length;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.titulo}>Notificações</Text>

      {reportes.length > 0 && (
        <View style={styles.resumo}>
          {(["aberto", "em_execucao", "resolvido"] as const).map((s) => (
            <View key={s} style={styles.resumoItem}>
              <Text style={[styles.resumoNumero, { color: STATUS[s].cor }]}>{contar(s)}</Text>
              <Text style={styles.resumoRotulo}>{STATUS[s].rotulo}</Text>
            </View>
          ))}
        </View>
      )}

      {carregando && <ActivityIndicator color={cores.verde} />}

      <FlatList
        data={reportes}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 16 }}
        ListEmptyComponent={
          !carregando ? (
            <View style={styles.vazio}>
              <Feather name="bell-off" size={36} color={cores.cinzaClaro} />
              <Text style={styles.vazioTexto}>Você ainda não fez nenhum reporte.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => {
          const { cor, rotulo } = STATUS[item.status];
          return (
            <Pressable
              onPress={() => router.push({ pathname: "/ocorrencia/[id]", params: { id: item.id } })}
              style={({ pressed }) => [styles.cartao, pressed && { opacity: 0.7 }]}
            >
              <View style={[styles.icone, { backgroundColor: cor + "1A" }]}>
                <Feather name={ICONE_STATUS[item.status]} size={20} color={cor} />
              </View>
              <View style={styles.textos}>
                <Text style={styles.mensagem}>
                  Seu reporte "{item.titulo}" está {rotulo.toLowerCase()}.
                </Text>
                {item.criadoEm && (
                  <Text style={styles.data}>Enviado em {item.criadoEm.toLocaleDateString("pt-BR")}</Text>
                )}
              </View>
              <Feather name="chevron-right" size={20} color={cores.cinzaClaro} />
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 16, paddingTop: 8, backgroundColor: cores.bgBrancoGelo },
  titulo: { fontSize: 22, fontWeight: "700", color: cores.preto, marginBottom: 14 },
  resumo: {
    flexDirection: "row",
    backgroundColor: cores.branco,
    borderRadius: 16,
    paddingVertical: 14,
    marginBottom: 14,
  },
  resumoItem: { flex: 1, alignItems: "center" },
  resumoNumero: { fontSize: 22, fontWeight: "800" },
  resumoRotulo: { fontSize: 12, color: cores.cinzaEscuro, marginTop: 2 },
  vazio: { alignItems: "center", gap: 8, marginTop: 40 },
  vazioTexto: { textAlign: "center", color: cores.cinzaEscuro },
  cartao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: cores.branco,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  icone: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center" },
  textos: { flex: 1 },
  mensagem: { fontSize: 15, color: cores.preto },
  data: { fontSize: 12, color: cores.cinzaClaro, marginTop: 4 },
});
