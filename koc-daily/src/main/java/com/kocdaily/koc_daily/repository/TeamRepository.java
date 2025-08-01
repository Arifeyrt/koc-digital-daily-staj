package com.kocdaily.koc_daily.repository;

import com.kocdaily.koc_daily.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<Team, Long> {
    Optional<Team> findByName(String name);

    // Takım liderine göre takım bulma
    @Query("SELECT t FROM Team t WHERE t.teamLeader.id = :teamLeaderId")
    Optional<Team> findByTeamLeaderId(@Param("teamLeaderId") Long teamLeaderId);

    List<Team> findAllByOrderByNameAsc();

    // Takım adı içinde arama (case insensitive)
    @Query("SELECT t FROM Team t WHERE LOWER(t.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Team> findByNameContainingIgnoreCase(@Param("name") String name);

    // Lideri olmayan takımları bulma
    @Query("SELECT t FROM Team t WHERE t.teamLeader IS NULL")
    List<Team> findTeamsWithoutLeader();
}
