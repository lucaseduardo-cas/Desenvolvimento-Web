import type { Cliente } from "./Cliente";

export interface Carro {
  id: number;
  marca: string;
  modelo: string;
  ano: number;
  placa: string;
  cliente: Cliente;
}
