import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserNotification } from '../../Models/UserNotification';
import { NotificationService } from '../../Services/notification.service';
import { UserService } from '../../Services/user.service';

@Component({
  selector: 'app-notification-component',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification-component.component.html',
  styleUrls: ['./notification-component.component.css']
})
export class NotificationComponentComponent implements OnInit {
  notifications: UserNotification[] = [];
  groupedNotifications: { [dateKey: string]: UserNotification[] } = {};
  isCollapsed = false;
  userId!: number;

  constructor(
    private notificationService: NotificationService,
    private userService: UserService
  ) {}

  ngOnInit(): void {
    this.loadCurrentUser();
  }

  loadCurrentUser(): void {
    this.userService.getCurrentUser().subscribe(user => {
      this.userId = user.id;
      this.fetchNotifications();
    });
  }

  fetchNotifications(): void {
    this.notificationService.getNotificationsByUser(this.userId).subscribe(data => {
      this.notifications = data;
      this.groupNotificationsByDate();
    });
  }

  groupNotificationsByDate(): void {
    this.groupedNotifications = {};

    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    this.notifications.forEach(notification => {
      const date = new Date(notification.createdAt);

      let dateKey: string;

      if (this.isSameDate(date, today)) {
        dateKey = 'Aujourd’hui';
      } else if (this.isSameDate(date, yesterday)) {
        dateKey = 'Hier';
      } else {
        dateKey = date.toLocaleDateString('fr-FR', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      }

      if (!this.groupedNotifications[dateKey]) {
        this.groupedNotifications[dateKey] = [];
      }
      this.groupedNotifications[dateKey].push(notification);
    });
  }

  isSameDate(date1: Date, date2: Date): boolean {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  }

  markAsRead(notification: UserNotification): void {

  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  getSortedDateKeys(): string[] {
    return Object.keys(this.groupedNotifications).sort((a, b) => {
      return new Date(b).getTime() - new Date(a).getTime();
    });
  }
}
