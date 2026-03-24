export interface Customer {
  idCustomer: number;
  startTime: string;
  endTime: string;
  memo: string;
  customerName: string;
}

export interface CreateCustomerRequest {
  startTime: string;
  endTime: string;
  memo: string;
  customerName: string;
}

export interface UpdateCustomerRequest extends CreateCustomerRequest {
  idCustomer: number;
}
