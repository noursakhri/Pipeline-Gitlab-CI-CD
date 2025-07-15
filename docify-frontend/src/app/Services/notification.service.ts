// src/app/services/notification.service.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserNotification } from '../Models/UserNotification';

@Injectable({
    providedIn: 'root'
})
export class NotificationService {
    private baseUrl = 'http://localhost:8080/api/notifications'; // adapte selon ton port

    constructor(private http: HttpClient) { }

    getNotificationsByUser(userId: number): Observable<UserNotification[]> {
        return this.http.get<UserNotification[]>(`${this.baseUrl}/user/${userId}`);
    }

  getUnreadNotificationsCount(userId: number): Observable<number> {
    return this.http.get<number>(`${this.baseUrl}/unread/count/${userId}`);
  }

  markAsRead(notificationId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/mark-as-read/${notificationId}`, null);
  }

  markAllAsRead(userId: number): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/mark-all-as-read/${userId}`, null);
  }

}
