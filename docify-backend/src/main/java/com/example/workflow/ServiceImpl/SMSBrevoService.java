package com.example.workflow.ServiceImpl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import sendinblue.ApiClient;
import sendinblue.Configuration;
import sibApi.TransactionalSmsApi;
import sibModel.SendTransacSms;

@Service
@Slf4j
public class SMSBrevoService {

    private final TransactionalSmsApi smsApi;
    private final boolean simulate;

    public SMSBrevoService(@Value("${brevo.api-key}") String apiKey,
                           @Value("${brevo.simulate}") boolean simulate) {

        this.simulate = simulate;
        ApiClient defaultClient = Configuration.getDefaultApiClient();
        defaultClient.setApiKey(apiKey);

        if (simulate) {
            // Active le mode simulation avec le header X-Sib-Sandbox
            defaultClient.addDefaultHeader("X-Sib-Sandbox", "drop");
            log.info("Mode simulation activé pour l'envoi des SMS.");
        }

        this.smsApi = new TransactionalSmsApi(defaultClient);
    }

    public void sendSms(String phoneNumber, String message) {
        SendTransacSms sms = new SendTransacSms();
        sms.setSender("Docify");
        sms.setRecipient(phoneNumber);
        sms.setContent(message);

        try {
            smsApi.sendTransacSms(sms);
            log.info("SMS envoyé à {}", phoneNumber);
        } catch (Exception e) {
            log.error("Erreur lors de l'envoi du SMS : ", e);
        }
    }
}
