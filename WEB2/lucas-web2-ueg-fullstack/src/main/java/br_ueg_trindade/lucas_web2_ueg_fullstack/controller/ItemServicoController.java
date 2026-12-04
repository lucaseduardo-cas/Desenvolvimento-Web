package br_ueg_trindade.lucas_web2_ueg_fullstack.controller;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.ItemServico;
import br_ueg_trindade.lucas_web2_ueg_fullstack.service.ItemServicoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/itens-servico")
@CrossOrigin(origins = "http://localhost:5173")
public class ItemServicoController {

    @Autowired
    private ItemServicoService itemServicoService;

    @GetMapping
    public List<ItemServico> listar(@RequestParam(required = false) Long ordemServicoId) {
        return itemServicoService.listar(ordemServicoId);
    }

    @GetMapping("/{id}")
    public ItemServico buscar(@PathVariable Long id) {
        return itemServicoService.buscarPorId(id);
    }

    @PostMapping
    public ItemServico criar(@RequestBody ItemServico item) {
        return itemServicoService.criar(item);
    }

    @PutMapping("/{id}")
    public ItemServico atualizar(@PathVariable Long id, @RequestBody ItemServico item) {
        return itemServicoService.atualizar(id, item);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        itemServicoService.excluir(id);
    }
}
