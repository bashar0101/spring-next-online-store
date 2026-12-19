package com.mystore.email;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class EmailListener {

    private static final Logger log = LoggerFactory.getLogger(EmailListener.class);

    private final EmailSender emailSender;

    public EmailListener(EmailSender emailSender) {
        this.emailSender = emailSender;
    }

    // AFTER_COMMIT: if the transaction rolls back, no email is sent for a user that does not exist.
    // @Async: the HTTP request does not wait for the mail server.
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onEmail(EmailMessage message) {
        try {
            emailSender.send(message);
        } catch (RuntimeException e) {
            log.error("Could not send email \"{}\"", message.subject(), e);
        }
    }
}
