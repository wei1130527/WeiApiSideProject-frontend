import axios from 'axios';
import type { Customer, CreateCustomerRequest, UpdateCustomerRequest } from '../types/customer';

const api = axios.create({
  baseURL: '/api/Customer',
});

export const customerApi = {
  async getOverview(): Promise<Customer[]> {
    const response = await api.get<Customer[]>('/OverView');
    return response.data;
  },

  async getDetail(idCustomer: number): Promise<Customer> {
    const response = await api.get<Customer>(`/Detail/${idCustomer}`);
    return response.data;
  },

  async create(request: CreateCustomerRequest): Promise<void> {
    await api.post('/Create', request);
  },

  async update(idCustomer: number, request: UpdateCustomerRequest): Promise<void> {
    await api.put(`/Update/${idCustomer}`, request);
  },

  async delete(idCustomer: number): Promise<void> {
    await api.delete(`/Delete/${idCustomer}`);
  },
};
