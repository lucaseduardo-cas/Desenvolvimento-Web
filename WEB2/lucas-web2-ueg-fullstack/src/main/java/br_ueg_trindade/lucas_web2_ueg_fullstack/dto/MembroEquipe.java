package br_ueg_trindade.lucas_web2_ueg_fullstack.dto;

import br_ueg_trindade.lucas_web2_ueg_fullstack.model.Usuario;

/** Visão resumida de um membro da equipe (usada no select de mecânico responsável). */
public record MembroEquipe(Long id, String nome, String cargo) {
    public static MembroEquipe de(Usuario u) {
        return new MembroEquipe(u.getId(), u.getNome(), u.getCargo());
    }
}
