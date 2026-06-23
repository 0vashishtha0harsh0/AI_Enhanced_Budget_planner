package com.budget.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.budget.model.Transaction;
import com.budget.service.TransactionService;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    @Autowired
    private TransactionService transactionService;

    // 1. GET All
    @GetMapping
    public List<Transaction> getAll() {
        return transactionService.getAllTransactions();
    }

    // 2. GET By User ID
    @GetMapping("/user/{userId}")
    public List<Transaction> getByUser(@PathVariable int userId) {
        return transactionService.getTransactionsByUserId(userId);
    }

    // 3. POST Create (Sahi Imports ke sath)
    @Autowired
    private com.budget.service.EmailService emailService;

    // Restructured Post request with automated threshold triggers interception
    @PostMapping
    public Transaction create(@RequestBody Transaction transaction) {
        Transaction savedTransaction = transactionService.saveTransaction(transaction);
        
        // Asli AI Trigger Rules Check
        if ("EXPENSE".equals(savedTransaction.getType().toString()) && savedTransaction.getAmount().doubleValue() >= 5000.0) {
            // Static link testing -> replacing with profile email metadata
            String userEmail = "harsh.vashishtha.aiml@gmail.com"; 
            String username = "Harsh Vashishtha";
            
            // Fires asynchronous notifier block
            emailService.sendBudgetAlertEmail(
                userEmail, 
                username, 
                savedTransaction.getCategory(), 
                savedTransaction.getAmount().doubleValue()
            );
        }
        
        return savedTransaction;
    }
    // 4. PUT Request - Update Transaction (URL: http://localhost:8082/api/transactions/5)
    @org.springframework.web.bind.annotation.PutMapping("/{id}")
    public Transaction update(@PathVariable int id, @RequestBody Transaction transaction) {
        return transactionService.updateTransaction(id, transaction);
    }

    // 5. DELETE Request - Delete Transaction (URL: http://localhost:8082/api/transactions/5)
    @org.springframework.web.bind.annotation.DeleteMapping("/{id}")
    public void delete(@PathVariable int id) {
        transactionService.deleteTransaction(id);
    }
    // 6. GET CSV Export - (URL: http://localhost:8082/api/transactions/export)
    @GetMapping("/export")
    public void exportToCSV(jakarta.servlet.http.HttpServletResponse response) throws java.io.IOException {
        // File ka naam aur type set karo
        response.setContentType("text/csv");
        response.setHeader("Content-Disposition", "attachment; filename=budget_report_2026.csv");

        // Saara data database se nikalo
        List<Transaction> transactions = transactionService.getAllTransactions();

        // CSV Writer start karo
        java.io.PrintWriter writer = response.getWriter();
        
        // CSV ke Headers (Column Names)
        writer.println("ID,Category,Type,Amount,Date,Description");

        // Har ek transaction ko row me convert karo
        for (Transaction t : transactions) {
            writer.println(String.format("%d,%s,%s,%.2f,%s,%s", 
                t.getId(),
                t.getCategory().replace(",", " "), // Taaki comma se CSV break na ho
                t.getType(),
                t.getAmount(),
                t.getDate().toString(),
                t.getDescription() != null ? t.getDescription().replace(",", " ") : ""
            ));
        }
        
        writer.flush();
        writer.close();
    }
}