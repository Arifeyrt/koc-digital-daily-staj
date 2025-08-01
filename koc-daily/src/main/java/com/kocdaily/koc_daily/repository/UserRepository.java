package com.kocdaily.koc_daily.repository;

import com.kocdaily.koc_daily.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    List<User> findByTeamId(Long teamId);

    List<User> findByRole(User.Role role);

    @Query("SELECT u FROM User u WHERE u.team.id = :teamId AND u.role = 'EMPLOYEE'")
    List<User> findEmployeesByTeamId(@Param("teamId") Long teamId);

    // Belirli takımdaki takım liderini bulma
    @Query("SELECT u FROM User u WHERE u.team.id = :teamId AND u.role = 'TEAM_LEADER'")
    Optional<User> findTeamLeaderByTeamId(@Param("teamId") Long teamId);

    // Email'in var olup olmadığını kontrol etme
    boolean existsByEmail(String email);

    // Takım ID ve role ile kullanıcıları bulma
    List<User> findByTeamIdAndRole(Long teamId, User.Role role);

    // İsim ve soyisim ile arama
    @Query("SELECT u FROM User u WHERE LOWER(CONCAT(u.firstName, ' ', u.lastName)) LIKE LOWER(CONCAT('%', :fullName, '%'))")
    List<User> findByFullNameContaining(@Param("fullName") String fullName);
}
