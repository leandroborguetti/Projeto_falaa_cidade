/** Texto curto de quanto tempo passou desde uma data: "agora", "há 5 min", "há 3 h", "há 2 dias". */
export function tempoDesde(data?: Date): string {
  if (!data) return "";
  const minutos = Math.floor((Date.now() - data.getTime()) / 60000);
  if (minutos < 1) return "agora";
  if (minutos < 60) return `há ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `há ${horas} h`;
  const dias = Math.floor(horas / 24);
  return `há ${dias} ${dias === 1 ? "dia" : "dias"}`;
}
