package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Permissao;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.PermissaoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.UsuarioRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PermissaoServiceTest {

    @Mock private PermissaoRepository permissaoRepository;
    @Mock private UsuarioRepository usuarioRepository;
    @InjectMocks private PermissaoService permissaoService;

    private Permissao perfil(Long id, String nome) {
        Permissao p = new Permissao(nome, "desc");
        p.setId(id);
        return p;
    }

    @Test
    @DisplayName("Não deve excluir perfil do sistema (ADMIN)")
    void naoDeveExcluirPerfilDoSistema() {
        when(permissaoRepository.findById(1L)).thenReturn(Optional.of(perfil(1L, "ADMIN")));

        assertThrows(IllegalArgumentException.class, () -> permissaoService.excluir(1L));
        verify(permissaoRepository, never()).delete(any());
    }

    @Test
    @DisplayName("Não deve excluir perfil atribuído a usuários")
    void naoDeveExcluirPerfilEmUso() {
        when(permissaoRepository.findById(3L)).thenReturn(Optional.of(perfil(3L, "FINANCEIRO")));
        when(usuarioRepository.existsByPermissoesId(3L)).thenReturn(true);

        IllegalArgumentException erro = assertThrows(IllegalArgumentException.class, () -> permissaoService.excluir(3L));
        assertEquals("Não é possível excluir um perfil atribuído a membros da equipe.", erro.getMessage());
    }

    @Test
    @DisplayName("Deve salvar o nome do perfil em maiúsculas")
    void deveNormalizarNome() {
        when(permissaoRepository.findByNome("FINANCEIRO")).thenReturn(Optional.empty());
        when(permissaoRepository.save(any(Permissao.class))).thenAnswer(i -> i.getArgument(0));

        assertEquals("FINANCEIRO", permissaoService.criar(new Permissao(" financeiro ", "x")).getNome());
    }
}
