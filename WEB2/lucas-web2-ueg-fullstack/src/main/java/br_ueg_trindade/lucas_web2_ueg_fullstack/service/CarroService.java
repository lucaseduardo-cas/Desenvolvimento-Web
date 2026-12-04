package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Carro;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Cliente;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.CarroRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.ClienteRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.OrdemServicoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CarroService {

    @Autowired
    private CarroRepository carroRepository;

    @Autowired
    private OrdemServicoRepository ordemServicoRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    public List<Carro> listarTodos() {
        return carroRepository.findAll();
    }

    public List<Carro> listarPorCliente(Long clienteId) {
        return carroRepository.findByClienteId(clienteId);
    }

    public Carro buscarPorId(Long id) {
        return carroRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Veículo não encontrado com id: " + id));
    }

    public Carro criar(Carro carro) {
        carro.setId(null);
        String placaFormatada = formatarPlaca(carro.getPlaca());
        Optional<Carro> existente = carroRepository.findByPlaca(placaFormatada);
        if (existente.isPresent()) {
            throw new IllegalArgumentException("Já existe um veículo cadastrado com a placa: " + placaFormatada);
        }
        carro.setPlaca(placaFormatada);
        carro.setCliente(buscarCliente(carro.getCliente()));
        return carroRepository.save(carro);
    }

    public Carro atualizar(Long id, Carro dadosNovos) {
        Carro carro = buscarPorId(id);
        String placaFormatada = formatarPlaca(dadosNovos.getPlaca());

        Optional<Carro> existente = carroRepository.findByPlaca(placaFormatada);
        if (existente.isPresent() && !existente.get().getId().equals(id)) {
            throw new IllegalArgumentException("A placa informada já pertence a outro veículo.");
        }

        carro.setMarca(dadosNovos.getMarca());
        carro.setModelo(dadosNovos.getModelo());
        carro.setAno(dadosNovos.getAno());
        carro.setPlaca(placaFormatada);
        carro.setCliente(buscarCliente(dadosNovos.getCliente()));
        return carroRepository.save(carro);
    }

    public void excluir(Long id) {
        if (ordemServicoRepository.existsByCarroId(id)) {
            throw new IllegalArgumentException(
                    "Não é possível excluir um veículo que possui ordens de serviço vinculadas.");
        }
        carroRepository.deleteById(id);
    }

    private String formatarPlaca(String placa) {
        if (placa == null || placa.isBlank()) {
            throw new IllegalArgumentException("Informe a placa do veículo.");
        }
        return placa.trim().toUpperCase();
    }

    /** Todo veículo precisa pertencer a um cliente existente. */
    private Cliente buscarCliente(Cliente ref) {
        if (ref == null || ref.getId() == null) {
            throw new IllegalArgumentException("Informe o cliente (dono) do veículo.");
        }
        return clienteRepository.findById(ref.getId())
                .orElseThrow(() -> new IllegalArgumentException("Cliente não encontrado."));
    }
}
