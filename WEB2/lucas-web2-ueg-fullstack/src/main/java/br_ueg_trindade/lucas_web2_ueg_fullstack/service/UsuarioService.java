package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.dto.UsuarioRequest;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Permissao;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Usuario;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.OrdemServicoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.PermissaoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class UsuarioService {

    public static final List<String> CARGOS =
            List.of("Gerente", "Mecânico Geral", "Eletricista", "Lanterneiro", "Atendente");

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PermissaoRepository permissaoRepository;

    @Autowired
    private OrdemServicoRepository ordemServicoRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    public Usuario buscarPorId(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuário não encontrado com id: " + id));
    }

    /** Cadastra o usuário já com cargo e perfis de acesso (uma única requisição). */
    @Transactional
    public Usuario criar(UsuarioRequest dados) {
        if (dados.senha() == null || dados.senha().isBlank()) {
            throw new IllegalArgumentException("Informe a senha do novo membro da equipe.");
        }
        Usuario usuario = new Usuario();
        preencher(usuario, dados, null);
        usuario.setSenha(passwordEncoder.encode(dados.senha()));
        return usuarioRepository.save(usuario);
    }

    /** Atualiza dados, cargo e perfis na mesma requisição. Senha só muda se for informada. */
    @Transactional
    public Usuario atualizar(Long id, UsuarioRequest dados, String usernameLogado) {
        Usuario usuario = buscarPorId(id);
        boolean ehOProprioUsuario = usuario.getUsername().equals(usernameLogado);

        preencher(usuario, dados, id);

        boolean continuaAdmin = usuario.getPermissoes().stream().anyMatch(p -> "ADMIN".equals(p.getNome()));
        if (ehOProprioUsuario && !continuaAdmin) {
            throw new IllegalArgumentException("Você não pode remover o seu próprio perfil ADMIN.");
        }
        if (dados.senha() != null && !dados.senha().isBlank()) {
            usuario.setSenha(passwordEncoder.encode(dados.senha()));
        }
        return usuarioRepository.save(usuario);
    }

    public void excluir(Long id, String usernameLogado) {
        Usuario usuario = buscarPorId(id);
        if (usuario.getUsername().equals(usernameLogado)) {
            throw new IllegalArgumentException("Você não pode excluir o seu próprio usuário.");
        }
        if (ordemServicoRepository.existsByMecanicoId(id)) {
            throw new IllegalArgumentException(
                    "Não é possível excluir um membro da equipe responsável por ordens de serviço.");
        }
        usuarioRepository.delete(usuario);
    }

    private void preencher(Usuario destino, UsuarioRequest dados, Long idAtual) {
        if (dados.nome() == null || dados.nome().isBlank()) {
            throw new IllegalArgumentException("Informe o nome.");
        }
        if (dados.username() == null || dados.username().isBlank()) {
            throw new IllegalArgumentException("Informe o usuário (login).");
        }
        String username = dados.username().trim();
        usuarioRepository.findByUsername(username).ifPresent(existente -> {
            if (!existente.getId().equals(idAtual)) {
                throw new IllegalArgumentException("O usuário (login) \"" + username + "\" já está em uso.");
            }
        });
        if (dados.cargo() == null || !CARGOS.contains(dados.cargo())) {
            throw new IllegalArgumentException("Cargo inválido. Use: " + String.join(", ", CARGOS) + ".");
        }

        destino.setNome(dados.nome().trim());
        destino.setUsername(username);
        destino.setEmail(dados.email());
        destino.setCargo(dados.cargo());
        destino.setPermissoes(resolverPermissoes(dados.permissoes()));
    }

    /** Aceita IDs (1, "1") ou nomes ("ADMIN", "user"). */
    private Set<Permissao> resolverPermissoes(List<Object> referencias) {
        if (referencias == null || referencias.isEmpty()) {
            throw new IllegalArgumentException("Selecione ao menos um perfil de acesso.");
        }
        Set<Permissao> permissoes = new HashSet<>();
        for (Object ref : referencias) {
            String valor = String.valueOf(ref).trim();
            Permissao permissao = valor.matches("\\d+")
                    ? permissaoRepository.findById(Long.valueOf(valor)).orElse(null)
                    : permissaoRepository.findByNome(valor.toUpperCase()).orElse(null);
            if (permissao == null) {
                throw new IllegalArgumentException("Perfil de acesso não encontrado: " + valor);
            }
            permissoes.add(permissao);
        }
        return permissoes;
    }
}
