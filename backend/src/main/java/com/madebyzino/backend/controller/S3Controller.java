package com.madebyzino.backend.controller;


import com.madebyzino.backend.service.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/upload")
@RequiredArgsConstructor
public class S3Controller {

    private final S3Service s3Service;

    @PostMapping("/post")
    public ResponseEntity<Map<String, List<String>>> uploadPostImages(@RequestParam("files") MultipartFile[] files) {
        List<String> urls = s3Service.uploadFiles(files, "twitter/post");
        return ResponseEntity.ok(Map.of("urls", urls));
    }

    @PostMapping("/profile")
    public ResponseEntity<Map<String, List<String>>> uploadProfileImages(@RequestParam("files") MultipartFile[] files) {
        List<String> urls = s3Service.uploadFiles(files, "twitter/profile");
        return ResponseEntity.ok(Map.of("urls", urls));
    }
}