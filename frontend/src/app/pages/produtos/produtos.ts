import {Component,OnInit,ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Produto, ProdutoService } from '../../services/produto';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-produtos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule
  ],
  templateUrl: './produtos.html',
  styleUrl: './produtos.css'
})
export class Produtos implements OnInit {
  quantidadeEstoque: { [id: number]: number } = {};

  produtos: Produto[] = [];

    colunas: string[] = [
    'id',
    'codigo',
    'descricao',
    'saldo', 
    'acoes'
  ];

  constructor(
    private produtoService: ProdutoService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  novoProduto: Produto = {
    id: 0,
    codigo: '',
    descricao: '',
    saldo: 0
  };

  cadastrarProduto(): void {

    this.produtoService.cadastrar(this.novoProduto).subscribe({

      next: () => {

        this.snackBar.open(
          'Produto cadastrado com sucesso!',
          'Fechar',
          { duration: 3000 }
        );

        this.novoProduto = {
          id: 0,
          codigo: '',
          descricao: '',
          saldo: 0
        };

        // Busca novamente a lista direto da API
        this.carregarProdutos();
      },

      error: (erro) => {

        if (erro.status === 409) {
          this.snackBar.open(
            'Já existe um produto com esse código.',
            'Fechar',
            { duration: 3000 }
          );
        } else {
          this.snackBar.open(
            'Erro ao cadastrar produto.',
            'Fechar',
            { duration: 3000 }
          );
        }

        console.error(erro);
      }

    });
  }

  carregarProdutos(): void {

    this.produtoService.listar().subscribe({

      next: (produtos) => {

        this.produtos = produtos;

        this.cdr.markForCheck();
      },

      error: (erro) => {
        console.error(
          'Erro ao carregar produtos:',
          erro
        );
      }

    });
  }

  adicionarEstoque(produto: Produto): void {
    const quantidade = this.quantidadeEstoque[produto.id];

    if (!quantidade || quantidade <= 0) {
      this.snackBar.open(
        'Informe uma quantidade válida.',
        'Fechar',
        { duration: 3000 }
      );

      return;
    }

    this.produtoService
      .adicionarEstoque(produto.id, quantidade)
      .subscribe({

        next: (produtoAtualizado) => {
          produto.saldo = produtoAtualizado.saldo;

          this.quantidadeEstoque[produto.id] = 0;

          this.snackBar.open(
            'Estoque atualizado com sucesso!',
            'Fechar',
            { duration: 3000 }
          );

          this.cdr.markForCheck();
        },

        error: (erro) => {
          this.snackBar.open(
            'Erro ao atualizar estoque.',
            'Fechar',
            { duration: 3000 }
          );

          console.error(erro);
        }

      });
  }
  }