package com.SpringBootProject.SplitEase.Controller;


import com.SpringBootProject.SplitEase.DTO.UserLoginDTO;
import com.SpringBootProject.SplitEase.DTO.UserRegisterDTO;
import com.SpringBootProject.SplitEase.DTO.UserSummaryDTO;
import com.SpringBootProject.SplitEase.Entities.User;
import com.SpringBootProject.SplitEase.Service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // POST /api/users/register
    @PostMapping("/register")
    public ResponseEntity<User> registerUser(@RequestBody UserRegisterDTO dto) {
        try {
            User user = userService.registerUser(dto);
            return new ResponseEntity<>(user, HttpStatus.CREATED);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(null, HttpStatus.BAD_REQUEST);
        }
    }
    // Login
    @PostMapping("/login")
    public ResponseEntity<User> loginUser(@RequestBody UserLoginDTO dto) {
        try {
            User user = userService.loginUser(dto);
            return new ResponseEntity<>(user, HttpStatus.OK);
        } catch (RuntimeException e) {
            return new ResponseEntity<>(null, HttpStatus.UNAUTHORIZED);
        }
    }

    // In UserController
@GetMapping("/{userId}/summary")
public ResponseEntity<UserSummaryDTO> getUserSummary(@PathVariable Long userId) {
    return ResponseEntity.ok(userService.getUserSummary(userId));
}
    
}
