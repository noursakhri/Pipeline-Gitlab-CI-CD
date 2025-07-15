export class ActionHistorique {
    id!: number;
    userId!: number;
    dateAction!: string; // LocalDateTime sera récupéré sous forme de string
    typeAction!: string;
    details!: string;
}