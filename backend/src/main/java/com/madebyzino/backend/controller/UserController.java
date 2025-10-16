package com.madebyzino.backend.controller;

import com.madebyzino.backend.dto.ImageRequest;
import com.madebyzino.backend.dto.UserResponse;
import com.madebyzino.backend.dto.UserUpdateRequest;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.security.CurrentUser;
import com.madebyzino.backend.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/{username}")
    public ResponseEntity<UserResponse> getUserProfile(
            @CurrentUser User currentUser,
            @PathVariable String username){

        UserResponse response = userService.getUserProfile(currentUser, username);
        System.out.println("id는:" + response.getId());
        return ResponseEntity.ok(response);
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            @CurrentUser User currentUser,
            @Valid @RequestBody UserUpdateRequest request) {
        System.out.println("user" + currentUser.getUsername());
        UserResponse updatedUser = userService.updateProfile(currentUser, request);
        return ResponseEntity.ok(updatedUser);
    }

    @PutMapping("/profile/image")
    public ResponseEntity<UserResponse> updateProfileImage(
            @CurrentUser User currentUser,
            @Valid @RequestBody ImageRequest request) {
        System.out.println("user" + currentUser.getUsername());
        UserResponse updatedUser = userService.updateProfileImage(currentUser, request);
        return ResponseEntity.ok(updatedUser);
    }
}
