package com.madebyzino.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class PostRequest {
    @NotBlank(message = "내용은 필수입니다.")
    @Size(max = 2200, message = "내용은 2200자를 넘을 수 없습니다.")
    private String content;

    @NotNull(message = "공개 범위는 필수입니다.")
    private String scope;

    private String[] imageUrls;
}
