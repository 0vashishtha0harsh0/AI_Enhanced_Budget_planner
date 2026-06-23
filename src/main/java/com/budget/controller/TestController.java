package com.budget.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController // 1. Batata hai ki ye class REST API Endpoints handle karegi
@RequestMapping("/api") // 2. Is controller ke saare URLs "/api" se shuru honge
public class TestController {

    @GetMapping("/test") // 3. URL banega: http://localhost:8082/api/test
    public String testServer() {
        return "Backend ready hai bhai! Port 8082 perfect chal raha hai.";
    }
}