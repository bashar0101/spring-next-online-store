package com.mystore.email;

import com.mystore.config.AppProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;

@Configuration
public class EmailConfig {

    private static final Logger log = LoggerFactory.getLogger(EmailConfig.class);

    @Bean
    EmailSender emailSender(JavaMailSender mailSender, AppProperties properties,
                            @Value("${spring.mail.host}") String host) {
        if (host.isBlank()) {
            log.warn("SMTP_HOST is not set: emails are printed here instead of being sent");
            return message -> log.info("EMAIL to {}\nSubject: {}\n\n{}",
                    message.to(), message.subject(), message.text());
        }
        return message -> {
            SimpleMailMessage mail = new SimpleMailMessage();
            mail.setFrom(properties.mailFrom());
            mail.setTo(message.to());
            mail.setSubject(message.subject());
            mail.setText(message.text());
            mailSender.send(mail);
        };
    }
}
