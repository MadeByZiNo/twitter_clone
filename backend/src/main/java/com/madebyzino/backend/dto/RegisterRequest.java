package com.madebyzino.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {
    @NotBlank(message = "유저이름은 필수입니다.")
    @Size(min = 3, max = 30, message = "유저이름은 최소 3글자, 최대 30글자 사이입니다.")
    private String username;

    @NotBlank(message = "이메일은 필수입니다.")
    @Email(message = "이메일 형식이어야합니다.")
    private String email;

    @NotBlank(message = "비밀번호는 필수입니다.")
    @Size(min = 6, message = "비밀번호는 최소 6글자 이상이어야합니다.")
    private String password;

    @NotBlank(message = "이름은 필수입니다.")
    private String fullName;
}