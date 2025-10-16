package com.madebyzino.backend.security;

// OAuthAttributes.java

import lombok.Builder;
import lombok.Getter;

import java.util.Map;

@Getter
public class CustomOAuthAttributes {
    private final Map<String, Object> attributes;
    private final String nameAttributeKey;
    private final String name;
    private final String email;
    private final String registrationId;

    @Builder
    public CustomOAuthAttributes(Map<String, Object> attributes, String nameAttributeKey, String name, String email, String registrationId) {
        this.attributes = attributes;
        this.nameAttributeKey = nameAttributeKey;
        this.name = name;
        this.email = email;
        this.registrationId = registrationId;
    }


   // 네이버의 Attribute 추출
    public static CustomOAuthAttributes ofNaver(String userNameAttributeName, Map<String, Object> attributes) {
        @SuppressWarnings("unchecked")
        Map<String, Object> response = (Map<String, Object>) attributes.get("response");

        return com.madebyzino.backend.security.CustomOAuthAttributes.builder()
                .name((String) response.get("name"))
                .email((String) response.get("email"))
                .attributes(response)
                .nameAttributeKey((String) response.get("id"))
                .registrationId("naver")
                .build();
    }
}
