import { type FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Carro } from "../types/Carro";
import type { Cliente } from "../types/Cliente";
import type { MembroEquipe } from "../types/Usuario";
import { STATUS_OS, type OrdemServico, type StatusOS } from "../types/OrdemServico";
import { formatarMoeda, hojeISO } from "../utils/formato";
import type { ItemServico } from "../types/ItemServico";
import {
  type AlteracoesItens,
  type LinhaItem,
  buscarItensDaOrdem,
  calcularAlteracoes,
  linhaPreenchida,
  subtotalLinha,
} from "../services/itensServico";
import Botao from "./Botao";

const campo =
  "w-full rounded-md border border-gray-300 px-3 py-2 focus:border-blue-500 focus:outline-none disabled:bg-gray-100";
const rotulo = "mb-1 block text-sm font-medium text-gray-700";

let contadorLinhas = 0;
/** Cria uma linha do formulário (vazia ou a partir de um item já salvo) */
function novaLinha(item?: ItemServico): LinhaItem {
  return {
    chave: `linha-${contadorLinhas++}`,
    id: item?.id,
    descricao: item?.descricao ?? "",
    quantidade: String(item?.quantidade ?? 1),
    valorUnitario: item ? String(item.valorUnitario) : "",
  };
}

export interface DadosOrdem {
  dataAbertura: string;
  descricaoProblema: string;
  status: StatusOS;
  carro: { id: number };
  mecanico: { id: number };
}

interface OrdemServicoFormProps {
  clientes: Cliente[];
  carros: Carro[];
  equipe: MembroEquipe[];
  ordemEditando?: OrdemServico | null;
  /** Recebe os dados da OS e as alterações nos itens (novos, alterados, removidos) */
  onEnviar: (dados: DadosOrdem, itens: AlteracoesItens) => Promise<boolean>;
  onCancelar?: () => void;
}

