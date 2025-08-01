package com.kocdaily.koc_daily.dto.auth;

import com.kocdaily.koc_daily.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String tokenType = "Bearer";
    private Long userId;
    private String email;
    private String firstName;
    private String lastName;
    private User.Role role;
    private Long teamId;
    private String teamName;

    // Constructor without tokenType (will default to "Bearer")
    public LoginResponse(String token, Long userId, String email, String firstName,
                         String lastName, User.Role role, Long teamId, String teamName) {
        this.token = token;
        this.userId = userId;
        this.email = email;
        this.firstName = firstName;
        this.lastName = lastName;
        this.role = role;
        this.teamId = teamId;
        this.teamName = teamName;
    }
}
