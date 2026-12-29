export type Equipment = {
  id: string;
  name: string;
  description: string;
  available: number;
  quantity: number;
  location: string;
};
export type Loan = {
  id: string;
  resourceId: string;
  quantity: number;
  status: string;
  username?: string;
  createdAt?: string;
};
