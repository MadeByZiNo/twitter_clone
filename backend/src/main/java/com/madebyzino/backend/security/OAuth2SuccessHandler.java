package com.madebyzino.backend.security;

import com.madebyzino.backend.entity.AuthProvider;
import com.madebyzino.backend.entity.User;
import com.madebyzino.backend.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.UUID;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler implements AuthenticationSuccessHandler {
    private final JwtService jwtService;
    private final UserRepository userRepository;

    @Value("${frontend.url}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(
            HttpServletRequest request,
            HttpServletResponse response,
            Authentication authentication
    ) throws IOException {

        // OAuth2 사용자 정보 추출
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String provider = ((OAuth2AuthenticationToken) authentication)
                .getAuthorizedClientRegistrationId().toUpperCase();

        String name = oAuth2User.getAttribute("name");
        String email = oAuth2User.getAttribute("email");

        // 깃허브 처리 등
        if (email == null && oAuth2User.getAttribute("login") != null) {
            email = oAuth2User.getAttribute("login") + "@" + provider.toLowerCase() + ".com";
        }

        final String finalEmail = email;
        final String finalName = name != null ? name : "User";

        //  사용자 조회 또는 생성
        User user = userRepository.findByEmail(email)
                .orElseGet(() -> {

                    String initialUsername = generateUniqueUsername();

                    User newUser = new User();
                    newUser.setEmail(finalEmail);
                    newUser.setUsername(initialUsername);
                    newUser.setFullName(finalName);
                    newUser.setProvider(AuthProvider.valueOf(provider));
                    newUser.setPassword("");
                    return userRepository.save(newUser);
                });

        //  JWT 토큰 생성
        String accessToken = jwtService.generateToken(user);
        String refreshToken = jwtService.generateRefreshToken(user);

        //  프론트엔드로 리다이렉트 (토큰 전달)
        String redirectUrl = String.format(
                "%s/oauth2/callback?accessToken=%s&refreshToken=%s",
                frontendUrl,
                accessToken,
                refreshToken
        );

        response.sendRedirect(redirectUrl);
    }

    private String generateUniqueUsername() {
        String uuidString = UUID.randomUUID().toString().replace("-", "");
        return "user_" + uuidString.substring(0, 15);
    }
}