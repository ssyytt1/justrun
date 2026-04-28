package com.example.justrun.controller;

import com.example.justrun.dto.PlayerDTO;
import com.example.justrun.entity.Player;
import com.example.justrun.repository.PlayerRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/players")
public class PlayerController {

    private final PlayerRepository playerRepository;

    public PlayerController(PlayerRepository playerRepository) {
        this.playerRepository = playerRepository;
    }

    @PostMapping
    public PlayerDTO register(@RequestBody PlayerDTO body) {
        if (body.getName() == null || body.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "用户名不能为空");
        }
        if (playerRepository.existsByName(body.getName())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "用户名已存在");
        }
        Player player = playerRepository.save(new Player(body.getName()));
        return new PlayerDTO(player.getId(), player.getName());
    }

    @GetMapping("/{name}")
    public PlayerDTO getByName(@PathVariable String name) {
        Player player = playerRepository.findByName(name)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "玩家不存在"));
        return new PlayerDTO(player.getId(), player.getName());
    }
}
