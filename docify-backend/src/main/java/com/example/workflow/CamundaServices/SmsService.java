package com.example.workflow.CamundaServices;
import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class SmsService {
    @Value("${twilio.account.sid}")
    private String accountSid;

    @Value("${twilio.auth.token}")
    private String authToken;

    @Value("${twilio.phone.number}")
    private String fromNumber;

    public void sendSms(String to, String messageBody) {
        Twilio.init(accountSid, authToken);

        Message message = Message.creator(
                        new com.twilio.type.PhoneNumber(to),      // numéro du destinataire
                        new com.twilio.type.PhoneNumber(fromNumber), // ton numéro Twilio
                        messageBody)
                .create();

        System.out.println("SMS envoyé ! SID: " + message.getSid());
    }
}

