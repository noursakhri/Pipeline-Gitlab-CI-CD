package com.example.workflow.Controller;

import com.example.workflow.Entity.Notification;
import com.example.workflow.Repository.NotificationRepository;
import lombok.AllArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@AllArgsConstructor
@Slf4j
@RequestMapping("api/notifications")
public class NotificationController {
    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private NotificationRepository notificationRepository;

    @GetMapping("/user/{userId}")
    public List<Notification> getNotificationsByUser(@PathVariable("userId") Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @GetMapping("/unread/count/{userId}")
    public long getUnreadNotificationsCount(@PathVariable("userId") Long userId) {
        return notificationRepository.countByUserIdAndIsreadFalse(userId);
    }

    @PostMapping("/mark-as-read/{notificationId}")
    public void markAsRead(@PathVariable("notificationId") Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(notification -> {
            notification.setIsread(true);
            notification.setReadAt(LocalDateTime.now());
            notificationRepository.save(notification);
        });
    }

    @PostMapping("/mark-all-as-read/{userId}")
    public void markAllAsRead(@PathVariable("userId") Long userId) {
        List<Notification> unreadNotifications = notificationRepository.findByUserIdAndIsreadFalse(userId);
        unreadNotifications.forEach(notification -> {
            notification.setIsread(true);
            notification.setReadAt(LocalDateTime.now());
        });
        notificationRepository.saveAll(unreadNotifications);
    }
}