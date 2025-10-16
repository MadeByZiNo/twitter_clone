package com.madebyzino.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import lombok.Data;

import java.util.List;

@Data
public class ImageRequest {
    @NotEmpty(message = "이미지주소가 필요합니다")
    private List<String> urls;
}