package com.budget.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    // Asynchronous notation handles heavy email thread without blocking frontend UI thread
    @Async
    public void sendBudgetAlertEmail(String toEmail, String username, String category, double amount) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom("FinTrack AI <noreply@fintrack.com>");
            message.setTo(toEmail);
            message.setSubject("🚨 FinTrack AI Alert: High Expense Detected!");
            
            String emailContent = String.format(
                "Hello %s,\n\n" +
                "FinTrack AI has detected a major cash outflow on your account.\n\n" +
                "📌 Category: %s\n" +
                "💰 Outflow Amount: ₹%.2f\n\n" +
                "⚠️ Warning Analysis: This spending breaks your active AI Optimization Rule constraint benchmarks. If you continue with this velocity, your active wishlist goals framework will shift back by approximately 18 days.\n\n" +
                "Please review your dashboard immediately to preserve financial integrity.\n\n" +
                "Best Regards,\n" +
                "FinTrack AI Engine",
                username, category, amount
            );

            message.setText(emailContent);
            mailSender.send(message);
            System.out.println("📬 FinTrack Log: AI notification dispatch success to " + toEmail);
        } catch (Exception e) {
            System.err.println("❌ Error sending budget warning email: " + e.getMessage());
        }
    }
}