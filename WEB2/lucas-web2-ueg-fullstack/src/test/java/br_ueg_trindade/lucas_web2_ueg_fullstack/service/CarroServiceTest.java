package br_ueg_trindade.lucas_web2_ueg_fullstack.service;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Carro;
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

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CarroServiceTest {

    @Mock
    private CarroRepository carroRepository;

    @Mock
    private OrdemServicoRepository ordemServicoRepository;

    @Mock
    private ClienteRepository clienteRepository;

    @InjectMocks
    private CarroService carroService;

    @Test
    @DisplayName("Deve listar todos os carros com sucesso")
    void deveListarTodosOsCarros() {
        Carro carro = new Carro();
        carro.setId(1L);
        carro.setModelo("Civic");
        carro.setMarca("Honda");
        carro.setAno(2004);
        carro.setPlaca("ABC1D23");

        when(carroRepository.findAll()).thenReturn(List.of(carro));

        List<Carro> resultado = carroService.listarTodos();

        assertNotNull(resultado);
        assertEquals(1, resultado.size());
        assertEquals("Civic", resultado.get(0).getModelo());
        verify(carroRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Deve salvar um carro com sucesso")
    void deveCriarCarroComSucesso() {
        Cliente cliente = new Cliente("Roberto", "52998224725", null, null);
        cliente.setId(1L);
        Carro carro = new Carro();
        carro.setModelo("Civic");
        carro.setPlaca("abc1d23");
        carro.setCliente(cliente);

        when(clienteRepository.findById(1L)).thenReturn(Optional.of(cliente));
        when(carroRepository.save(any(Carro.class))).thenReturn(carro);

        Carro resultado = carroService.criar(carro);

        assertNotNull(resultado);
        assertEquals("Civic", resultado.getModelo());
        assertEquals("ABC1D23", resultado.getPlaca());
        verify(carroRepository, times(1)).save(carro);
    }

    @Test
    @DisplayName("Deve disparar exceção ao buscar ID que não existe")
    void deveLancarExcecaoQuandoIdNaoExiste() {
        when(carroRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> carroService.buscarPorId(99L));
        verify(carroRepository, times(1)).findById(99L);
    }

    @Test
    @DisplayName("Não deve excluir carro com ordem de serviço vinculada")
    void naoDeveExcluirCarroComOrdemServico() {
        when(ordemServicoRepository.existsByCarroId(1L)).thenReturn(true);

        IllegalArgumentException erro = assertThrows(IllegalArgumentException.class, () -> carroService.excluir(1L));
        assertEquals("Não é possível excluir um veículo que possui ordens de serviço vinculadas.", erro.getMessage());
        verify(carroRepository, never()).deleteById(any());
    }

    @Test
    @DisplayName("Deve excluir carro sem ordem de serviço vinculada")
    void deveExcluirCarroSemOrdemServico() {
        when(ordemServicoRepository.existsByCarroId(2L)).thenReturn(false);

        carroService.excluir(2L);

        verify(carroRepository, times(1)).deleteById(2L);
    }

    @Test
    @DisplayName("Não deve cadastrar veículo sem cliente")
    void naoDeveCriarCarroSemCliente() {
        Carro carro = new Carro("Fiat", "Uno", 2015, "TST9Z99");

        IllegalArgumentException erro = assertThrows(IllegalArgumentException.class, () -> carroService.criar(carro));
        assertEquals("Informe o cliente (dono) do veículo.", erro.getMessage());
        verify(carroRepository, never()).save(any());
    }
}
