package com.madebyzino.backend.security;

import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;


@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {

        String registrationId = userRequest.getClientRegistration().getRegistrationId();

        // 네이버일때 개별 처리
        if ("naver".equals(registrationId)) {

            String accessToken = userRequest.getAccessToken().getTokenValue();
            String userInfoUri = userRequest.getClientRegistration().getProviderDetails().getUserInfoEndpoint().getUri();
            Map<String, Object> attributes = getNaverUserInfo(accessToken, userInfoUri);

            CustomOAuthAttributes naverAttributes = com.madebyzino.backend.security.CustomOAuthAttributes.ofNaver(registrationId, attributes);

            Map<String, Object> flattenedAttributes = new HashMap<>();
            String oauthId = naverAttributes.getNameAttributeKey();

            flattenedAttributes.put("id", oauthId);
            flattenedAttributes.put("email", naverAttributes.getEmail());
            flattenedAttributes.put("name", naverAttributes.getName());

            Collection<GrantedAuthority> authorities = Collections.singletonList(
                    (GrantedAuthority) () -> "ROLE_USER"
            );

            return new DefaultOAuth2User(
                    authorities,
                    flattenedAttributes,
                    "id"
            );
        }

        // Google, GitHub 등 표준 OAuth는 super.loadUser()로 처리
        return super.loadUser(userRequest);
    }

    // 네이버 API에 직접 요청
    private Map<String, Object> getNaverUserInfo(String accessToken, String userInfoUri) {
        RestTemplate restTemplate = new RestTemplate();

        HttpHeaders headers = new HttpHeaders();
        headers.set("Authorization", "Bearer " + accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<String> entity = new HttpEntity<>(headers);

        ResponseEntity<Map> response = restTemplate.exchange(
                userInfoUri,
                HttpMethod.GET,
                entity,
                Map.class
        );

        if (response.getBody() == null) {
            throw new OAuth2AuthenticationException("네이버로부터 response의 body가 비어있습니다.");
        }

        return response.getBody();
    }
}