export interface User {
  _id?: string;
  email: string;
  password: string;
  name: string;
  role?: "user" | "admin";
  createdAt: Date;
}

export interface UserInsert {
  email: string;
  password: string;
  name: string;
  role?: "user" | "admin";
  createdAt: Date;
}
