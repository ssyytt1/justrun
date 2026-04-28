package com.example.justrun.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "score")
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "player_id", nullable = false)
    private Player player;

    @Column(nullable = false)
    private int score;

    @Column(nullable = false)
    private int duration;

    @Column(name = "create_time", updatable = false)
    private LocalDateTime createTime;

    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
    }

    public Score() {}

    public Score(Player player, int score, int duration) {
        this.player = player;
        this.score = score;
        this.duration = duration;
    }

    public Long getId() { return id; }
    public Player getPlayer() { return player; }
    public int getScore() { return score; }
    public int getDuration() { return duration; }
    public LocalDateTime getCreateTime() { return createTime; }
}
