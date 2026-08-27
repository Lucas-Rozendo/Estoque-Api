using FaturamentoApi.Data;
using FaturamentoApi.Models;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Json;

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

builder.Services.AddHttpClient();

var app = builder.Build();

app.UseCors("Angular");

app.MapGet("/", () =>
{
    return "API de Faturamento funcionando!";
});


app.MapGet("/api/notas", async (AppDbContext context) =>
{
    var notas = await context.NotasFiscais
        .Include(n => n.Itens)
        .OrderBy(n => n.Numero)
        .ToListAsync();

    return Results.Ok(notas);
});


app.MapGet("/api/notas/{id}", async (int id, AppDbContext context) =>
{
    var nota = await context.NotasFiscais
        .Include(n => n.Itens)
        .FirstOrDefaultAsync(n => n.Id == id);

    if (nota is null)
    {
        return Results.NotFound("Nota fiscal não encontrada.");
    }

    return Results.Ok(nota);
});


app.MapPost("/api/notas/{id}/imprimir", async (
    int id,
    AppDbContext context,
    IHttpClientFactory httpClientFactory) =>
{
    var nota = await context.NotasFiscais
        .Include(n => n.Itens)
        .FirstOrDefaultAsync(n => n.Id == id);

    if (nota is null)
    {
        return Results.NotFound(
            "Nota fiscal não encontrada."
        );
    }

    if (nota.Status != "Aberta")
    {
        return Results.BadRequest(
            "Somente notas abertas podem ser impressas."
        );
    }

    try
    {
        var httpClient = httpClientFactory.CreateClient();

        var itensEstoque = nota.Itens.Select(item => new
        {
            produtoId = item.ProdutoId,
            quantidade = item.Quantidade
        }).ToList();

        var respostaEstoque = await httpClient.PostAsJsonAsync(
            "http://localhost:5059/api/produtos/baixar-lote",
            itensEstoque
        );

        if (!respostaEstoque.IsSuccessStatusCode)
        {
            var mensagem = await respostaEstoque
                .Content
                .ReadAsStringAsync();

            return Results.BadRequest(mensagem);
        }

        nota.Status = "Fechada";

        await context.SaveChangesAsync();

        return Results.Ok(nota);
    }
    catch (HttpRequestException)
    {
        return Results.Problem(
            "O serviço de estoque está temporariamente indisponível.",
            statusCode: 503
        );
    }
});


app.MapPost("/api/notas", async (NotaFiscal nota, AppDbContext context) =>
{
    var ultimaNota = await context.NotasFiscais
        .OrderByDescending(n => n.Numero)
        .FirstOrDefaultAsync();

    nota.Numero = ultimaNota is null
        ? 1
        : ultimaNota.Numero + 1;

    nota.Status = "Aberta";
    nota.DataCriacao = DateTime.Now;

    context.NotasFiscais.Add(nota);

    await context.SaveChangesAsync();

    return Results.Created($"/api/notas/{nota.Id}", nota);
});

app.Run();