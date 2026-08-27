import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ItemNotaFiscal {
  id: number;
  notaFiscalId: number;
  produtoId: number;
  quantidade: number;
}

export interface NotaFiscal {
  id: number;
  numero: number;
  status: string;
  dataCriacao: string;
  itens: ItemNotaFiscal[];
}

export interface NovaNota {
  itens: {
    produtoId: number;
    quantidade: number;
  }[];
}

@Injectable({
  providedIn: 'root'
})
export class NotaService {

    private apiUrl = 'http://localhost:5066/api/notas';

    constructor(private http: HttpClient) {}

    listar(): Observable<NotaFiscal[]> {
        return this.http.get<NotaFiscal[]>(this.apiUrl);
    }

    cadastrar(nota: NovaNota): Observable<NotaFiscal> {
        return this.http.post<NotaFiscal>(this.apiUrl, nota);
        }
    imprimir(id: number): Observable<NotaFiscal> {
        return this.http.post<NotaFiscal>(
        `${this.apiUrl}/${id}/imprimir`,
        {}
        );
    }
}