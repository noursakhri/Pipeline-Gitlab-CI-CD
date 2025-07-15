export interface SignUpDTOResponse<T> {
  status: string;  // "success" ou "error"
  message: string | null;
  data: T | null;
}
