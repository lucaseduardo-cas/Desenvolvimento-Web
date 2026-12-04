package br_ueg_trindade.lucas_web2_ueg_fullstack.dto;

import java.util.List;

/**
 * Dados de cadastro/edição de um membro da equipe.
 * "permissoes" aceita IDs ou nomes, ex.: [1, 2] ou ["ADMIN", "USER"].
 */
public record UsuarioRequest(
        String nome,
        String username,
        String email,
        String senha,
        String cargo,
        List<Object> permissoes) {}
