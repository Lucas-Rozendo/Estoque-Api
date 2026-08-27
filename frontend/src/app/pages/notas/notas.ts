import {
  Component,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  NotaFiscal,
  NovaNota,
  NotaService
} from '../../services/nota';

import {
  Produto,
  ProdutoService
} from '../../services/produto';

import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';


@Component({
  selector: 'app-notas',

  standalone: true,

  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],

  templateUrl: './notas.html',
  styleUrl: './notas.css'
})


export class Notas implements OnInit {

  notas: NotaFiscal[] = [];

  produtos: Produto[] = [];

  novaNota: NovaNota = {
    itens: []
  };


  produtoSelecionadoId: number = 0;

  quantidadeSelecionada: number = 1;

  processandoNotaId: number | null = null;

  mensagemErro: string = '';



  notaParaImprimir: NotaFiscal | null = null;


  constructor(
    private notaService: NotaService,
    private produtoService: ProdutoService,
    private cdr: ChangeDetectorRef
  ) {}


  ngOnInit(): void {

    this.carregarNotas();
    this.carregarProdutos();
  }



  carregarNotas(): void {

    this.notaService.listar().subscribe({

      next: (notas) => {

        this.notas = notas;

        this.cdr.markForCheck();
      },

      error: (erro) => {

        console.error(
          'Erro ao carregar notas:',
          erro
        );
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



  adicionarItem(): void {

    if (this.produtoSelecionadoId <= 0) {
      return;
    }

    if (this.quantidadeSelecionada <= 0) {
      return;
    }


    this.novaNota.itens.push({

      produtoId:
        this.produtoSelecionadoId,

      quantidade:
        this.quantidadeSelecionada

    });


    this.produtoSelecionadoId = 0;

    this.quantidadeSelecionada = 1;
  }




  cadastrarNota(): void {

    if (this.novaNota.itens.length === 0) {
      return;
    }


    this.notaService
      .cadastrar(this.novaNota)
      .subscribe({

        next: () => {


          this.novaNota = {
            itens: []
          };


          this.carregarNotas();

          this.cdr.markForCheck();
        },

        error: (erro) => {

          console.error(
            'Erro ao cadastrar nota:',
            erro
          );

          this.mensagemErro =
            'Não foi possível cadastrar a nota.';

          this.cdr.markForCheck();
        }

      });
  }



  imprimirNota(
    nota: NotaFiscal
  ): void {

    if (nota.status !== 'Aberta') {
      return;
    }


    this.processandoNotaId = nota.id;

    this.mensagemErro = '';


    this.notaService
      .imprimir(nota.id)
      .subscribe({

        next: (notaAtualizada) => {

          this.processandoNotaId = null;



          this.imprimirDocumento(
            notaAtualizada
          );


          this.carregarNotas();

          this.carregarProdutos();

          this.cdr.markForCheck();
        },


        error: (erro) => {

          this.processandoNotaId = null;


          if (erro.status === 503) {

            this.mensagemErro =
              'Serviço de estoque indisponível. Tente novamente.';

          }

          else if (erro.status === 400) {

            this.mensagemErro =
              'Não foi possível processar a nota. Verifique o estoque disponível.';

          }

          else {

            this.mensagemErro =
              'Não foi possível imprimir a nota.';

          }



          this.carregarNotas();

          this.carregarProdutos();

          this.cdr.markForCheck();
        }

      });
  }


  imprimirDocumento(
    nota: NotaFiscal
  ): void {

    this.notaParaImprimir = nota;



    this.cdr.detectChanges();


    setTimeout(() => {


      window.print();

    }, 200);
  }



  reimprimirNota(
    nota: NotaFiscal
  ): void {


    this.imprimirDocumento(nota);
  }

}