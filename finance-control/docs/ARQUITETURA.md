# Finance Control — arquitetura e regras financeiras

## 1. Visão geral

```
┌──────────────────────── Processo principal (Node/Electron) ────────────────────────┐
│ index.ts      janela, segurança, protocolo app://, notificações, tarefas diárias    │
│ ipc/          roteador: valida cada chamada (Zod) → serviço → resposta tipada      │
│ services/     regras de negócio com acesso ao banco (transações)                    │
│ db/           SQLite (sql.js/WebAssembly), migrations, gravação atômica             │
│ export/       PDF (impressão do Chromium) e Excel (.xlsx gerado sem dependências)   │
│ ../core/      cálculos puros e testados: parcelas, cartão, recorrência, alertas     │
└──────────────────────────────▲─────────────────────────────────────────────────────┘
                               │ ipcRenderer.invoke('fc:call', método, dados)
┌──────────── preload ─────────┴───────┐
│ window.financeControl.call/on        │  lista fechada de métodos e eventos
└──────────────▲───────────────────────┘
┌──────────────┴──── Interface (React, sem Node) ─────────────────────────────────────┐
│ pages/  Painel, Receitas, Despesas, Despesas fixas, Parcelamentos, Cartões, Contas   │
│         a pagar, Calendário, Planejamento, Dívidas, Metas, Relatórios, Backup,      │
│         Configurações  ·  components/  formulários, gráficos (Recharts), UI         │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

- **Tudo local e offline.** Nenhuma requisição de rede: a interface é servida pelo protocolo
  interno `app://finance-control`, com política de segurança de conteúdo (CSP) restrita; o
  corretor ortográfico (que baixaria dicionários) é desativado.
- **Contrato único.** `src/shared/api.ts` define, para cada método, o schema de entrada (Zod) e
  o tipo de saída. A interface e o processo principal usam o mesmo contrato.

## 2. Segurança

| Medida | Onde |
| --- | --- |
| `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, sem `webview` | `main/index.ts` |
| API do preload com **lista fechada** de métodos/eventos (`API_METHODS`, `API_EVENTS`) | `preload/index.ts` |
| Chamadas IPC aceitas só da janela principal carregada de `app://finance-control` | `main/index.ts` |
| Validação de **toda** entrada com Zod; erros devolvidos em português, sem detalhes internos | `main/ipc/router.ts` |
| Navegação, `window.open`, permissões (câmera, notificações web…) e URLs externas bloqueadas | `main/index.ts` |
| CSP: `default-src 'self'; script-src 'self'; object-src 'none'; frame-ancestors 'none'…` | `main/index.ts` |
| Restauração só de um backup da lista (por nome, sem caminhos) ou de um arquivo escolhido na janela do Windows; o arquivo é validado antes (SQLite íntegro, tabelas e versão compatíveis) | `services/backup.ts` |
| Excel: textos sempre como texto (nunca fórmulas); PDF: HTML escapado, sem JavaScript | `export/` |
| DevTools e data simulada (`FINANCE_CONTROL_TODAY`) só fora do app instalado | `main/index.ts` |

## 3. Proteção dos dados

- **Gravação atômica**: o banco é escrito em um arquivo temporário, sincronizado com o disco
  (`fsync`) e só então renomeado sobre o original. Uma queda de energia no meio da gravação não
  corrompe o banco.
- **Transações**: cada operação (ex.: criar um parcelamento com 10 parcelas e atualizar as faturas)
  é aplicada por inteiro ou não é aplicada.
- **Verificação na abertura**: `PRAGMA integrity_check`. Se o banco estiver danificado, o
  programa oferece restaurar o backup mais recente.
- **Backups automáticos**: um por dia (ao abrir ou na virada do dia) e outro ao fechar, se houve
  alterações; mantém os 30 automáticos mais recentes (configurável). Backups manuais nunca são apagados automaticamente. Antes de restaurar, é feito
  um backup “antes de restaurar”; antes de migrar a estrutura do banco, um backup “antes de
  atualizar”.
- **Atualização** do programa não toca nos dados; a **desinstalação** só apaga os dados com
  duas confirmações explícitas (padrão: manter).

## 4. Banco de dados (SQLite)

Versão do esquema em `PRAGMA user_version`; migrations em `src/main/db/migrations.ts`
(executadas em transação; versões futuras não são abertas por versões antigas do programa).

| Tabela | Conteúdo |
| --- | --- |
| `settings` | preferências (nome, tema, saldo inicial e data, alertas, backup, arredondamento) |
| `categories` | categorias de receita/despesa (cor, ícone, arquivada) |
| `incomes` | receitas (avulsas ou ocorrências de recorrência), recebimento |
| `expenses` | despesas fora do cartão (variáveis e ocorrências de despesas fixas), pagamento |
| `recurrences` | regras de repetição (semanal, mensal, anual, personalizada), pausa e fim |
| `installment_plans` | compras parceladas (cartão ou não), vínculo com dívida/recorrência |
| `installments` | cada parcela: número, valor, vencimento, fatura, situação, desconto/antecipação |
| `cards` | cartões: limite, dia de fechamento e de vencimento, cor |
| `invoices` | faturas por cartão e mês de referência; ajustes (juros, tarifas, estornos) |
| `payments` | pagamentos de faturas e de dívidas livres |
| `debts` | dívidas (parceladas ou de pagamento livre) |
| `goals`, `goal_contributions` | metas e depósitos/retiradas |
| `budgets` | limite por categoria (padrão para todos os meses ou de um mês) |
| `notification_log` | controle para não repetir a mesma notificação no mesmo dia |

