interface IUser {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  isEmailVerified: boolean;
  role: "customer" | "staff" | "manager" | "admin";
  mfaEnabled?: boolean;
  mfaRequired?: boolean;
  twoFactorPrompt?: boolean;
  createdAt: Date;
  updatedAt: Date;
}
