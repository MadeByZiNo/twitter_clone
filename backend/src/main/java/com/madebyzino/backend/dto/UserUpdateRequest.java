package com.madebyzino.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {

    @NotBlank(message = "유저이름은 필수입니다.")
    @Size(min = 3, max = 30, message = "유저이름은 최소 3글자, 최대 30글자 사이입니다.")
    private String username;

    @NotBlank(message = "이메일은 필수입니다.")
    @Email(message = "이메일 형식이어야합니다.")
    private String email;

    @Size(max = 50, message = "이름은 최대 50글자입니다.")
    private String fullName;

    @Size(max = 150, message = "자기소개는 최대 150자입니다.")
    private String bio;
}