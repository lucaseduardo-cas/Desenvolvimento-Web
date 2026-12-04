package br_ueg_trindade.lucas_web2_ueg_fullstack.repository;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.ItemServico;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ItemServicoRepository extends JpaRepository<ItemServico, Long> {
    List<ItemServico> findByOrdemServicoId(Long ordemServicoId);
}
