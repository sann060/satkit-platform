package com.satkit.satkit_backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling; // 1. Add this import

@SpringBootApplication
@EnableScheduling // 2. Add this annotation right here
public class SatkitBackendApplication {
    public static void main(String[] args) {
        SpringApplication.run(SatkitBackendApplication.class, args);
    }
}