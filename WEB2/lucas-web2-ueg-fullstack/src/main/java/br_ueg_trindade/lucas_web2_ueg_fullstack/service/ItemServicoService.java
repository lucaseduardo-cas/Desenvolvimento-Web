package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.ItemServico;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.OrdemServico;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.ItemServicoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.OrdemServicoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ItemServicoService {

    @Autowired
    private ItemServicoRepository itemServicoRepository;

    @Autowired
    private OrdemServicoRepository ordemServicoRepository;

    public List<ItemServico> listar(Long ordemServicoId) {
        return ordemServicoId == null
                ? itemServicoRepository.findAll()
                : itemServicoRepository.findByOrdemServicoId(ordemServicoId);
    }

    public ItemServico buscarPorId(Long id) {
        return itemServicoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Item de serviço não encontrado com id: " + id));
    }

    @Transactional
    public ItemServico criar(ItemServico item) {
        item.setId(null);
        validar(item);
        item.setOrdemServico(buscarOrdem(item.getOrdemServico()));
        ItemServico salvo = itemServicoRepository.save(item);
        recalcularTotal(salvo.getOrdemServico().getId());
        return salvo;
    }

    @Transactional
    public ItemServico atualizar(Long id, ItemServico dadosNovos) {
        validar(dadosNovos);
        ItemServico item = buscarPorId(id);
        Long ordemAnteriorId = item.getOrdemServico().getId();

        item.setDescricao(dadosNovos.getDescricao());
        item.setQuantidade(dadosNovos.getQuantidade());
        item.setValorUnitario(dadosNovos.getValorUnitario());
        item.setOrdemServico(buscarOrdem(dadosNovos.getOrdemServico()));
        ItemServico salvo = itemServicoRepository.save(item);

        // se o item mudou de OS, as duas precisam ter o total recalculado
        recalcularTotal(salvo.getOrdemServico().getId());
        if (!ordemAnteriorId.equals(salvo.getOrdemServico().getId())) {
            recalcularTotal(ordemAnteriorId);
        }
        return salvo;
    }

    @Transactional
    public void excluir(Long id) {
        ItemServico item = buscarPorId(id);
        Long ordemId = item.getOrdemServico().getId();
        itemServicoRepository.delete(item);
        itemServicoRepository.flush();
        recalcularTotal(ordemId);
    }

    /** Regra de negócio: valorTotal da OS = soma de (quantidade * valorUnitario) dos itens. */
    @Transactional
    public OrdemServico recalcularTotal(Long ordemServicoId) {
        OrdemServico os = ordemServicoRepository.findById(ordemServicoId)
                .orElseThrow(() -> new IllegalArgumentException("Ordem de serviço não encontrada."));

        BigDecimal total = itemServicoRepository.findByOrdemServicoId(ordemServicoId).stream()
                .map(i -> i.getValorUnitario().multiply(BigDecimal.valueOf(i.getQuantidade())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        os.setValorTotal(total);
        return ordemServicoRepository.save(os);
    }

    private OrdemServico buscarOrdem(OrdemServico ref) {
        if (ref == null || ref.getId() == null) {
            throw new IllegalArgumentException("Informe a ordem de serviço do item.");
        }
        return ordemServicoRepository.findById(ref.getId())
                .orElseThrow(() -> new IllegalArgumentException("Ordem de serviço não encontrada."));
    }

    private void validar(ItemServico item) {
        if (item.getQuantidade() == null || item.getQuantidade() <= 0) {
            throw new IllegalArgumentException("A quantidade deve ser maior que zero.");
        }
        if (item.getValorUnitario() == null || item.getValorUnitario().signum() < 0) {
            throw new IllegalArgumentException("O valor unitário não pode ser negativo.");
        }
    }
}
