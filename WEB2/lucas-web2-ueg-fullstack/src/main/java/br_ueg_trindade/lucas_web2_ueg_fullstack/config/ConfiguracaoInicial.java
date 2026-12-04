package br_ueg_trindade.lucas_web2_ueg_fullstack.config;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.*;
import br_ueg_trindade.lucas_web2_ueg_fullstack.repository.*;
import br_ueg_trindade.lucas_web2_ueg_fullstack.service.ItemServicoService;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;

@Configuration
public class ConfiguracaoInicial {

    @Bean
    CommandLineRunner carregarDados(UsuarioRepository usuarios,
                                    PermissaoRepository permissoes,
                                    PasswordEncoder encoder,
                                    ClienteRepository clientes,
                                    CarroRepository carros,
                                    OrdemServicoRepository ordens,
                                    ItemServicoService itemServicoService) {
        return args -> {
            // ---------- Perfis de acesso ----------
            Permissao admin = permissoes.findByNome("ADMIN")
                    .orElseGet(() -> permissoes.save(new Permissao("ADMIN", "Acesso Total")));
            Permissao user = permissoes.findByNome("USER")
                    .orElseGet(() -> permissoes.save(new Permissao("USER", "Acesso Operacional")));

            // ---------- Equipe da oficina ----------
            Usuario carlos = criarUsuario(usuarios, encoder, "Carlos Gerente", "admin", "admin123",
                    "carlos@oficina.com", "Gerente", Set.of(admin, user));
            Usuario joao = criarUsuario(usuarios, encoder, "João Silva", "joao", "joao123",
                    "joao@oficina.com", "Mecânico Geral", Set.of(user));
            criarUsuario(usuarios, encoder, "Marcos Souza", "marcos", "marcos123",
                    "marcos@oficina.com", "Eletricista", Set.of(user));

            // ---------- Clientes, veículos e uma OS de exemplo (só com o banco vazio) ----------
            if (clientes.count() == 0 && carros.count() == 0) {
                Cliente roberto = clientes.save(new Cliente("Roberto Almeida", "52998224725",
                        "(62) 99876-5432", "Rua das Flores, 120 - Centro, Trindade/GO"));
                Cliente fernanda = clientes.save(new Cliente("Fernanda Costa", "16899535009",
                        "(62) 98123-4567", "Av. Goiás, 850 - Setor Central, Goiânia/GO"));

                Carro gol = carros.save(new Carro("Volkswagen", "Gol", 2020, "ABC1D23", roberto));
                carros.save(new Carro("Fiat", "Argo", 2022, "FCO2E45", fernanda));

                OrdemServico os = ordens.save(new OrdemServico(LocalDate.now(),
                        "Revisão preventiva e troca de óleo", "ABERTA", gol, joao));

                // via service para o valorTotal já sair calculado: 4 x 45 + 1 x 180 = R$ 360,00
                itemServicoService.criar(new ItemServico("Óleo de motor 5W30 (litro)", 4, new BigDecimal("45.00"), os));
                itemServicoService.criar(new ItemServico("Mão de obra - revisão", 1, new BigDecimal("180.00"), os));
            }
        };
    }

    private Usuario criarUsuario(UsuarioRepository usuarios, PasswordEncoder encoder, String nome,
                                 String username, String senha, String email, String cargo,
                                 Set<Permissao> perfis) {
        return usuarios.findByUsername(username).orElseGet(() -> {
            Usuario u = new Usuario(nome, username, email, encoder.encode(senha), cargo);
            u.setPermissoes(new java.util.HashSet<>(perfis));
            return usuarios.save(u);
        });
    }
}
