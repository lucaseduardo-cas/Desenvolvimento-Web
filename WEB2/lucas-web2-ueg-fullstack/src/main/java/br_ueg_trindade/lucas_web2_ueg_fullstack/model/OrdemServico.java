package br_ueg_trindade.lucas_web2_ueg_fullstack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
public class OrdemServico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDate dataAbertura;

    private String descricaoProblema;

    /** ABERTA, EM_ANDAMENTO ou CONCLUIDA */
    private String status;

    /** Soma de quantidade * valorUnitario dos itens (calculado pelo ItemServicoService) */
    private BigDecimal valorTotal = BigDecimal.ZERO;

    @ManyToOne(optional = false)
    @JoinColumn(name = "carro_id")
    private Carro carro;

    /** Funcionário responsável pelo serviço */
    @ManyToOne
    @JoinColumn(name = "mecanico_id")
    private Usuario mecanico;

    public OrdemServico() {}

    public OrdemServico(LocalDate dataAbertura, String descricaoProblema, String status, Carro carro, Usuario mecanico) {
        this.dataAbertura = dataAbertura;
        this.descricaoProblema = descricaoProblema;
        this.status = status;
        this.carro = carro;
        this.mecanico = mecanico;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public LocalDate getDataAbertura() { return dataAbertura; }
    public void setDataAbertura(LocalDate dataAbertura) { this.dataAbertura = dataAbertura; }
    public String getDescricaoProblema() { return descricaoProblema; }
    public void setDescricaoProblema(String descricaoProblema) { this.descricaoProblema = descricaoProblema; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public BigDecimal getValorTotal() { return valorTotal; }
    public void setValorTotal(BigDecimal valorTotal) { this.valorTotal = valorTotal; }
    public Carro getCarro() { return carro; }
    public void setCarro(Carro carro) { this.carro = carro; }
    public Usuario getMecanico() { return mecanico; }
    public void setMecanico(Usuario mecanico) { this.mecanico = mecanico; }
}
