package com.budget;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication // Yeh annotation is class ko project ka starting point banata hai

public class BudgetPlannerApplication {
    
    public static void main(String[] args) {
        SpringApplication.run(BudgetPlannerApplication.class, args);
    }
}