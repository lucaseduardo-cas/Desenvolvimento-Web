package br_ueg_trindade.lucas_web2_ueg_fullstack.config;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Carro;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.ItemServico;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.OrdemServico;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Permissao;
import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Usuario;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.CarroRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.OrdemServicoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.PermissaoRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.UsuarioRepository;
import br_ueg_trindade.lucas_web2_ueg_fullstack.service.ItemServicoService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;

@Configuration
public class ConfiguracaoInicial {

    @Bean
    CommandLineRunner carregarDados(UsuarioRepository usuarios,
                                    PermissaoRepository permissoes,
                                    PasswordEncoder encoder,
                                    CarroRepository carroRepository,
                                    OrdemServicoRepository ordemServicoRepository,
                                    ItemServicoService itemServicoService) {
        return args -> {
            Permissao admin = permissoes.findByNome("ADMIN")
                    .orElseGet(() -> permissoes.save(new Permissao("ADMIN", "Acesso total")));
            Permissao user = permissoes.findByNome("USER")
                    .orElseGet(() -> permissoes.save(new Permissao("USER", "Acesso comum")));

            if (usuarios.findByUsername("admin").isEmpty()) {
                Usuario u1 = new Usuario("Admin", "admin", "admin@ueg.br", encoder.encode("admin123"));
                u1.setPermissoes(new HashSet<>(Set.of(admin, user)));
                usuarios.save(u1);
            }

            if (usuarios.findByUsername("joao").isEmpty()) {
                Usuario u2 = new Usuario("João", "joao", "joao@ueg.br", encoder.encode("joao123"));
                u2.setPermissoes(new HashSet<>(Set.of(user)));
                usuarios.save(u2);
            }

            // Dados de exemplo da oficina (apenas com o banco vazio)
            if (carroRepository.count() == 0) {
                Carro gol = carroRepository.save(new Carro("Volkswagen", "Gol", 2020, "ABC1D23"));

                OrdemServico os = ordemServicoRepository.save(new OrdemServico(
                        LocalDate.now(), "Revisão preventiva e troca de óleo", "EM_ANDAMENTO", gol));

                // salvos pelo service para o valorTotal já sair calculado: 4 x 45 + 1 x 180 = R$ 360,00
                itemServicoService.criar(new ItemServico("Óleo de motor 5W30 (litro)", 4, new BigDecimal("45.00"), os));
                itemServicoService.criar(new ItemServico("Mão de obra - revisão", 1, new BigDecimal("180.00"), os));
            }
        };
    }
}
