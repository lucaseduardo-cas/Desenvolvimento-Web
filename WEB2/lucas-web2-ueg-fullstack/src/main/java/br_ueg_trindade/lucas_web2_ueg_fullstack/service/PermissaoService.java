package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Permissao;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.PermissaoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;

@Service
public class PermissaoService {

    /** Perfis usados pelo próprio sistema (@PreAuthorize, menu): não podem ser renomeados nem excluídos */
    public static final Set<String> PERFIS_DO_SISTEMA = Set.of("ADMIN", "USER");

    @Autowired
    private PermissaoRepository permissaoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public List<Permissao> listarTodos() {
        return permissaoRepository.findAll();
    }

    public Permissao buscarPorId(Long id) {
        return permissaoRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Perfil de acesso não encontrado com id: " + id));
    }

    public Permissao criar(Permissao permissao) {
        permissao.setId(null);
        preencher(permissao, permissao, null);
        return permissaoRepository.save(permissao);
    }

    public Permissao atualizar(Long id, Permissao dadosNovos) {
        Permissao permissao = buscarPorId(id);
        String nomeNovo = normalizar(dadosNovos.getNome());
        if (PERFIS_DO_SISTEMA.contains(permissao.getNome()) && !permissao.getNome().equals(nomeNovo)) {
            throw new IllegalArgumentException(
                    "O perfil " + permissao.getNome() + " é usado pelo sistema e não pode ser renomeado.");
        }
        preencher(permissao, dadosNovos, id);
        return permissaoRepository.save(permissao);
    }

    public void excluir(Long id) {
        Permissao permissao = buscarPorId(id);
        if (PERFIS_DO_SISTEMA.contains(permissao.getNome())) {
            throw new IllegalArgumentException(
                    "O perfil " + permissao.getNome() + " é usado pelo sistema e não pode ser excluído.");
        }
        if (usuarioRepository.existsByPermissoesId(id)) {
            throw new IllegalArgumentException(
                    "Não é possível excluir um perfil atribuído a membros da equipe.");
        }
        permissaoRepository.delete(permissao);
    }

    private void preencher(Permissao destino, Permissao origem, Long idAtual) {
        String nome = normalizar(origem.getNome());
        if (nome.isEmpty()) {
            throw new IllegalArgumentException("Informe o nome do perfil.");
        }
        if (!nome.matches("[A-Z_]+")) {
            throw new IllegalArgumentException("O nome do perfil deve ter só letras e _ (ex.: FINANCEIRO).");
        }
        permissaoRepository.findByNome(nome).ifPresent(existente -> {
            if (!existente.getId().equals(idAtual)) {
                throw new IllegalArgumentException("Já existe um perfil chamado " + nome + ".");
            }
        });
        destino.setNome(nome);
        destino.setDescricao(origem.getDescricao());
    }

    /** "  financeiro " → "FINANCEIRO" (o nome vira ROLE_<NOME> no JWT) */
    private String normalizar(String nome) {
        return nome == null ? "" : nome.trim().toUpperCase().replace(' ', '_');
    }
}
