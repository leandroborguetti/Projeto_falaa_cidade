import { SeloStatus } from "@/components/selo-status";
import { NomeIcone } from "@/constants/status-icones";
import { useAuth, useSair } from "@/hooks/use-auth";
import { useMeusReportes } from "@/hooks/use-meus-reportes";
import { cores } from "@/styles";
import { Feather } from "@react-native-vector-icons/feather";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Tela Perfil: quem está logado, um resumo e os últimos reportes da pessoa.
export default function Perfil() {
  const router = useRouter();
  const { user: usuario, isLogin: estaLogado } = useAuth();
  const { reportes } = useMeusReportes();
  // Desloga, limpa o histórico de navegação e vai para o index.
  const handleSair = useSair();

  if (!estaLogado || !usuario) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={[styles.statusTexto, { color: cores.alerta }]}>Você não está logado</Text>
      </SafeAreaView>
    );
  }

  // Os números do resumo saem da lista de reportes do usuário.
  const total = reportes.length;
  const emAndamento = reportes.filter((r) => r.status !== "resolvido").length;
  const resolvidos = reportes.filter((r) => r.status === "resolvido").length;
  const inicial = (usuario.displayName ?? usuario.email ?? "?").charAt(0).toUpperCase();

  const abrir = (id: string) => router.push({ pathname: "/ocorrencia/[id]", params: { id } });

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        {/* Cartão com foto, nome e e-mail */}
        <View style={styles.cartaoPerfil}>
          {usuario.photoURL ? (
            <Image style={styles.foto} source={{ uri: usuario.photoURL }} contentFit="cover" />
          ) : (
            <View style={[styles.foto, styles.fotoVazia]}>
              <Text style={styles.inicial}>{inicial}</Text>
            </View>
          )}
          <Text style={styles.nome}>{usuario.displayName ?? "Usuário"}</Text>
          <Text style={styles.email}>{usuario.email}</Text>
        </View>

        {/* Resumo em três números */}
        <View style={styles.resumo}>
          <Numero icone="file-text" valor={total} rotulo="Reportes" />
          <Numero icone="clock" valor={emAndamento} rotulo="Em andamento" />
          <Numero icone="check-circle" valor={resolvidos} rotulo="Resolvidos" />
        </View>

        {/* Últimos reportes (toque abre o detalhe) */}
        <Text style={styles.secao}>Últimos reportes</Text>
        {reportes.length === 0 ? (
          <View style={styles.cartao}>
            <Text style={styles.vazioTexto}>Você ainda não fez nenhum reporte.</Text>
          </View>
        ) : (
          reportes.slice(0, 3).map((r) => (
            <Pressable
              key={r.id}
              onPress={() => abrir(r.id)}
              style={({ pressed }) => [styles.cartao, styles.linha, pressed && { opacity: 0.7 }]}
            >
              <View style={styles.linhaTextos}>
                <Text style={styles.linhaTitulo} numberOfLines={1}>{r.titulo}</Text>
                <SeloStatus status={r.status} />
              </View>
              <Feather name="chevron-right" size={20} color={cores.cinzaClaro} />
            </Pressable>
          ))
        )}

        {/* Atalho para a lista completa */}
        <Pressable
          onPress={() => router.push("/lista-de-reportes")}
          style={({ pressed }) => [styles.cartao, styles.linha, pressed && { opacity: 0.7 }]}
        >
          <Feather name="list" size={20} color={cores.verde} />
          <Text style={styles.atalhoTexto}>Ver todas as ocorrências</Text>
          <Feather name="chevron-right" size={20} color={cores.cinzaClaro} />
        </Pressable>

        <TouchableOpacity activeOpacity={0.8} style={styles.botaoSair} onPress={handleSair}>
          <Text style={styles.textoBotaoSair}>Sair</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

// Caixinha do resumo: ícone, número grande e legenda.
function Numero({ icone, valor, rotulo }: { icone: NomeIcone; valor: number; rotulo: string }) {
  return (
    <View style={styles.numeroBox}>
      <Feather name={icone} size={18} color={cores.cinzaClaro} />
      <Text style={styles.numero}>{valor}</Text>
      <Text style={styles.legenda}>{rotulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: cores.bgBrancoGelo },
  conteudo: { padding: 16, gap: 12 },
  statusTexto: { fontSize: 20, fontWeight: "700", textAlign: "center", marginTop: 40 },
  cartaoPerfil: { backgroundColor: cores.branco, borderRadius: 20, alignItems: "center", padding: 24 },
  foto: { width: 90, height: 90, borderRadius: 45, marginBottom: 12 },
  fotoVazia: { backgroundColor: cores.verde, alignItems: "center", justifyContent: "center" },
  inicial: { color: cores.branco, fontSize: 36, fontWeight: "700" },
  nome: { color: cores.preto, fontSize: 22, fontWeight: "700" },
  email: { color: cores.cinzaEscuro, fontSize: 15, marginTop: 4 },
  resumo: { flexDirection: "row", gap: 10 },
  numeroBox: { flex: 1, backgroundColor: cores.branco, borderRadius: 14, paddingVertical: 14, alignItems: "center", gap: 2 },
  numero: { color: cores.verde, fontSize: 24, fontWeight: "800" },
  legenda: { color: cores.cinzaEscuro, fontSize: 12 },
  secao: { fontSize: 14, fontWeight: "700", color: cores.cinzaEscuro, marginTop: 8 },
  cartao: { backgroundColor: cores.branco, borderRadius: 14, padding: 14 },
  linha: { flexDirection: "row", alignItems: "center", gap: 12 },
  linhaTextos: { flex: 1, gap: 6 },
  linhaTitulo: { fontSize: 16, fontWeight: "600", color: cores.preto },
  vazioTexto: { color: cores.cinzaEscuro },
  atalhoTexto: { flex: 1, fontSize: 16, fontWeight: "600", color: cores.preto },
  botaoSair: {
    borderWidth: 2,
    borderColor: cores.verde,
    padding: 14,
    alignItems: "center",
    borderRadius: 15,
    marginTop: 12,
  },
  textoBotaoSair: { color: cores.verde, fontSize: 18, fontWeight: "800" },
});
