package com.lencer.eyecare.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // Public JSON forms post without a CSRF token; admin pages keep CSRF protection.
            .csrf(c -> c.ignoringRequestMatchers("/api/**"))
            .authorizeHttpRequests(a -> a
                .requestMatchers(HttpMethod.POST, "/api/bookings", "/api/orders", "/api/messages").permitAll()
                .requestMatchers("/admin", "/admin/**", "/api/**").hasRole("ADMIN")
                .anyRequest().permitAll())
            .formLogin(f -> f.defaultSuccessUrl("/admin", true))
            .httpBasic(Customizer.withDefaults())
            .logout(l -> l.logoutSuccessUrl("/"));
        return http.build();
    }

    /** In-memory admin from application.properties (lencer.admin.*). CHANGE the default password. */
    @Bean
    UserDetailsService admins(@Value("${lencer.admin.username}") String username,
                              @Value("${lencer.admin.password}") String password,
                              PasswordEncoder encoder) {
        return new InMemoryUserDetailsManager(
                User.withUsername(username).password(encoder.encode(password)).roles("ADMIN").build());
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}
