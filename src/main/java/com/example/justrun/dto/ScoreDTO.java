package com.example.justrun.dto;

public class ScoreDTO {
    private Long id;
    private String playerName;
    private int score;
    private int duration;

    public ScoreDTO() {}

    public ScoreDTO(Long id, String playerName, int score, int duration) {
        this.id = id;
        this.playerName = playerName;
        this.score = score;
        this.duration = duration;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getPlayerName() { return playerName; }
    public void setPlayerName(String playerName) { this.playerName = playerName; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public int getDuration() { return duration; }
    public void setDuration(int duration) { this.duration = duration; }
}
