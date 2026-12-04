package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Cliente;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.CarroRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.ClienteRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.OrdemServicoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClienteService {

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private CarroRepository carroRepository;

    @Autowired
    private OrdemServicoRepository ordemServicoRepository;

    public List<Cliente> listarTodos() {
        return clienteRepository.findAll();
    }

    public Cliente buscarPorId(Long id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado com id: " + id));
    }

    public Cliente criar(Cliente cliente) {
        cliente.setId(null);
        preencher(cliente, cliente, null);
        return clienteRepository.save(cliente);
    }

    public Cliente atualizar(Long id, Cliente dadosNovos) {
        Cliente cliente = buscarPorId(id);
        preencher(cliente, dadosNovos, id);
        return clienteRepository.save(cliente);
    }

    /** Bloqueia a exclusão se o cliente tiver veículos ou ordens de serviço. */
    public void excluir(Long id) {
        buscarPorId(id);
        if (carroRepository.existsByClienteId(id)) {
            throw new IllegalArgumentException(
                    "Não é possível excluir um cliente que possui veículos cadastrados.");
        }
        if (ordemServicoRepository.existsByCarroClienteId(id)) {
            throw new IllegalArgumentException(
                    "Não é possível excluir um cliente que possui ordens de serviço vinculadas.");
        }
        clienteRepository.deleteById(id);
    }

    private void preencher(Cliente destino, Cliente origem, Long idAtual) {
        if (origem.getNome() == null || origem.getNome().isBlank()) {
            throw new IllegalArgumentException("Informe o nome do cliente.");
        }
        String cpf = origem.getCpf() == null ? "" : origem.getCpf().replaceAll("\\D", "");
        if (cpf.length() != 11) {
            throw new IllegalArgumentException("O CPF deve ter 11 dígitos.");
        }
        clienteRepository.findByCpf(cpf).ifPresent(existente -> {
            if (!existente.getId().equals(idAtual)) {
                throw new IllegalArgumentException("Já existe um cliente cadastrado com este CPF.");
            }
        });

        destino.setNome(origem.getNome().trim());
        destino.setCpf(cpf);
        destino.setTelefone(origem.getTelefone());
        destino.setEndereco(origem.getEndereco());
    }
}
