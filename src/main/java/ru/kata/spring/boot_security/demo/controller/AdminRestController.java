package ru.kata.spring.boot_security.demo.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import ru.kata.spring.boot_security.demo.model.FormUser;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;
import ru.kata.spring.boot_security.demo.service.RoleService;
import ru.kata.spring.boot_security.demo.service.UserAdaper;
import ru.kata.spring.boot_security.demo.service.UserService;

import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/admin")
public class AdminRestController {
    private final UserService userService;
    private final RoleService roleService;
    private final UserAdaper userAdaper;


    @Autowired
    public AdminRestController(UserService userService, RoleService roleService, UserAdaper userAdaper, PasswordEncoder encoder) {
        this.userService = userService;
        this.roleService = roleService;
        this.userAdaper = userAdaper;
    }

    @GetMapping("/allUsers")
    public List<FormUser> getAllUsers() {
        List<User> allUsers = userService.getAll();
        return allUsers.stream().map(userAdaper::convertToFormUser).toList();
    }

    @GetMapping("/user")
    public FormUser getUserById(@RequestParam(value = "id") Integer id) {
        User foundUser = userService.getUserById(id);
        return userAdaper.convertToFormUser(foundUser);
    }

    @PostMapping("/post")
    public FormUser add(@RequestBody FormUser formUser) {
        List<String> formUserRoles = formUser.getRoles();
        Set<Role> roles = roleService.getByNames(formUserRoles);
        User user = userAdaper.convertFromFormUser(formUser, roles);
        userService.add(user);
        formUser.setPassword("");
        formUser.setId(user.getId());
        return formUser;
    }

    @PutMapping("/put")
    public FormUser update(@RequestBody FormUser formUser) {
        List<String> formUserRoles = formUser.getRoles();
        Set<Role> roles = roleService.getByNames(formUserRoles);
        User user = userAdaper.convertFromFormUser(formUser, roles);
        userService.update(user);
        return formUser;
    }

    @DeleteMapping("/delete")
    public boolean delete(@RequestParam(value = "id") Integer id) {
        User user = new User(id);
        userService.delete(user);
        return true;
    }
}
