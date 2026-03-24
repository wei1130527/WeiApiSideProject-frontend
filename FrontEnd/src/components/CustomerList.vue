<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { customerApi } from '../api/customer';
import { linebotApi } from '../api/linebot';
import type { Customer, CreateCustomerRequest, UpdateCustomerRequest } from '../types/customer';

const customers = ref<Customer[]>([]);
const loading = ref(false);
const error = ref('');
const showModal = ref(false);
const showBroadcastModal = ref(false);
const editingCustomer = ref<Customer | null>(null);
const broadcastMessage = ref('');
const broadcastLoading = ref(false);

const formData = ref<CreateCustomerRequest>({
  startTime: '',
  endTime: '',
  memo: '',
  customerName: '',
});

const loadCustomers = async () => {
  loading.value = true;
  error.value = '';
  try {
    customers.value = await customerApi.getOverview();
  } catch (e) {
    error.value = 'Failed to load customers';
    console.error(e);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  editingCustomer.value = null;
  formData.value = {
    startTime: '',
    endTime: '',
    memo: '',
    customerName: '',
  };
  showModal.value = true;
};

const openEditModal = (customer: Customer) => {
  editingCustomer.value = customer;
  formData.value = {
    startTime: new Date(customer.startTime).toISOString().slice(0, 16),
    endTime: new Date(customer.endTime).toISOString().slice(0, 16),
    memo: customer.memo,
    customerName: customer.customerName,
  };
  showModal.value = true;
};

const handleSubmit = async () => {
  try {
    if (editingCustomer.value) {
      const request: UpdateCustomerRequest = {
        idCustomer: editingCustomer.value.idCustomer,
        startTime: formData.value.startTime,
        endTime: formData.value.endTime,
        memo: formData.value.memo,
        customerName: formData.value.customerName,
      };
      await customerApi.update(editingCustomer.value.idCustomer, request);
    } else {
      const request: CreateCustomerRequest = {
        startTime: formData.value.startTime,
        endTime: formData.value.endTime,
        memo: formData.value.memo,
        customerName: formData.value.customerName,
      };
      await customerApi.create(request);
    }
    showModal.value = false;
    await loadCustomers();
  } catch (e) {
    error.value = editingCustomer.value ? 'Failed to update customer' : 'Failed to create customer';
    console.error(e);
  }
};

const handleDelete = async (idCustomer: number) => {
  if (!confirm('Are you sure you want to delete this customer?')) return;
  
  try {
    await customerApi.delete(idCustomer);
    await loadCustomers();
  } catch (e) {
    error.value = 'Failed to delete customer';
    console.error(e);
  }
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString('zh-TW');
};

const openBroadcastModal = () => {
  broadcastMessage.value = '';
  showBroadcastModal.value = true;
};

const handleBroadcast = async () => {
  if (!broadcastMessage.value.trim()) {
    error.value = '訊息內容不能為空';
    return;
  }

  broadcastLoading.value = true;
  error.value = '';

  try {
    await linebotApi.broadcast({ message: broadcastMessage.value });
    showBroadcastModal.value = false;
    alert('訊息已成功廣播給所有好友！');
  } catch (e) {
    error.value = '廣播失敗，請稍後再試';
    console.error(e);
  } finally {
    broadcastLoading.value = false;
  }
};

onMounted(() => {
  loadCustomers();
});
</script>

<template>
  <div class="container">
    <h1>Customer Management</h1>
    
    <div v-if="error" class="error">{{ error }}</div>
    
    <div class="button-group">
      <button @click="openCreateModal" class="btn btn-primary">Add Customer</button>
      <button @click="openBroadcastModal" class="btn btn-success">📢 廣播訊息</button>
    </div>
    
    <div v-if="loading" class="loading">Loading...</div>
    
    <table v-else class="table">
      <thead>
        <tr>
          <th>ID</th>
          <th>Customer Name</th>
          <th>Start Time</th>
          <th>End Time</th>
          <th>Memo</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="customer in customers" :key="customer.idCustomer">
          <td>{{ customer.idCustomer }}</td>
          <td>{{ customer.customerName }}</td>
          <td>{{ formatDate(customer.startTime) }}</td>
          <td>{{ formatDate(customer.endTime) }}</td>
          <td>{{ customer.memo }}</td>
          <td>
            <button @click="openEditModal(customer)" class="btn btn-sm">Edit</button>
            <button @click="handleDelete(customer.idCustomer)" class="btn btn-sm btn-danger">Delete</button>
          </td>
        </tr>
        <tr v-if="customers.length === 0">
          <td colspan="5" class="no-data">No customers found</td>
        </tr>
      </tbody>
    </table>

    <!-- Modal -->
    <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
      <div class="modal">
        <h2>{{ editingCustomer ? 'Edit Customer' : 'Add Customer' }}</h2>
                <div class="form-group">
                  <label>Customer Name</label>
                  <input type="text" v-model="formData.customerName" required />
                </div>
        
        <div class="form-group">
          <label>Start Time</label>
          <input type="datetime-local" v-model="formData.startTime" required />
        </div>
        
        <div class="form-group">
          <label>End Time</label>
          <input type="datetime-local" v-model="formData.endTime" required />
        </div>
        
        <div class="form-group">
          <label>Memo</label>
          <textarea v-model="formData.memo" rows="4"></textarea>
        </div>
        
        <div class="modal-actions">
          <button @click="showModal = false" class="btn">Cancel</button>
          <button @click="handleSubmit" class="btn btn-primary">{{ editingCustomer ? 'Update' : 'Create' }}</button>
        </div>
      </div>
    </div>

    <!-- Broadcast Modal -->
    <div v-if="showBroadcastModal" class="modal-overlay" @click.self="showBroadcastModal = false">
      <div class="modal">
        <h2>📢 廣播訊息給好友</h2>
        
        <div class="form-group">
          <label>訊息內容</label>
          <textarea v-model="broadcastMessage" rows="6" placeholder="請輸入要廣播的訊息內容..."></textarea>
        </div>
        
        <div class="modal-actions">
          <button @click="showBroadcastModal = false" class="btn">取消</button>
          <button @click="handleBroadcast" class="btn btn-primary" :disabled="broadcastLoading">
            {{ broadcastLoading ? '發送中...' : '發送' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

h1 {
  margin-bottom: 20px;
}

.error {
  background: #fee;
  color: #c00;
  padding: 10px;
  border-radius: 4px;
  margin-bottom: 15px;
}

.loading {
  text-align: center;
  padding: 20px;
  color: #666;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  background: #e0e0e0;
  margin-right: 8px;
}

.btn-primary {
  background: #007bff;
  color: white;
}

.btn-success {
  background: #28a745;
  color: white;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.button-group {
  display: flex;
  gap: 10px;
  margin-bottom: 15px;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 0.875rem;
}

.table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 15px;
}

.table th,
.table td {
  border: 1px solid #ddd;
  padding: 12px;
  text-align: left;
}

.table th {
  background: #f5f5f5;
  font-weight: 600;
}

.table tbody tr:hover {
  background: #f9f9f9;
}

.no-data {
  text-align: center;
  color: #666;
  padding: 30px;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  padding: 30px;
  border-radius: 8px;
  width: 100%;
  max-width: 500px;
}

.modal h2 {
  margin-top: 0;
  margin-bottom: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  font-weight: 500;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  box-sizing: border-box;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}
</style>