Valores monetários: `INTEGER` em **centavos**. Datas: texto `AAAA-MM-DD` (sem fuso horário).

## 5. Regras financeiras

### 5.1 Dinheiro e arredondamento
- Todo valor é inteiro em centavos; somas e divisões nunca usam ponto flutuante.
- Divisão em parcelas (`splitEvenly`): `base = ⌊total / n⌋`, sobra `r = total − base·n`
  centavos, aplicada conforme a configuração: **1ª parcela** (padrão), **última parcela** ou
  **1 centavo nas r primeiras**. Invariante testada: Σ parcelas = total.
  Ex.: R$ 1.000,00 em 3× → 333,34 + 333,33 + 333,33.

### 5.2 Parcelamentos
- Informe o total (ou o valor da parcela), a quantidade, a data da compra e o 1º vencimento;
  as demais vencem no mesmo dia dos meses seguintes (dia 31 → último dia do mês).
- Cada parcela tem número (k/n), situação (pendente, paga, cancelada) e valor efetivo
  (valor − desconto).
- **Antecipar**: paga parcelas escolhidas hoje, com desconto opcional. **Quitar**: antecipa todas
  as pendentes. **Cancelar futuras**: cancela a partir de uma parcela. No cartão, parcelas
  antecipadas passam para a fatura atual (aberta).
- **Duplicidade**: mesma descrição, valor total, quantidade e data → o programa pergunta antes.
- **Compra antiga**: opção “já paguei as parcelas que venceram antes de hoje” marca essas parcelas
  como pagas no próprio vencimento (no cartão, registra o pagamento da parte desta compra em
  cada fatura já vencida).

### 5.3 Cartão de crédito
- Fatura de referência **AAAA-MM = a fatura que vence nesse mês**. Fechamento no dia de
  fechamento do mesmo mês (se fechamento < vencimento) ou do mês anterior.
- A compra entra na primeira fatura cujo fechamento é **posterior** à data da compra (comprou
  no dia do fechamento → fatura seguinte). A parcela k vai para a fatura k−1 meses depois.
- Limite usado = parcelas ainda não pagas de todas as faturas; disponível = limite − usado.
- Situação da fatura: futura, aberta, fechada, parcialmente paga, paga, vencida.
- **Sem dupla contagem**:
  - saldo e fluxo de caixa: contam o **pagamento da fatura** (as compras não mexem no saldo);
  - planejamento e contas a pagar: contam a **fatura** pelo vencimento (as parcelas do cartão não
    aparecem separadas);
  - relatórios por categoria: contam as **compras/parcelas** (com sua categoria) e os ajustes
    da fatura; o pagamento da fatura é ignorado.

### 5.4 Recorrências (despesas fixas e receitas recorrentes)
- Frequências: semanal, mensal, anual ou personalizada (a cada N dias/semanas/meses/anos);
  fim: nunca, em uma data ou após N vezes.
- Os lançamentos são criados a partir do mês atual até **36 meses** à frente e renovados
  automaticamente a cada dia. Cada período gera no máximo uma ocorrência (sem duplicar).
- **Alterar** vale a partir de uma data (o passado e o que já foi pago não mudam). **Pausar**
  retira as ocorrências pendentes futuras; **retomar** recria. **Encerrar** remove as posteriores
  à data final. Despesa fixa no cartão vira uma compra à vista na fatura de cada mês.

### 5.5 Saldo e planejamento
- **Saldo atual** = saldo inicial + recebimentos − pagamentos (despesas, parcelas fora do cartão,
  faturas, dívidas) com data entre a data do saldo inicial e hoje. *Ajustar saldo* recalcula o
  saldo inicial para que o saldo atual seja o valor informado (nada é lançado).
- **Mês**: cada item entra no mês do **vencimento**. Grupos: receitas, despesas fixas,
  parcelamentos, faturas de cartão, despesas variáveis e dívidas.
  Total comprometido = soma dos grupos de saída; resultado = receitas − comprometido.
- **Saldo previsto** do mês atual = saldo atual + a receber − a pagar até o fim do mês (inclui
  atrasados). Meses seguintes acumulam: previsto anterior + receitas − comprometido do mês.
- Visões: mensal (detalhada, com orçamento por categoria), anual e próximos 12/24/36 meses.

### 5.6 Dívidas e metas
- Dívida parcelada gera um parcelamento vinculado (entra em contas a pagar e no planejamento);
  dívida livre recebe pagamentos avulsos. Progresso = pago / total.
- Meta: progresso = guardado / alvo; com data-alvo, “guardar por mês” = falta ÷ meses restantes.

### 5.7 Alertas
- Contas a vencer em até N dias (padrão 3), contas atrasadas, faturas próximas do vencimento,
  receitas atrasadas, orçamento a 90% e ultrapassado. Mostrados no sino da barra superior e,
  se ativado, como notificação do Windows (no máximo uma vez por dia para cada item; verificação
  ao abrir e a cada 15 minutos).

## 6. Testes

| Conjunto | O que cobre |
| --- | --- |
| `tests/unit` | dinheiro (parse/format/divisão), datas, parcelas, ciclo do cartão, recorrências, planejamento |
| `tests/integration` | serviços com banco real: parcelamentos, antecipação/quitação/cancelamento, cartões e faturas, pagamentos, recorrências, saldo e planejamento mensal, relatórios e Excel, backup/restauração/corrupção, roteador IPC, compras antigas |
| `tests/e2e` | app Electron completo: primeiro uso, despesa, pagamento, parcelamento, persistência, backup ao sair, isolamento da janela, exportação PDF/Excel |

`npm test` (≈160 testes, ~2 s) · `npm run test:e2e` (precisa de interface gráfica ou `xvfb-run`).