export default function OrdemServicoForm({
  clientes,
  carros,
  equipe,
  ordemEditando,
  onEnviar,
  onCancelar,
}: OrdemServicoFormProps) {
  const [clienteId, setClienteId] = useState(ordemEditando ? String(ordemEditando.carro.cliente.id) : "");
  const [carroId, setCarroId] = useState(ordemEditando ? String(ordemEditando.carro.id) : "");
  const [mecanicoId, setMecanicoId] = useState(
    ordemEditando?.mecanico ? String(ordemEditando.mecanico.id) : ""
  );
  const [dataAbertura, setDataAbertura] = useState(ordemEditando?.dataAbertura ?? hojeISO());
  const [status, setStatus] = useState<StatusOS>(ordemEditando?.status ?? "ABERTA");
  const [descricaoProblema, setDescricaoProblema] = useState(ordemEditando?.descricaoProblema ?? "");

  // ---------- Serviços e peças (linhas dinâmicas) ----------
  const [linhas, setLinhas] = useState<LinhaItem[]>(() => [novaLinha()]);
  const [originais, setOriginais] = useState<ItemServico[]>([]);
  const [carregandoItens, setCarregandoItens] = useState(!!ordemEditando);

  // Na edição, carrega os itens atuais da OS para dentro do formulário
  useEffect(() => {
    if (!ordemEditando) return;
    buscarItensDaOrdem(ordemEditando.id)
      .then((itens) => {
        setOriginais(itens);
        setLinhas(itens.length ? itens.map((i) => novaLinha(i)) : [novaLinha()]);
      })
      .finally(() => setCarregandoItens(false));
  }, [ordemEditando]);

  function alterarLinha(chave: string, campo: "descricao" | "quantidade" | "valorUnitario", valor: string) {
    setLinhas((atual) => atual.map((l) => (l.chave === chave ? { ...l, [campo]: valor } : l)));
  }
  function removerLinha(chave: string) {
    setLinhas((atual) => {
      const restantes = atual.filter((l) => l.chave !== chave);
      return restantes.length ? restantes : [novaLinha()];
    });
  }
  const totalEstimado = linhas.filter(linhaPreenchida).reduce((soma, l) => soma + subtotalLinha(l), 0);

  // Veículos filtrados pelo cliente escolhido
  const veiculosDoCliente = carros.filter((c) => String(c.cliente.id) === clienteId);

  function trocarCliente(id: string) {
    setClienteId(id);
    const doCliente = carros.filter((c) => String(c.cliente.id) === id);
    // se o cliente tem um único veículo, já seleciona
    setCarroId(doCliente.length === 1 ? String(doCliente[0].id) : "");
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const salvou = await onEnviar(
      {
        dataAbertura,
        descricaoProblema,
        status,
        carro: { id: Number(carroId) },
        mecanico: { id: Number(mecanicoId) },
      },
      calcularAlteracoes(linhas, originais)
    );
    if (salvou && !ordemEditando) {
      setClienteId("");
      setCarroId("");
      setMecanicoId("");
      setDataAbertura(hojeISO());
      setStatus("ABERTA");
      setDescricaoProblema("");
      setLinhas([novaLinha()]);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 rounded-lg bg-white p-4 shadow">
      <h2 className="mb-3 font-semibold text-gray-800">
        {ordemEditando ? `Editando OS #${ordemEditando.id}` : "Abrir nova ordem de serviço"}
      </h2>

      <div className="grid gap-3 md:grid-cols-3">
        <div>
          <label className={rotulo} htmlFor="os-cliente">1. Cliente</label>
          <select id="os-cliente" className={campo} value={clienteId} onChange={(e) => trocarCliente(e.target.value)} required>
            <option value="">Selecione o cliente...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={rotulo} htmlFor="os-veiculo">2. Veículo</label>
          <select
            id="os-veiculo"
            className={campo}
            value={carroId}
            onChange={(e) => setCarroId(e.target.value)}
            disabled={!clienteId || veiculosDoCliente.length === 0}
            required
          >
            <option value="">
              {!clienteId ? "Escolha o cliente primeiro" : veiculosDoCliente.length === 0 ? "Cliente sem veículos" : "Selecione o veículo..."}
            </option>
            {veiculosDoCliente.map((v) => (
              <option key={v.id} value={v.id}>{v.marca} {v.modelo} - {v.placa}</option>
            ))}
          </select>
          {clienteId && veiculosDoCliente.length === 0 && (
            <p className="mt-1 text-xs text-amber-700">
              Cadastre um veículo em <Link to="/clientes" className="underline">Clientes e Veículos</Link>.
            </p>
          )}
        </div>
        <div>
          <label className={rotulo} htmlFor="os-mecanico">3. Mecânico responsável</label>
          <select id="os-mecanico" className={campo} value={mecanicoId} onChange={(e) => setMecanicoId(e.target.value)} required>
            <option value="">Selecione o responsável...</option>
            {equipe.map((m) => (
              <option key={m.id} value={m.id}>{m.nome} ({m.cargo ?? "sem cargo"})</option>
            ))}
          </select>
        </div>
        <div>
          <label className={rotulo} htmlFor="os-data">Data de abertura</label>
          <input id="os-data" type="date" className={campo} value={dataAbertura} onChange={(e) => setDataAbertura(e.target.value)} required />
        </div>
        <div>
          <label className={rotulo} htmlFor="os-status">Status</label>
          <select id="os-status" className={campo} value={status} onChange={(e) => setStatus(e.target.value as StatusOS)}>
            {STATUS_OS.map((s) => (
              <option key={s.valor} value={s.valor}>{s.rotulo}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <label className={rotulo} htmlFor="os-descricao">Descrição do problema</label>
          <textarea
            id="os-descricao"
            className={campo}
            rows={2}
            value={descricaoProblema}
            onChange={(e) => setDescricaoProblema(e.target.value)}
            placeholder="Ex.: barulho na suspensão dianteira"
            required
          />
        </div>
      </div>

      {/* ---------- Serviços e Peças ---------- */}
      <fieldset className="mt-4 rounded-md border border-gray-200 p-3" aria-label="Serviços e Peças">
        <legend className="px-1 text-sm font-semibold text-gray-700">Serviços e Peças</legend>

        {carregandoItens ? (
          <p className="text-sm text-gray-500">Carregando itens da OS...</p>
        ) : (
          <>
            <div className="hidden px-1 text-xs font-semibold uppercase text-gray-500 md:grid md:grid-cols-12 md:gap-2">
              <span className="md:col-span-6">Descrição do serviço ou peça</span>
              <span className="md:col-span-1">Qtd.</span>
              <span className="md:col-span-2">Valor (R$)</span>
              <span className="md:col-span-2 text-right">Subtotal</span>
              <span className="md:col-span-1"></span>
            </div>

            <ul className="space-y-2">
              {linhas.map((l, i) => {
                const obrigatoria = linhaPreenchida(l);
                return (
                  <li key={l.chave} className="grid grid-cols-12 items-center gap-2" data-linha={i}>
                    <input
                      className={`${campo} col-span-12 md:col-span-6`}
                      value={l.descricao}
                      onChange={(e) => alterarLinha(l.chave, "descricao", e.target.value)}
                      placeholder="Descrição do serviço ou peça"
                      aria-label={`Descrição do serviço ou peça ${i + 1}`}
                      required={obrigatoria}
                    />
                    <input
                      className={`${campo} col-span-3 md:col-span-1`}
                      type="number"
                      min={1}
                      value={l.quantidade}
                      onChange={(e) => alterarLinha(l.chave, "quantidade", e.target.value)}
                      aria-label={`Qtd. ${i + 1}`}
                      required={obrigatoria}
                    />
                    <input
                      className={`${campo} col-span-4 md:col-span-2`}
                      type="number"
                      min={0}
                      step="0.01"
                      value={l.valorUnitario}
                      onChange={(e) => alterarLinha(l.chave, "valorUnitario", e.target.value)}
                      placeholder="0,00"
                      aria-label={`Valor (R$) ${i + 1}`}
                      required={obrigatoria}
                    />
                    <span className="col-span-3 text-right text-sm font-medium text-gray-700 md:col-span-2">
                      {formatarMoeda(subtotalLinha(l))}
                    </span>
                    <button
                      type="button"
                      onClick={() => removerLinha(l.chave)}
                      className="col-span-2 cursor-pointer rounded-md px-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50 md:col-span-1"
                      aria-label={`Remover linha ${i + 1}`}
                      title="Remover linha"
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ul>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setLinhas((atual) => [...atual, novaLinha()])}
                className="cursor-pointer rounded-md border border-dashed border-blue-400 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50"
              >
                + Adicionar serviço / peça
              </button>
              <p className="text-right" aria-live="polite">
                <span className="text-sm text-gray-600">Valor Total estimado: </span>
                <strong className="text-xl text-green-700" data-total-estimado>{formatarMoeda(totalEstimado)}</strong>
              </p>
            </div>
          </>
        )}
      </fieldset>

      <div className="mt-4 flex gap-2">
        <Botao type="submit" disabled={carregandoItens}>{ordemEditando ? "Salvar alterações" : "Abrir OS"}</Botao>
        {ordemEditando && (
          <Botao type="button" variante="neutro" onClick={onCancelar}>Cancelar</Botao>
        )}
      </div>
    </form>
  );
}
