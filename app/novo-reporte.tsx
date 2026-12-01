import { useAuth } from "@/hooks/use-auth";
import { useCidade } from "@/hooks/use-cidade";
import { criarReporte } from "@/services/reportes";
import { cores } from "@/styles";
import { TipoOcorrencia } from "@/types/ocorrencia";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// EXTRA: opções do campo "tipo". `valor` é o que vai para o Firebase; `rotulo` é o que o usuário vê.
const TIPOS: { valor: TipoOcorrencia; rotulo: string }[] = [
  { valor: "buraco", rotulo: "Buraco" },
  { valor: "calcada", rotulo: "Calçada" },
  { valor: "iluminacao", rotulo: "Iluminação" },
  { valor: "outro", rotulo: "Outro" },
];

export default function NovoReporte() {
  const roteador = useRouter();
  const { user: usuario } = useAuth(); // quem está logado (precisamos do uid)
  const { coordenadas } = useCidade(); // posição do GPS

  // Cada campo do formulário é um estado: o React guarda o que o usuário digitou.
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [tipo, setTipo] = useState<TipoOcorrencia>("buraco");
  const [enviando, setEnviando] = useState(false); // true enquanto grava (trava o botão)

  async function enviar() {
    // Validações: se algo faltar, avisa e para (return) sem gravar nada.
    if (!titulo.trim()) {
      Alert.alert("Título obrigatório", "Diga onde está o problema.");
      return;
    }
    if (!usuario) {
      Alert.alert("Login necessário", "Entre com a sua conta para reportar.");
      return;
    }
    if (!coordenadas) {
      Alert.alert("Localização indisponível", "Ative a localização do aparelho.");
      return;
    }

    setEnviando(true);
    try {
      // EXTRA: transforma latitude/longitude em texto de endereço.
      // Se falhar, grava sem endereço (o reporte não deve falhar por causa disso).
      let endereco: string | null = null;
      try {
        const [lugar] = await Location.reverseGeocodeAsync(coordenadas);
        if (lugar) {
          endereco =
            [lugar.street, lugar.district ?? lugar.subregion, lugar.city]
              .filter(Boolean)
              .join(", ") || null;
        }
      } catch {
        endereco = null;
      }

      await criarReporte({
        idNotificante: usuario.uid,
        nomeNotificante: usuario.displayName,
        titulo,
        descricao,
        tipo,
        endereco,
        latitude: coordenadas.latitude,
        longitude: coordenadas.longitude,
      });

      Alert.alert("Reporte enviado", "Obrigado por ajudar a cidade!", [
        { text: "OK", onPress: () => roteador.back() },
      ]);
    } catch (erro) {
      console.warn("Falha ao gravar o reporte", erro);
      Alert.alert("Não foi possível enviar", "Tente de novo em instantes.");
    } finally {
      // finally roda sempre (deu certo ou errado): destrava o botão.
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.container} edges={["bottom"]}>
      <Text style={estilos.titulo}>Novo reporte</Text>

      <TextInput
        style={estilos.campo}
        placeholder="Título (ex.: Buraco na Rua das Palmeiras)"
        value={titulo}
        onChangeText={setTitulo}
      />

      <TextInput
        style={[estilos.campo, estilos.campoGrande]}
        placeholder="Descrição (opcional)"
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />

      {/* EXTRA: escolha do tipo por botões. O selecionado fica verde. */}
      <Text style={estilos.rotuloCampo}>Tipo do problema</Text>
      <View style={estilos.tipos}>
        {TIPOS.map((opcao) => {
          const selecionado = tipo === opcao.valor;
          return (
            <TouchableOpacity
              key={opcao.valor}
              style={[estilos.tipo, selecionado && estilos.tipoSelecionado]}
              onPress={() => setTipo(opcao.valor)}
              disabled={enviando}
            >
              <Text style={[estilos.textoDoTipo, selecionado && estilos.textoDoTipoSelecionado]}>
                {opcao.rotulo}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <TouchableOpacity
        style={[estilos.botao, enviando && estilos.botaoDesativado]}
        onPress={enviar}
        disabled={enviando}
      >
        {/* EXTRA: indicador de carregamento enquanto o reporte é enviado */}
        {enviando ? (
          <ActivityIndicator color={cores.branco} />
        ) : (
          <Text style={estilos.textoDoBotao}>Enviar reporte</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => roteador.back()} disabled={enviando}>
        <Text style={estilos.cancelar}>Cancelar</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  container: { flex: 1, padding: 20, gap: 12, backgroundColor: cores.bgBrancoGelo },
  titulo: { fontSize: 22, fontWeight: "700", color: cores.preto },
  campo: { backgroundColor: cores.branco, borderRadius: 12, padding: 14, fontSize: 15 },
  campoGrande: { minHeight: 100, textAlignVertical: "top" },
  rotuloCampo: { fontSize: 14, fontWeight: "600", color: cores.cinzaEscuro },
  tipos: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  tipo: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: cores.googleBorda,
    backgroundColor: cores.branco,
  },
  tipoSelecionado: { backgroundColor: cores.verde, borderColor: cores.verde },
  textoDoTipo: { color: cores.preto, fontWeight: "600" },
  textoDoTipoSelecionado: { color: cores.branco },
  botao: { backgroundColor: cores.verde, borderRadius: 12, padding: 16, alignItems: "center" },
  botaoDesativado: { opacity: 0.7 },
  textoDoBotao: { color: cores.branco, fontWeight: "700", fontSize: 16 },
  cancelar: { textAlign: "center", color: cores.cinzaEscuro, padding: 8 },
});
