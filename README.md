# BASE Exchange — Gerenciamento de Ordens

Sistema de gerenciamento de ordens de ativos financeiros desenvolvido para a plataforma **BASE Exchange**. Permite visualizar, criar, cancelar e acompanhar ordens de compra e venda com motor de matching automático entre contrapartes.

---

## Sumário

- [Demo & Screenshots](#demo--screenshots)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Estrutura de Pastas](#estrutura-de-pastas)
- [Lógica de Matching](#lógica-de-matching)
- [Como Rodar](#como-rodar)
- [Testes](#testes)
- [API (JSON Server)](#api-json-server)
- [Decisões Técnicas](#decisões-técnicas)

---

## Funcionalidades

### 1. Visualização de Ordens
- Datagrid com colunas: ID, Instrumento, Lado (Compra/Venda), Preço, Quantidade, Quantidade Restante, Status, Data/Hora
- Barra de progresso visual da execução por ordem
- Ordenação clicável em qualquer coluna (asc/desc)
- Filtros por status, lado e busca por instrumento ou ID
- Painel de estatísticas: total, abertas, parciais, executadas, canceladas

### 2. Detalhes da Ordem
- Modal com todas as informações completas da ordem
- Histórico de alterações de status em ordem cronológica com timeline visual
- Ação de cancelamento diretamente do modal

### 3. Criação de Ordem
- Formulário validado com **Zod** + **React Hook Form**
- Seleção de instrumento, lado (Compra/Venda), preço e quantidade
- Toda ordem criada inicia com status `Aberta`
- Motor de matching é executado automaticamente ao criar

### 4. Cancelamento de Ordem
- Fluxo de confirmação em dois passos para evitar cancelamentos acidentais
- Apenas ordens com status `Aberta` ou `Parcial` podem ser canceladas
- Histórico da ordem é atualizado com o evento de cancelamento

### 5. Book de Ordens
- Visualização separada das ofertas abertas de compra e venda
- Ordenadas por melhor preço (bids decrescente, asks crescente)
- Barra de profundidade visual proporcional à quantidade

---

## Tecnologias

| Camada | Tecnologia | Versão |
|--------|-----------|--------|
| Framework | React | 18.3 |
| Linguagem | TypeScript | 5.4 |
| Build tool | Vite | 5.3 |
| Estilo | Tailwind CSS | 3.4 |
| Estado global | Zustand | 4.5 |
| Formulários | React Hook Form | 7.51 |
| Validação | Zod | 3.23 |
| Data fetching | Axios | 1.7 |
| Mock API | JSON Server | 0.17 |
| Testes unitários | Vitest | 1.6 |
| Testing Library | @testing-library/react | 16 |
| Datas | date-fns | 3.6 |
| Notificações | react-hot-toast | 2.4 |
| Ícones | lucide-react | 0.395 |

---

## Arquitetura

```
┌─────────────────────────────────────────────────────┐
│                      React UI                        │
│  ┌──────────┐ ┌──────────────┐ ┌─────────────────┐  │
│  │ OrderTable│ │ CreateModal  │ │  CancelModal     │  │
│  └──────────┘ └──────────────┘ └─────────────────┘  │
└────────────────────────┬────────────────────────────┘
                         │ hooks (useOrderStore)
┌────────────────────────▼────────────────────────────┐
│                   Zustand Store                      │
│  orders[] | filters | sort | isLoading | error       │
│  actions: fetchOrders | createOrder | cancelOrder    │
└───────────────┬──────────────────┬──────────────────┘
                │                  │
┌───────────────▼──┐    ┌──────────▼──────────────────┐
│  orderService.ts │    │     matchingEngine.ts         │
│  (Axios + API)   │    │  (pure function — sem I/O)   │
└───────────────┬──┘    └─────────────────────────────┘
                │
┌───────────────▼──────────────────────────────────────┐
│               JSON Server (db.json)                   │
│           REST API em http://localhost:3001            │
└──────────────────────────────────────────────────────┘
```

O **matching engine** é uma função pura (`matchOrder`) sem efeitos colaterais. Ele recebe o DTO da nova ordem e o array de ordens existentes, calcula todas as execuções e retorna os objetos atualizados. O store então persiste tudo via `orderService`.

---

## Estrutura de Pastas

```
base-exchange/
├── public/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   └── Header.tsx          # Topbar + navegação por abas
│   │   ├── orders/
│   │   │   ├── StatsBar.tsx        # Cards de métricas agregadas
│   │   │   ├── OrderFilters.tsx    # Barra de busca e filtros
│   │   │   ├── OrderTable.tsx      # Datagrid principal com sort
│   │   │   ├── OrderDetail.tsx     # Modal de detalhes + histórico
│   │   │   ├── CreateOrderModal.tsx # Formulário com validação Zod
│   │   │   ├── CancelOrderModal.tsx # Confirmação de cancelamento
│   │   │   └── OrderBook.tsx       # Book de ofertas ativas
│   │   └── ui/
│   │       ├── Badge.tsx           # StatusBadge + SideBadge
│   │       └── Modal.tsx           # Modal reutilizável (Esc + click fora)
│   ├── services/
│   │   ├── orderService.ts         # Camada HTTP (Axios)
│   │   └── matchingEngine.ts       # Motor de matching (função pura)
│   ├── store/
│   │   └── useOrderStore.ts        # Zustand store + selectors derivados
│   ├── types/
│   │   └── order.ts                # Interfaces, enums e constantes
│   ├── lib/
│   │   └── utils.ts                # cn(), formatCurrency(), formatDateTime()
│   ├── test/
│   │   ├── setup.ts                # Configuração do jsdom
│   │   ├── matchingEngine.test.ts  # 9 testes unitários do motor
│   │   ├── useOrderStore.test.ts   # 6 testes do store (com mocks)
│   │   └── Badge.test.tsx          # Testes de renderização de componente
│   ├── App.tsx                     # Composição principal + orquestração de modais
│   ├── main.tsx                    # Entry point React
│   └── index.css                   # Tailwind + scrollbar customizado
├── db.json                         # Dados iniciais do JSON Server
├── vite.config.ts
├── vitest.config.ts
├── tailwind.config.js
├── tsconfig.json
└── package.json
```

---

## Lógica de Matching

O arquivo `src/services/matchingEngine.ts` implementa a lógica de execução de ordens:

```
Nova ordem de COMPRA ao preço P:
  → Busca ordens de VENDA do mesmo instrumento com preço ≤ P
  → Ordena por melhor preço (menor primeiro), depois FIFO

Nova ordem de VENDA ao preço P:
  → Busca ordens de COMPRA do mesmo instrumento com preço ≥ P
  → Ordena por melhor preço (maior primeiro), depois FIFO
```

**Regras de execução:**

| Cenário | Resultado |
|---------|-----------|
| `qty_nova == qty_contraparte` | Ambas → `Executada`, `remaining = 0` |
| `qty_nova > qty_contraparte` | Nova → `Parcial`, contraparte → `Executada` |
| `qty_nova < qty_contraparte` | Nova → `Executada`, contraparte → `Parcial` |
| Múltiplas contrapartes | Matching sequencial até esgotar `remaining` |

Exemplo de fluxo:
```
Ordens abertas:
  VENDA PETR4 @ R$ 37.50 — 40 unidades
  VENDA PETR4 @ R$ 38.00 — 40 unidades
  VENDA PETR4 @ R$ 39.00 — 40 unidades

Nova COMPRA PETR4 @ R$ 39.00 — 80 unidades:
  1. Match com @ 37.50 (mais barata): traded=40 → contraparte Executada
  2. Match com @ 38.00: traded=40 → contraparte Executada
  3. remaining=0 → nova ordem Executada
```

---

## Como Rodar

### Pré-requisitos

- Node.js 18+
- npm 9+

### Instalação

```bash
git clone https://github.com/gabriel949/base-exchange.git
cd base-exchange
npm install
```

### Rodar em desenvolvimento

Você precisa de dois terminais:

**Terminal 1 — API (JSON Server):**
```bash
npm run server
# Disponível em http://localhost:3001
```

**Terminal 2 — Frontend (Vite):**
```bash
npm run dev
# Disponível em http://localhost:5173
```

### Build para produção

```bash
npm run build
npm run preview
```

---

## Testes

```bash
# Rodar todos os testes
npm test

# Interface visual do Vitest
npm run test:ui

# Relatório de cobertura
npm run test:coverage
```

### Cobertura dos testes

| Arquivo | O que é testado |
|---------|----------------|
| `matchingEngine.test.ts` | 9 casos: sem contraparte, execução total, parcial (ambos os lados), instrumento diferente, preço incompatível, preço agressivo, ordens inelegíveis, múltiplas contrapartes com prioridade, histórico |
| `useOrderStore.test.ts` | fetch com sucesso, fetch com erro, cancelamento, setFilters, setSort toggle, clearError |
| `Badge.test.tsx` | Renderização de todos os status e lados |

---

## API (JSON Server)

O projeto usa JSON Server como mock de API REST.

**Base URL:** `http://localhost:3001`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| `GET` | `/orders` | Lista todas as ordens |
| `GET` | `/orders?_sort=createdAt&_order=desc` | Listagem ordenada |
| `GET` | `/orders/:id` | Detalhes de uma ordem |
| `POST` | `/orders` | Cria nova ordem |
| `PATCH` | `/orders/:id` | Atualiza parcialmente uma ordem |

**Modelo da ordem:**
```json
{
  "id": "00001",
  "instrument": "PETR4",
  "side": "Compra",
  "price": 38.50,
  "qty": 500,
  "remaining": 200,
  "status": "Parcial",
  "createdAt": "2024-06-10T09:00:00.000Z",
  "updatedAt": "2024-06-10T09:15:00.000Z",
  "history": [
    { "timestamp": "...", "event": "Ordem criada", "status": "Aberta" },
    { "timestamp": "...", "event": "Execução parcial — 300 unidades a R$ 38.50", "status": "Parcial" }
  ]
}
```

**Status possíveis:** `Aberta` | `Parcial` | `Executada` | `Cancelada`

---

## Decisões Técnicas

**Zustand sobre Redux/Context:** Menos boilerplate, API simples, suporte nativo a devtools e middleware. O store contém a fonte única de verdade para ordens, filtros e sort.

**Matching engine como função pura:** Facilita testes unitários sem mocks complexos. A função recebe dados e retorna resultados — sem fetch, sem setState, sem efeitos. O store orquestra a persistência após o match.

**Zod + React Hook Form:** Validação com schema tipado em TypeScript. Os erros são inferidos automaticamente, sem necessidade de definir tipos separados para erros de formulário.

**JSON Server:** Simula uma API REST completa com persistência em arquivo. O proxy do Vite (`/api → localhost:3001`) permite usar caminhos relativos no frontend, facilitando a troca por uma API real no futuro.

**Selectors fora do store:** `selectFilteredOrders` e `selectStats` são funções puras que recebem o estado. Isso evita re-renders desnecessários quando partes não relevantes do estado mudam.

---

## Autor

Desenvolvido por **gabriel949** para o desafio técnico da BASE Exchange.
