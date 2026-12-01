import { STATUS } from "@/constants/status";
import { StatusOcorrencia } from "@/types/ocorrencia";
import { StyleSheet, Text, View } from "react-native";

/** Etiqueta pequena com a bolinha e o nome do status (cor vem de constants/status.ts). */
export function SeloStatus({ status }: { status: StatusOcorrencia }) {
  const { rotulo, cor } = STATUS[status];
  return (
    <View style={[styles.selo, { backgroundColor: cor + "1A" }]}>
      <View style={[styles.ponto, { backgroundColor: cor }]} />
      <Text style={[styles.texto, { color: cor }]}>{rotulo}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  selo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ponto: { width: 8, height: 8, borderRadius: 4 },
  texto: { fontSize: 12, fontWeight: "700" },
});
