package com.example.workflow.Service;

import com.example.workflow.Entity.SubmissionLink;

public interface EmailService {
    void sendSubmissionLink(SubmissionLink submissionLink, String baseUrl);
}
