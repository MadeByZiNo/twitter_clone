package com.madebyzino.backend.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.media.SchemaProperty;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class AuthRequest {

    private String username;
    private String email;

    @NotBlank(message = "비밀번호는 필수입니다.")
    private String password;
}