package com.madebyzino.backend.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.domain.Page;

import java.util.List;

@Getter
@NoArgsConstructor
public class PostListResponse {

    private List<PostResponse> content;
    private boolean last;

    private PostListResponse(List<PostResponse> content, boolean last) {
        this.content = content;
        this.last = last;
    }

    public static PostListResponse from(Page<PostResponse> page) {
        return new PostListResponse(
                page.getContent(),
                page.isLast()
        );
    }
}