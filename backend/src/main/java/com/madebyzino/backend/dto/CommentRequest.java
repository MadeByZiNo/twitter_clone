package com.madebyzino.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class CommentRequest {

    @NotBlank(message = "댓글 내용이 필요합니다")
    @Size(max = 500, message = "댓글은 500자를 넘을 수 없습니다.")
    private String content;
}