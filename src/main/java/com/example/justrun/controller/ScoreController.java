package com.example.justrun.controller;

import com.example.justrun.dto.ScoreDTO;
import com.example.justrun.dto.ScoreRequest;
import com.example.justrun.entity.Player;
import com.example.justrun.entity.Score;
import com.example.justrun.repository.PlayerRepository;
import com.example.justrun.repository.ScoreRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/scores")
public class ScoreController {

    private final ScoreRepository scoreRepository;
    private final PlayerRepository playerRepository;

    public ScoreController(ScoreRepository scoreRepository, PlayerRepository playerRepository) {
        this.scoreRepository = scoreRepository;
        this.playerRepository = playerRepository;
    }

    @PostMapping
    public ScoreDTO submit(@RequestBody ScoreRequest req) {
        Player player = playerRepository.findById(req.getPlayerId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "玩家不存在"));
        Score score = scoreRepository.save(new Score(player, req.getScore(), req.getDuration()));
        return toDTO(score);
    }

    @GetMapping("/rank")
    public Page<ScoreDTO> ranking(@RequestParam(defaultValue = "0") int page,
                                  @RequestParam(defaultValue = "10") int size) {
        return scoreRepository.findRanking(PageRequest.of(page, size)).map(this::toDTO);
    }

    private ScoreDTO toDTO(Score s) {
        return new ScoreDTO(s.getId(), s.getPlayer().getName(), s.getScore(), s.getDuration());
    }
}
