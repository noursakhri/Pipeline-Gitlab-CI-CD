export interface UserNotification {
    id: number;
    title: string;
    description: string;
    isread: boolean;
    createdAt: string; // LocalDateTime est renvoyé comme string JSON (ex : "2024-08-11T13:23:44")
    user?: any;        // à typer si besoin
    workflow?: any;    // à typer si besoin
}
