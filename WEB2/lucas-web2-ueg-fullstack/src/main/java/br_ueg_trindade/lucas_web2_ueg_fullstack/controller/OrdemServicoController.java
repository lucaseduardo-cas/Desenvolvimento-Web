package br_ueg_trindade.lucas_web2_ueg_fullstack.controller;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.OrdemServico;
import br_ueg_trindade.lucas_web2_ueg_fullstack.service.OrdemServicoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ordens-servico")
@CrossOrigin(origins = "http://localhost:5173")
public class OrdemServicoController {

    @Autowired
    private OrdemServicoService ordemServicoService;

    @GetMapping
    public List<OrdemServico> listar() {
        return ordemServicoService.listarTodas();
    }

    @GetMapping("/{id}")
    public OrdemServico buscar(@PathVariable Long id) {
        return ordemServicoService.buscarPorId(id);
    }

    @PostMapping
    public OrdemServico criar(@RequestBody OrdemServico os) {
        return ordemServicoService.criar(os);
    }

    @PutMapping("/{id}")
    public OrdemServico atualizar(@PathVariable Long id, @RequestBody OrdemServico os) {
        return ordemServicoService.atualizar(id, os);
    }

    @DeleteMapping("/{id}")
    public void excluir(@PathVariable Long id) {
        ordemServicoService.excluir(id);
    }
}
