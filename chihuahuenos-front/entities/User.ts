export interface User {
  id: string;
  userName: string;
  userEmail: string;
  userPhoneNumber?: string;
  userRoles?: string[];
}
