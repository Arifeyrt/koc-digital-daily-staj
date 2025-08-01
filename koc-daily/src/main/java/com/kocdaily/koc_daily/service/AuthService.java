package com.kocdaily.koc_daily.service;

import com.kocdaily.koc_daily.dto.auth.*;
import com.kocdaily.koc_daily.entity.Team;
import com.kocdaily.koc_daily.entity.User;
import com.kocdaily.koc_daily.repository.TeamRepository;
import com.kocdaily.koc_daily.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Transactional
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TeamRepository teamRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtService jwtService;

    public ApiResponse<LoginResponse>  login(LoginRequest loginRequest) {
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getEmail(),
                            loginRequest.getPassword()
                    )
            );

            User user = userRepository.findByEmail(loginRequest.getEmail())
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            String token = jwtService.generateToken(user);

            Long teamId = null;
            String teamName = null;
            if (user.getTeam() != null) {
                teamId = user.getTeam().getId();

                teamName = user.getTeam().getName();
            }

            LoginResponse loginResponse = new LoginResponse(
                    token,
                    user.getId(),
                    user.getEmail(),
                    user.getFirstName(),
                    user.getLastName(),
                    user.getRole(),
                    teamId,
                    teamName
            );

            return ApiResponse.success("giriş başarılı",  loginResponse);
        }catch (BadCredentialsException e) {
            return ApiResponse.error("Email veya şifre hatalı");
        } catch (Exception e) {
            return ApiResponse.error("Giriş sırasında bir hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<String> register(RegisterRequest registerRequest) {
        try {
            // Email kontrolü
            if (userRepository.existsByEmail(registerRequest.getEmail())) {
                return ApiResponse.error("Bu email adresi zaten kullanılıyor");
            }


            // Takım kontrolü
            Team team = teamRepository.findById(registerRequest.getTeamId())
                    .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));

            // Yeni kullanıcı oluştur (her zaman EMPLOYEE olarak)
            User user = new User();
            user.setEmail(registerRequest.getEmail());
            user.setPassword(passwordEncoder.encode(registerRequest.getPassword()));
            user.setFirstName(registerRequest.getFirstName());
            user.setLastName(registerRequest.getLastName());
            user.setRole(User.Role.EMPLOYEE); // Her zaman EMPLOYEE
            user.setTeam(team);

            // Kullanıcıyı kaydet
            userRepository.save(user);

            return ApiResponse.success("Kayıt başarılı. Şimdi giriş yapabilirsiniz.");

        } catch (Exception e) {
            return ApiResponse.error("Kayıt sırasında bir hata oluştu: " + e.getMessage());
        }
    }

    // Admin için özel register metodu (Team Leader oluşturmak için)
    public ApiResponse<String> registerTeamLeader(String email, String password, String firstName, String lastName, Long teamId) {
        try {
            // Email kontrolü
            if (userRepository.existsByEmail(email)) {
                return ApiResponse.error("Bu email adresi zaten kullanılıyor");
            }

            // Takım kontrolü (opsiyonel - team leader başlangıçta takımsız olabilir)
            Team team = null;
            if (teamId != null) {
                team = teamRepository.findById(teamId)
                        .orElseThrow(() -> new RuntimeException("Takım bulunamadı"));
            }

            // Yeni takım lideri oluştur
            User teamLeader = new User();
            teamLeader.setEmail(email);
            teamLeader.setPassword(passwordEncoder.encode(password));
            teamLeader.setFirstName(firstName);
            teamLeader.setLastName(lastName);
            teamLeader.setRole(User.Role.TEAM_LEADER);
            teamLeader.setTeam(team); // null olabilir

            // Kullanıcıyı kaydet
            userRepository.save(teamLeader);

            return ApiResponse.success("Takım lideri başarıyla oluşturuldu.");

        } catch (Exception e) {
            return ApiResponse.error("Takım lideri oluşturulurken hata oluştu: " + e.getMessage());
        }
    }

    // Admin oluşturmak için
    public ApiResponse<String> registerAdmin(String email, String password, String firstName, String lastName) {
        try {
            // Email kontrolü
            if (userRepository.existsByEmail(email)) {
                return ApiResponse.error("Bu email adresi zaten kullanılıyor");
            }

            // Admin oluştur (takımsız)
            User admin = new User();
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setFirstName(firstName);
            admin.setLastName(lastName);
            admin.setRole(User.Role.ADMIN);
            admin.setTeam(null); // Admin takımsız

            // Kullanıcıyı kaydet
            userRepository.save(admin);

            return ApiResponse.success("Admin başarıyla oluşturuldu.");

        } catch (Exception e) {
            return ApiResponse.error("Admin oluşturulurken hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<String> changePassword(Long userId, ChangePasswordRequest changePasswordRequest) {
        try {
            // Şifre tekrarı kontrolü
            if (!changePasswordRequest.getNewPassword().equals(changePasswordRequest.getConfirmPassword())) {
                return ApiResponse.error("Yeni şifreler eşleşmiyor");
            }

            // Kullanıcıyı getir
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            // Mevcut şifre kontrolü
            if (!passwordEncoder.matches(changePasswordRequest.getCurrentPassword(), user.getPassword())) {
                return ApiResponse.error("Mevcut şifre hatalı");
            }

            // Yeni şifreyi kaydet
            user.setPassword(passwordEncoder.encode(changePasswordRequest.getNewPassword()));
            userRepository.save(user);

            return ApiResponse.success("Şifre başarıyla değiştirildi");

        } catch (Exception e) {
            return ApiResponse.error("Şifre değiştirme sırasında bir hata oluştu: " + e.getMessage());
        }
    }

    public ApiResponse<User> getCurrentUser(String email) {
        try {
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı"));

            return ApiResponse.success(user);
        } catch (Exception e) {
            return ApiResponse.error("Kullanıcı bilgileri alınamadı: " + e.getMessage());
        }
    }

    // İlk admin oluşturmak için (sadece admin yoksa)
    public ApiResponse<String> createInitialAdminIfNotExists(String email, String password, String firstName, String lastName) {
        try {
            // Zaten admin var mı kontrol et
            List<User> admins = userRepository.findByRole(User.Role.ADMIN);
            if (!admins.isEmpty()) {
                return ApiResponse.error("Sistem zaten admin kullanıcıya sahip");
            }

            // Email kontrolü
            if (userRepository.existsByEmail(email)) {
                return ApiResponse.error("Bu email adresi zaten kullanılıyor");
            }

            // İlk admin oluştur
            User admin = new User();
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setFirstName(firstName);
            admin.setLastName(lastName);
            admin.setRole(User.Role.ADMIN);
            admin.setTeam(null); // Admin takımsız

            // Kullanıcıyı kaydet
            userRepository.save(admin);

            return ApiResponse.success("İlk admin başarıyla oluşturuldu. Şimdi giriş yapabilirsiniz.");

        } catch (Exception e) {
            return ApiResponse.error("İlk admin oluşturulurken hata oluştu: " + e.getMessage());
        }
    }
}
