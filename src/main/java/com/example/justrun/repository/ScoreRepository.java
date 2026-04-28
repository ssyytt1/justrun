package com.example.justrun.repository;

import com.example.justrun.entity.Score;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface ScoreRepository extends JpaRepository<Score, Long> {

    @Query("SELECT s FROM Score s JOIN FETCH s.player ORDER BY s.score DESC")
    Page<Score> findRanking(Pageable pageable);
}
