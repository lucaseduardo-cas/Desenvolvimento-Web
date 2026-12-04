package br_ueg_trindade.lucas_web2_ueg_fullstack.repository;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.OrdemServico;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrdemServicoRepository extends JpaRepository<OrdemServico, Long> {
    List<OrdemServico> findByCarroId(Long carroId);
    boolean existsByCarroId(Long carroId);
    boolean existsByCarroClienteId(Long clienteId);
    boolean existsByMecanicoId(Long usuarioId);
}
