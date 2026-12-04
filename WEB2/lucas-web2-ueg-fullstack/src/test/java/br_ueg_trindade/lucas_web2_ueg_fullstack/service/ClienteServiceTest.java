package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Cliente;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.CarroRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.ClienteRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.OrdemServicoRepository;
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
class ClienteServiceTest {

    @Mock private ClienteRepository clienteRepository;
    @Mock private CarroRepository carroRepository;
    @Mock private OrdemServicoRepository ordemServicoRepository;

    @InjectMocks private ClienteService clienteService;

    @Test
    @DisplayName("Deve salvar o CPF só com dígitos")
    void deveNormalizarCpf() {
        Cliente cliente = new Cliente("Roberto", "529.982.247-25", null, null);
        when(clienteRepository.findByCpf("52998224725")).thenReturn(Optional.empty());
        when(clienteRepository.save(any(Cliente.class))).thenAnswer(i -> i.getArgument(0));

        assertEquals("52998224725", clienteService.criar(cliente).getCpf());
    }

    @Test
    @DisplayName("Não deve cadastrar CPF repetido")
    void naoDeveAceitarCpfDuplicado() {
        Cliente existente = new Cliente("Outro", "52998224725", null, null);
        existente.setId(9L);
        when(clienteRepository.findByCpf("52998224725")).thenReturn(Optional.of(existente));

        IllegalArgumentException erro = assertThrows(IllegalArgumentException.class,
                () -> clienteService.criar(new Cliente("Roberto", "52998224725", null, null)));
        assertEquals("Já existe um cliente cadastrado com este CPF.", erro.getMessage());
    }

    @Test
    @DisplayName("Não deve excluir cliente com veículos")
    void naoDeveExcluirClienteComVeiculos() {
        Cliente cliente = new Cliente("Roberto", "52998224725", null, null);
        cliente.setId(1L);
        when(clienteRepository.findById(1L)).thenReturn(Optional.of(cliente));
        when(carroRepository.existsByClienteId(1L)).thenReturn(true);

        assertThrows(IllegalArgumentException.class, () -> clienteService.excluir(1L));
        verify(clienteRepository, never()).deleteById(any());
    }
}
