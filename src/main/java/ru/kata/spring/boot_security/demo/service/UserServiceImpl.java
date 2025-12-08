package ru.kata.spring.boot_security.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.kata.spring.boot_security.demo.dao.UserDao;
import ru.kata.spring.boot_security.demo.model.User;

import java.util.List;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {
    private final UserDao userDao;
    private final PasswordEncoder encoder;

    @Autowired
    public UserServiceImpl(UserDao userDao,  PasswordEncoder encoder) {
        this.userDao = userDao;
        this.encoder = encoder;
    }

    @Transactional
    @Override
    public User add(User user) {
        String encodedPassword = encoder.encode(user.getPassword());
        user.setPassword(encodedPassword);
        return userDao.save(user);
    }

    @Transactional
    @Override
    public void update(User user) {
        Optional<User> optionalUser = userDao.findById(user.getId());
        if (optionalUser.isPresent()) {
            String password = user.getPassword();
            if (password == null) {
                user.setPassword(optionalUser.get().getPassword());
            } else {
                user.setPassword(encoder.encode(password));
            }
            userDao.save(user);
        }
    }

    @Transactional
    @Override
    public void delete(User user) {
        Optional<User> optionalUser = userDao.findById(user.getId());
        if (optionalUser.isPresent()) {
            userDao.delete(user);
        }
    }

    @Transactional(readOnly = true)
    @Override
    public List<User> getAll() {
        return userDao.findAll();
    }

    @Transactional(readOnly = true)
    @Override
    public User getUserById(Integer id) {
        Optional<User> optionalUser = userDao.findById(id);
        return optionalUser.orElseThrow(() -> new IllegalArgumentException("User not found by ID"));
    }

    @Transactional(readOnly = true)
    @Override
    public User getUserByName(String name) {
        Optional<User> optionalUser = userDao.findUserByName(name);
        return optionalUser.orElseThrow(() -> new IllegalArgumentException("User not found by name"));
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Optional<User> user = userDao.findUserByName(username);
        return user.orElseThrow(() -> new UsernameNotFoundException(username));
    }
}
