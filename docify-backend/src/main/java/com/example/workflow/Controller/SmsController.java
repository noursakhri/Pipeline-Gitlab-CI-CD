package com.example.workflow.Controller;
import com.example.workflow.CamundaServices.SmsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/sms")
public class SmsController {

    @Autowired
    private SmsService smsService;

    @PostMapping("/send")
    public String sendSms(
            @RequestParam(name = "to") String to,
            @RequestParam(name = "message") String message
    ) {
        smsService.sendSms(to, message);
        return "SMS envoyé à " + to;
    }

}
