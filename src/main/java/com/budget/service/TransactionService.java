package com.budget.service;


import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.budget.model.Transaction;
import com.budget.repository.TransactionRepository;

@Service // Spring ko batata hai ki ye business logic layer hai
public class TransactionService {

    @Autowired // Automatic repository ka object yahan inject kar dega (Dependency Injection)
    private TransactionRepository transactionRepository;

    // Saari transactions nikalne ke liye method
    public List<Transaction> getAllTransactions() {
        return transactionRepository.findAll();
    }

    // Kisi ek specific user ki transactions nikalne ke liye custom method
    public List<Transaction> getTransactionsByUserId(int userId) {
        return transactionRepository.findByUserId(userId);
    }

    // Nayi transaction save karne ke liye method
    public Transaction saveTransaction(Transaction transaction) {
        // Business rule check (Optional): Jaise date agar khali hai toh aaj ki date set kar do
        if (transaction.getDate() == null) {
            transaction.setDate(java.time.LocalDate.now());
        }
        return transactionRepository.save(transaction);
    }
    // 1. Transaction Delete karne ke liye
    public void deleteTransaction(int id) {
        transactionRepository.deleteById(id);
    }

    // 2. Existing Transaction Update karne ke liye
    public Transaction updateTransaction(int id, Transaction updatedTransaction) {
        return transactionRepository.findById(id).map(transaction -> {
            transaction.setCategory(updatedTransaction.getCategory());
            transaction.setType(updatedTransaction.getType());
            transaction.setAmount(updatedTransaction.getAmount());
            transaction.setDescription(updatedTransaction.getDescription());
            if (updatedTransaction.getDate() != null) {
                transaction.setDate(updatedTransaction.getDate());
            }
            return transactionRepository.save(transaction);
        }).orElseThrow(() -> new RuntimeException("Transaction not found with id " + id));
    }
}
