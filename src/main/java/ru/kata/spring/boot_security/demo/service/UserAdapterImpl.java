package ru.kata.spring.boot_security.demo.service;

import org.springframework.stereotype.Component;
import ru.kata.spring.boot_security.demo.model.FormUser;
import ru.kata.spring.boot_security.demo.model.Role;
import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;
import java.util.Set;

@Component
public class UserAdapterImpl implements UserAdaper{

    @Override
    public User convertFromFormUser(FormUser formUser, Set<Role> roles) {
        User user = new User(formUser.getFirstName(), formUser.getLastName(), formUser.getEmail(), formUser.getAge());
        user.setId(formUser.getId());
        String password = formUser.getPassword();
        if (!password.isEmpty()) {
            user.setPassword(password);
        }
        if (formUser.getRoles() != null) {
            user.setRoles(roles);
        }
        return user;
    }

    @Override
    public FormUser convertToFormUser(User user) {
        FormUser formUser = new FormUser(user.getFirstName(), user.getLastName(), user.getEmail(), user.getAge());
        Set<Role> roles = user.getRoles();
        List<String> roleNames = roles.stream().map(role -> role.getAuthority()).toList();
        formUser.setRoles(roleNames);
        formUser.setId(user.getId());
        return formUser;
    }
}
