// SIMULAÇÃO DE ANDAMENTO (para demonstrar o app).
//
// Ainda não existe uma tela de administração para mudar o status de um reporte,
// então, para mostrar "Em execução" e "Resolvido" no app, esta simulação
// distribui os status entre os reportes que estão "aberto" no Firestore:
//   - do mais antigo para o mais novo: resolvido, em execução, aberto, resolvido...
//   - o reporte MAIS NOVO sempre continua "aberto".
//   - se um reporte já tiver status real diferente de "aberto" no Firestore,
//     o status real é mantido (a simulação só mexe nos "aberto").
//
// Para desligar e voltar a usar só os status reais do Firestore, troque para false.
// Para mudar o status de verdade: Firestore > Dados > ocorrencias > edite o campo
// "status" (aberto, em_execucao ou resolvido).
export const SIMULAR_ANDAMENTO = false;
