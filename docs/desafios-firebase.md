# Desafios 1 e 2: gravar e listar reportes no Firestore

## O que foi feito
- `firebase-config.ts`: exporta `bancoDeDados` (Firestore).
- `services/reportes.ts` (novo): `criarReporte` grava em `ocorrencias` com `addDoc`.
- `app/novo-reporte.tsx`: formulário (título, descrição, tipo) que chama `criarReporte`.
- `services/ocorrencias.ts`: troca o MOCK por `query` + `getDocs` no Firestore.
- `hooks/use-ocorrencias.ts`: `useFocusEffect` recarrega ao voltar para a tela.
- `app/lista-de-reportes.tsx` (novo): lista com `FlatList`.
- `app/(tabs)/perfil.tsx`: link "Ver reportes".

## Extras (acima de 6 pontos)
- Campo `tipo` (buraco, calçada, iluminação, outro) escolhido por botões.
- Campo `endereco` via `Location.reverseGeocodeAsync`.
- Indicador de carregamento no botão de enviar.
- Data do reporte na lista (`criadoEm.toDate()`).
- Puxar-para-atualizar na lista (`RefreshControl`).

## Passos manuais no console do Firebase
1. Build > Firestore Database > Criar banco (`southamerica-east1`, modo produção).
2. Aba Regras: colar o conteúdo de `firestore.rules` e Publicar.
3. Rodar `npx expo start` (parar e iniciar de novo por causa da rota nova).
