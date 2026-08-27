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
