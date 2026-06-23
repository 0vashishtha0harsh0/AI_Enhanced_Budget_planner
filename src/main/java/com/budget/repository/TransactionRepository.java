package com.budget.repository;

import com.budget.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
    
    // Custom Query Method: Spring Boot methods ke naam se SQL query samajh jata hai!
    // Yeh query chalayega: SELECT * FROM transactions WHERE user_id = ?
    List<Transaction> findByUserId(int userId);
}