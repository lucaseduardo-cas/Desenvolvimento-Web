package br_ueg_trindade.lucas_web2_ueg_fullstack.controller;

import br_ueg_trindade.lucas_web2_ueg_fullstack.dto.MembroEquipe;
import br_ueg_trindade.lucas_web2_ueg_fullstack.dto.UsuarioRequest;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Usuario;
import br_ueg_trindade.lucas_web2_ueg_fullstack.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:5173")
public class UsuarioController {

    @Autowired
    private UsuarioService usuarioService;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<Usuario> getAllUsuarios() {
        return usuarioService.listarTodos();
    }

    /** Lista resumida (id, nome, cargo) para qualquer usuário logado escolher o mecânico da OS. */
    @GetMapping("/equipe")
    public List<MembroEquipe> listarEquipe() {
        return usuarioService.listarTodos().stream().map(MembroEquipe::de).toList();
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Usuario getUsuarioById(@PathVariable Long id) {
        return usuarioService.buscarPorId(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Usuario createUsuario(@RequestBody UsuarioRequest dados) {
        return usuarioService.criar(dados);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Usuario updateUsuario(@PathVariable Long id, @RequestBody UsuarioRequest dados, Authentication auth) {
        return usuarioService.atualizar(id, dados, auth.getName());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void deleteUsuario(@PathVariable Long id, Authentication auth) {
        usuarioService.excluir(id, auth.getName());
    }
}
