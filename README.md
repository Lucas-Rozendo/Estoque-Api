# Korp Teste - Sistema de Emissão de Notas Fiscais

Projeto desenvolvido para o teste técnico da Korp.

A aplicação permite o cadastro de produtos, controle de estoque, criação de notas fiscais, processamento de impressão e tratamento de falhas entre microsserviços.

## Arquitetura

A solução foi dividida em três partes:

- `frontend`: aplicação Angular responsável pela interface.
- `EstoqueApi`: microsserviço responsável pelos produtos e controle de saldo.
- `FaturamentoApi`: microsserviço responsável pelas notas fiscais.

A comunicação entre o serviço de faturamento e o serviço de estoque é realizada através de requisições HTTP.

Cada microsserviço possui seu próprio banco SQLite.

## Tecnologias utilizadas

### Frontend

- Angular
- TypeScript
- RxJS
- Angular Material
- CSS

### Backend

- C#
- ASP.NET Core Web API
- Minimal APIs
- Entity Framework Core
- LINQ
- SQLite

## Funcionalidades

### Produtos

- Cadastro de produtos
- Código obrigatório e único
- Descrição
- Saldo em estoque
- Entrada de novas unidades no estoque

### Notas Fiscais

- Criação de notas fiscais
- Numeração sequencial
- Status inicial `Aberta`
- Inclusão de múltiplos produtos
- Definição da quantidade de cada item
- Processamento e impressão da nota
- Atualização automática do estoque
- Alteração do status para `Fechada`
- Segunda via de notas já processadas

## Tratamento de estoque

Durante o processamento da nota, todos os itens são enviados ao serviço de estoque.

O estoque valida os produtos e as quantidades antes de realizar a baixa.

Caso algum produto não possua saldo suficiente, a operação é interrompida e nenhum item da nota tem seu estoque alterado.

## Tratamento de falhas

Foi implementado um cenário de falha entre os microsserviços.

Caso o `EstoqueApi` esteja indisponível durante o processamento de uma nota, o `FaturamentoApi` trata a falha de comunicação e retorna um erro HTTP `503`.

O frontend informa ao usuário que o serviço de estoque está temporariamente indisponível e a nota permanece com status `Aberta`, permitindo uma nova tentativa após a recuperação do serviço.

## Banco de dados

Foram utilizados dois bancos SQLite:

- `EstoqueApi/estoque.db`
- `FaturamentoApi/faturamento.db`

Os bancos já estão incluídos no projeto e estão estruturados através das migrations do Entity Framework Core.

Caso seja necessário recriar os bancos, execute em cada API:

```bash
dotnet ef database update
```

## Como executar o projeto

### 1. Executar o EstoqueApi

Abra um terminal na pasta:

```bash
cd EstoqueApi
```

Execute:

```bash
dotnet run
```

### 2. Executar o FaturamentoApi

Abra outro terminal na pasta:

```bash
cd FaturamentoApi
```

Execute:

```bash
dotnet run
```

### 3. Executar o frontend

Abra outro terminal na pasta:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Depois execute:

```bash
ng serve
```

A aplicação ficará disponível em:

```text
http://localhost:4200
```

## Fluxo principal de utilização

1. Acesse a tela de produtos.
2. Cadastre um produto informando código, descrição e saldo.
3. Acesse a tela de notas fiscais.
4. Selecione um ou mais produtos.
5. Informe a quantidade de cada produto.
6. Crie a nota fiscal.
7. A nota será criada com status `Aberta`.
8. Clique em `Imprimir Nota`.
9. O sistema irá processar os itens e atualizar o estoque.
10. A nota será alterada para o status `Fechada`.
11. A tela de impressão será aberta.

## Segunda via

Após uma nota ser processada e fechada, é possível utilizar a opção de segunda via.

A segunda via apenas gera novamente a impressão da nota e não realiza uma nova baixa no estoque.

## Teste de falha entre microsserviços

Para testar o cenário de falha:

1. Execute o frontend.
2. Execute o `FaturamentoApi`.
3. Execute o `EstoqueApi`.
4. Crie uma nota fiscal e mantenha-a com status `Aberta`.
5. Interrompa o `EstoqueApi`.
6. Tente imprimir a nota.

O sistema deverá:

- Informar que o serviço de estoque está indisponível.
- Manter a nota com status `Aberta`.
- Não concluir a baixa dos produtos.

Depois:

1. Inicie novamente o `EstoqueApi`.
2. Tente imprimir a nota novamente.

A operação deverá ser concluída normalmente.

## Organização do projeto

```text
Korp_Teste_LucasRozendo
├── EstoqueApi
├── FaturamentoApi
├── frontend
├── .gitignore
└── README.md
```

## Autor

Lucas Rozendo
