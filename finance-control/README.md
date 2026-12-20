# Finance Control

Programa de controle financeiro pessoal para **Windows 10 e 11**. Funciona **sem internet** e
os dados ficam **somente no seu computador**.

- Receitas, despesas, despesas fixas e receitas recorrentes
- Compras parceladas com cálculo automático das parcelas (ex.: R$ 5.000,00 em 10× = 10 × R$ 500,00)
- Cartões de crédito com limite, fechamento, vencimento e faturas (sem contar o mesmo gasto duas vezes)
- Contas a pagar e a receber, calendário financeiro e avisos de vencimento
- Planejamento mensal, anual e dos próximos 12, 24 ou 36 meses
- Controle de dívidas, metas e orçamento por categoria
- Relatórios com exportação para **PDF** e **Excel**
- Backup automático diário e restauração com um clique
- Tema claro e escuro

---

## Instalação (usuário)

1. Baixe o arquivo **`FinanceControl-Setup-1.0.0.exe`**.
2. Dê dois cliques no arquivo.
3. Se aparecer a tela azul **“O Windows protegeu o computador”**, clique em **Mais informações** e
   depois em **Executar assim mesmo**. (O aviso aparece porque o instalador não tem assinatura
   digital paga; o programa não acessa a internet.)
4. Escolha a pasta (ou mantenha a sugerida) e clique em **Instalar**. Não é preciso ser
   administrador.
5. Ao terminar, o Finance Control abre sozinho. Atalhos são criados na **Área de Trabalho** e no
   **Menu Iniciar**.

### Primeiro uso

Na tela de boas-vindas, informe seu nome (opcional) e **quanto você tem hoje** (soma das contas
e do dinheiro em mãos). Depois:

1. Cadastre o **salário** em *Receitas → Receita recorrente* (ex.: todo dia 5).
2. Cadastre as **contas fixas** em *Despesas fixas* (aluguel, internet, academia…).
3. Cadastre seus **cartões** (limite, dia de fechamento e de vencimento).
4. Lance **compras parceladas** em *Parcelamentos* ou *Cartões*. Se a compra é antiga, deixe
   ligada a opção **“Já paguei as parcelas que venceram antes de hoje”**.

Atalhos de teclado: **Ctrl+D** nova despesa · **Ctrl+R** nova receita · **Ctrl+P** compra
parcelada · **Ctrl +/−/0** zoom.

### Onde ficam os dados

`%APPDATA%\Finance Control` (ex.: `C:\Users\Você\AppData\Roaming\Finance Control`)

- `data\finance-control.db` — banco de dados (SQLite)
- `backups\` — backups automáticos (um por dia ao abrir e outro ao fechar o programa)
- `logs\finance-control.log` — registro de erros (ajuda no suporte)

Em **Backup e restauração** você pode fazer um backup na hora, salvar uma cópia em outro lugar
(pen drive, OneDrive…), escolher outra pasta para os backups e restaurar qualquer cópia.
Antes de restaurar, o programa guarda automaticamente uma cópia dos dados atuais.

### Atualizar

Instale a nova versão por cima (basta executar o novo instalador). **Os dados são mantidos.**
Antes de atualizar a estrutura do banco, o programa faz um backup automático.

### Desinstalar

*Configurações do Windows → Aplicativos → Finance Control → Desinstalar*. Ao final, o
desinstalador **pergunta** se você quer apagar também os seus dados — a resposta padrão é
**Não**, e apagar exige uma segunda confirmação. Backups salvos em pastas escolhidas por você
nunca são apagados.

---

## Regras de cálculo (resumo)

Detalhes em [docs/ARQUITETURA.md](docs/ARQUITETURA.md).

- Valores são guardados em **centavos inteiros**: não há erros de arredondamento.
- Parcelas: o total é dividido igualmente; a diferença de centavos vai para a 1ª parcela (ou
  última, ou é distribuída — escolha em *Configurações*). A soma das parcelas é sempre o total.
- Cartão: a compra entra na fatura que vence após o fechamento; comprou **no dia do fechamento**,
  vai para a fatura seguinte. No saldo e no planejamento conta-se a **fatura**; nos relatórios por
  categoria contam-se as **compras**. O pagamento da fatura nunca é somado como nova despesa.
- Saldo atual = saldo inicial + tudo que foi recebido − tudo que foi pago desde a data do saldo
  inicial até hoje.
- Saldo previsto do mês = saldo atual + o que falta receber − o que falta pagar até o fim do mês
  (inclui contas atrasadas).

---

## Desenvolvimento

Requisitos: **Node.js 22** e npm.

```bash
npm install
npm run dev          # abre o app em modo de desenvolvimento (recarrega ao salvar)
npm test             # testes de cálculo, banco, serviços, relatórios e backup (Vitest)
npm run test:e2e     # testes ponta a ponta com o app Electron real (Playwright)
npm run typecheck    # verificação de tipos (TypeScript)
npm run dist:win     # gera o instalador em release/FinanceControl-Setup-<versão>.exe
```

No Linux sem monitor, rode os testes ponta a ponta com `xvfb-run -a npm run test:e2e`.
O instalador do Windows pode ser gerado em Windows, Linux ou macOS (não precisa de Wine).
A cada envio para o GitHub, o workflow **Build Windows (Finance Control)** também gera o
instalador em um runner Windows e o disponibiliza em *Actions → Artifacts*.

Tecnologias: Electron, React, TypeScript, Tailwind CSS, SQLite (sql.js/WebAssembly),
Recharts, Zod, Vite, esbuild, Electron Builder.

```
src/
  shared/     tipos, validação (Zod), dinheiro em centavos, datas, contrato da API
  core/       regras financeiras puras: parcelas, cartão/faturas, recorrências, planejamento, alertas
  main/       processo principal: banco, migrations, serviços, backup, exportação, IPC, janela
  preload/    ponte segura (contextBridge) com lista fechada de métodos
  renderer/   interface React (páginas, formulários, gráficos)
tests/
  unit/        regras puras
  integration/ serviços com banco real em memória
  e2e/         aplicativo completo
```
