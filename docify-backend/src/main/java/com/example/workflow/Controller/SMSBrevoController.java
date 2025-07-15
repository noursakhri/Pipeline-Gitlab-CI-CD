package com.example.workflow.Controller;


import com.example.workflow.ServiceImpl.SMSBrevoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/sms")
@RequiredArgsConstructor
public class SMSBrevoController {

    private final SMSBrevoService smsBrevoService;

    @PostMapping("/send")
    public ResponseEntity<String> sendSms(
            @RequestParam(name = "phoneNumber") String phoneNumber,
            @RequestParam(name = "message") String message) {
        smsBrevoService.sendSms(phoneNumber, message);
        return ResponseEntity.ok("SMS envoyé avec succès");
    }
}
