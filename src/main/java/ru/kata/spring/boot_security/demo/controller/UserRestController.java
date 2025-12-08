package ru.kata.spring.boot_security.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import ru.kata.spring.boot_security.demo.model.FormUser;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.UserAdaper;
import ru.kata.spring.boot_security.demo.service.UserService;

@RestController
@RequestMapping("/currentUser")
public class UserRestController {
    private final UserService userService;
    private final UserAdaper userAdaper;


    @Autowired
    public UserRestController(UserService userService, UserAdaper userAdaper) {
        this.userService = userService;
        this.userAdaper = userAdaper;
    }

    @GetMapping
    public FormUser currentUser(@AuthenticationPrincipal UserDetails userDetails) {
        String name = userDetails.getUsername();
        User user = userService.getUserByName(name);
        return userAdaper.convertToFormUser(user);
    }
}
