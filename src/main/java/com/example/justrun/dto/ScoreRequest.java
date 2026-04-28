package com.example.justrun.dto;

public class ScoreRequest {
    private Long playerId;
    private int score;
    private int duration;

    public Long getPlayerId() { return playerId; }
    public void setPlayerId(Long playerId) { this.playerId = playerId; }
    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }
    public int getDuration() { return duration; }
    public void setDuration(int duration) { this.duration = duration; }
}
