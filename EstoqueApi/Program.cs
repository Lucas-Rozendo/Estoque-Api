using EstoqueApi.Data;
using EstoqueApi.Models;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddCors(options =>
{
    options.AddPolicy("Angular", policy =>
    {
        policy
            .WithOrigins("http://localhost:4200")
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});


builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);


var app = builder.Build();

app.UseCors("Angular");


app.MapGet("/api/produtos", async (AppDbContext context) =>
{
    var produtos = await context.Produtos.ToListAsync();

    return Results.Ok(produtos);
});


app.MapPost("/api/produtos", async (
    Produto produto,
    AppDbContext context) =>
{
    if (string.IsNullOrWhiteSpace(produto.Codigo))
    {
        return Results.BadRequest("O código é obrigatório.");
    }

    if (string.IsNullOrWhiteSpace(produto.Descricao))
    {
        return Results.BadRequest("A descrição é obrigatória.");
    }

    if (produto.Saldo < 0)
    {
        return Results.BadRequest("O saldo não pode ser negativo.");
    }

    produto.Codigo = produto.Codigo
        .Trim()
        .ToUpper();

    produto.Descricao = produto.Descricao.Trim();

    var codigoJaExiste = await context.Produtos
        .AnyAsync(p => p.Codigo == produto.Codigo);

    if (codigoJaExiste)
    {
        return Results.Conflict(
            "Já existe um produto cadastrado com esse código."
        );
    }

    context.Produtos.Add(produto);

    await context.SaveChangesAsync();

    return Results.Created(
        $"/api/produtos/{produto.Id}",
        produto
    );
});

app.MapGet("/api/produtos/{id}", async (int id, AppDbContext context) =>
{
    var produto = await context.Produtos.FindAsync(id);

    if (produto is null)
    {
        return Results.NotFound("Produto não encontrado.");
    }

    return Results.Ok(produto);
});


app.MapPut("/api/produtos/{id}/baixar-estoque", async (
    int id,
    int quantidade,
    AppDbContext context) =>
{
    var produto = await context.Produtos.FindAsync(id);

    if (produto is null)
    {
        return Results.NotFound("Produto não encontrado.");
    }

    if (quantidade <= 0)
    {
        return Results.BadRequest("A quantidade deve ser maior que zero.");
    }

    if (produto.Saldo < quantidade)
    {
        return Results.BadRequest("Saldo insuficiente.");
    }

    produto.Saldo -= quantidade;

    await context.SaveChangesAsync();

    return Results.Ok(produto);
});

app.MapPut("/api/produtos/{id}/adicionar-estoque", async (
    int id,
    int quantidade,
    AppDbContext context) =>
{
    var produto = await context.Produtos.FindAsync(id);

    if (produto is null)
    {
        return Results.NotFound(
            "Produto não encontrado."
        );
    }

    if (quantidade <= 0)
    {
        return Results.BadRequest(
            "A quantidade deve ser maior que zero."
        );
    }

    produto.Saldo += quantidade;

    await context.SaveChangesAsync();

    return Results.Ok(produto);
});

app.MapPost("/api/produtos/baixar-lote", async (
    List<BaixaEstoqueItem> itens,
    AppDbContext context) =>
{
    if (itens.Count == 0)
    {
        return Results.BadRequest(
            "A lista de produtos não pode estar vazia."
        );
    }


    var itensAgrupados = itens
        .GroupBy(i => i.ProdutoId)
        .Select(grupo => new BaixaEstoqueItem
        {
            ProdutoId = grupo.Key,
            Quantidade = grupo.Sum(i => i.Quantidade)
        })
        .ToList();

    if (itensAgrupados.Any(i => i.Quantidade <= 0))
    {
        return Results.BadRequest(
            "Todas as quantidades devem ser maiores que zero."
        );
    }

    var idsProdutos = itensAgrupados
        .Select(i => i.ProdutoId)
        .ToList();

    var produtos = await context.Produtos
        .Where(p => idsProdutos.Contains(p.Id))
        .ToListAsync();

    foreach (var item in itensAgrupados)
    {
        var produto = produtos
            .FirstOrDefault(p => p.Id == item.ProdutoId);

        if (produto is null)
        {
            return Results.BadRequest(
                $"Produto de ID {item.ProdutoId} não encontrado."
            );
        }

        if (produto.Saldo < item.Quantidade)
        {
            return Results.BadRequest(
                $"Estoque insuficiente para o produto {produto.Descricao}. " +
                $"Disponível: {produto.Saldo}. " +
                $"Solicitado: {item.Quantidade}."
            );
        }
    }


    foreach (var item in itensAgrupados)
    {
        var produto = produtos
            .First(p => p.Id == item.ProdutoId);

        produto.Saldo -= item.Quantidade;
    }

    await context.SaveChangesAsync();

    return Results.Ok(new
    {
        mensagem = "Estoque baixado com sucesso."
    });
});

app.Run();

