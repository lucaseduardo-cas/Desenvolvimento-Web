package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Carro;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.OrdemServico;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Usuario;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.CarroRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.ItemServicoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.OrdemServicoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
public class OrdemServicoService {

    public static final Set<String> STATUS_VALIDOS = Set.of("ABERTA", "EM_ANDAMENTO", "CONCLUIDA");

    @Autowired
    private OrdemServicoRepository ordemServicoRepository;

    @Autowired
    private ItemServicoRepository itemServicoRepository;

    @Autowired
    private CarroRepository carroRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public List<OrdemServico> listarTodas() {
        return ordemServicoRepository.findAll();
    }

    public OrdemServico buscarPorId(Long id) {
        return ordemServicoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ordem de serviço não encontrada com id: " + id));
    }

    public OrdemServico criar(OrdemServico os) {
        os.setId(null);
        preencherDados(os, os);
        os.setValorTotal(BigDecimal.ZERO); // o total só muda via itens (ItemServicoService)
        return ordemServicoRepository.save(os);
    }

    public OrdemServico atualizar(Long id, OrdemServico dadosNovos) {
        OrdemServico os = buscarPorId(id);
        preencherDados(os, dadosNovos); // valorTotal não é alterado aqui
        return ordemServicoRepository.save(os);
    }

    /** Exclui primeiro os itens vinculados e depois a OS. */
    @Transactional
    public void excluir(Long id) {
        OrdemServico os = buscarPorId(id);
        itemServicoRepository.deleteAll(itemServicoRepository.findByOrdemServicoId(id));
        ordemServicoRepository.delete(os);
    }

    private void preencherDados(OrdemServico destino, OrdemServico origem) {
        String status = origem.getStatus() == null || origem.getStatus().isBlank()
                ? "ABERTA"
                : origem.getStatus().trim().toUpperCase();
        if (!STATUS_VALIDOS.contains(status)) {
            throw new IllegalArgumentException("Status inválido: " + status + ". Use ABERTA, EM_ANDAMENTO ou CONCLUIDA.");
        }
        if (origem.getCarro() == null || origem.getCarro().getId() == null) {
            throw new IllegalArgumentException("Informe o veículo da ordem de serviço.");
        }
        Carro carro = carroRepository.findById(origem.getCarro().getId())
                .orElseThrow(() -> new IllegalArgumentException("Veículo não encontrado."));

        if (origem.getMecanico() == null || origem.getMecanico().getId() == null) {
            throw new IllegalArgumentException("Informe o mecânico responsável pela ordem de serviço.");
        }
        Usuario mecanico = usuarioRepository.findById(origem.getMecanico().getId())
                .orElseThrow(() -> new IllegalArgumentException("Mecânico responsável não encontrado."));

        destino.setStatus(status);
        destino.setCarro(carro);
        destino.setMecanico(mecanico);
        destino.setDescricaoProblema(origem.getDescricaoProblema());
        destino.setDataAbertura(origem.getDataAbertura() != null ? origem.getDataAbertura() : LocalDate.now());
    }
}
