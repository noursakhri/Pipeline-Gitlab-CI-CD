package com.example.workflow.Repository;

import com.example.workflow.Entity.Notification;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;  // <-- correct import ici
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends CrudRepository<Notification, Long> {

    @Query("SELECT n FROM Notification n WHERE n.user.id = :userId ORDER BY n.createdAt DESC")
    List<Notification> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);
    // For counting unread notifications
    long countByUserIdAndIsreadFalse(Long userId);

    // For finding unread notifications
    List<Notification> findByUserIdAndIsreadFalse(Long userId);
}
