package com.satkit.satkit_backend.Controller;


import com.satkit.satkit_backend.Model.User;
import com.satkit.satkit_backend.Repository.UserRepository;
import com.satkit.satkit_backend.dto.MissionMapper;
import com.satkit.satkit_backend.dto.UserDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepo;

    // GET /users
    @GetMapping
    public List<UserDTO> getAllUsers() {
        return userRepo.findAll().stream()
                .map(MissionMapper::toDTO)
                .toList();
    }

    // GET /users/{id}
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        return userRepo.findById(id)
                .map(u -> ResponseEntity.ok(MissionMapper.toDTO(u)))
                .orElse(ResponseEntity.notFound().build());
    }

    // POST /users
    @PostMapping
    public UserDTO createUser(@RequestBody User user) {
        return MissionMapper.toDTO(userRepo.save(user));
    }

    // PUT /users/{id}
    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable Long id,
                                              @RequestBody User updated) {
        return userRepo.findById(id).map(existing -> {
            existing.setName(updated.getName());
            existing.setEmail(updated.getEmail());
            existing.setRole(updated.getRole());
            return ResponseEntity.ok(MissionMapper.toDTO(userRepo.save(existing)));
        }).orElse(ResponseEntity.notFound().build());
    }

    // DELETE /users/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        if (!userRepo.existsById(id)) return ResponseEntity.notFound().build();
        userRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}