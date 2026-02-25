<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import InventoryForm from './InventoryForm.vue';

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  lastUpdated: string;
}

const inventory = ref<InventoryItem[]>([]);
const isLoading = ref(true);
const error = ref<string | null>(null);

const fetchInventory = async () => {
  isLoading.value = true;
  try {
    const response = await fetch('/api/inventory');
    if (!response.ok) throw new Error('Failed to fetch inventory');
    inventory.value = await response.json();
  } catch (err) {
    error.value = (err as Error).message;
  } finally {
    isLoading.value = false;
  }
};

const isFormOpen = ref(false);
const editingItem = ref<InventoryItem | undefined>(undefined);
const searchQuery = ref('');

onMounted(() => {
  fetchInventory();
  if (typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const search = urlParams.get('search');
    if (search) {
      searchQuery.value = search;
    }
  }
});

const filteredInventory = computed(() => {
  return inventory.value.filter(item => 
    item.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    item.category.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const openAddModal = () => {
  editingItem.value = undefined;
  isFormOpen.value = true;
};

const openEditModal = (item: InventoryItem) => {
  editingItem.value = { ...item };
  isFormOpen.value = true;
};

const saveItem = async (itemData: InventoryItem) => {
  try {
    const isEditing = !!itemData.id;
    const url = isEditing ? `/api/inventory/${itemData.id}` : '/api/inventory';
    const method = isEditing ? 'PUT' : 'POST';

    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itemData),
    });

    if (!response.ok) throw new Error(`Failed to ${isEditing ? 'update' : 'create'} item`);
    
    await fetchInventory(); // Refresh list
    isFormOpen.value = false;
  } catch (err) {
    alert((err as Error).message);
  }
};

const deleteItem = async (id: string) => {
  if (!confirm('Are you sure you want to delete this item?')) return;
  
  try {
    const response = await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Failed to delete item');
    
    await fetchInventory(); // Refresh list
  } catch (err) {
    alert((err as Error).message);
  }
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString();
};
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div>
        <h1 class="text-3xl font-bold font-sans text-slate-800">Inventory Management</h1>
        <p class="text-slate-500">Track and report medical supplies availability.</p>
      </div>
      <button 
        @click="openAddModal"
        class="px-6 py-3 medical-gradient text-white font-bold rounded-2xl shadow-lg shadow-medical-primary/20 hover:shadow-medical-primary/40 transition-all flex items-center gap-2 group"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 transform group-hover:rotate-90 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
        </svg>
        Add New Item
      </button>
    </div>

    <!-- Loading/Error States -->
    <div v-if="isLoading" class="flex justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-medical-primary border-t-transparent"></div>
    </div>
    
    <div v-else-if="error" class="bg-red-50 text-red-600 p-6 rounded-3xl border border-red-100 flex items-center gap-3">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <span>Error: {{ error }}</span>
      <button @click="fetchInventory" class="ml-auto underline font-bold">Retry</button>
    </div>

    <template v-else>
      <!-- Stats summary -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div v-for="stat in [
          { label: 'Total Items', value: inventory.length.toString(), color: 'bg-medical-primary' },
          { label: 'Low Stock', value: inventory.filter(i => i.quantity < 50).length.toString(), color: 'bg-orange-500' },
          { label: 'Categories', value: new Set(inventory.map(i => i.category)).size.toString(), color: 'bg-indigo-500' },
          { label: 'Recent Updates', value: '12', color: 'bg-teal-500' }
        ]" :key="stat.label" class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <p class="text-sm font-semibold text-slate-500 mb-1 uppercase tracking-wider">{{ stat.label }}</p>
          <div class="flex items-end gap-2">
            <span class="text-3xl font-bold text-slate-800">{{ stat.value }}</span>
            <div :class="['w-2 h-2 rounded-full mb-2', stat.color]"></div>
          </div>
        </div>
      </div>

      <!-- Search and Table -->
      <div class="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden font-sans">
        <div class="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between gap-4">
          <div class="relative flex-1">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Search products, category..." 
              class="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-medical-primary/20 outline-none transition-all"
            />
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left">
            <thead>
              <tr class="bg-slate-50/50">
                <th class="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Product Name</th>
                <th class="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Category</th>
                <th class="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Stock Level</th>
                <th class="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider">Last Updated</th>
                <th class="px-6 py-4 text-sm font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 font-sans">
              <tr v-if="filteredInventory.length === 0" class="hover:bg-slate-50/50 transition-colors">
                <td colspan="5" class="px-6 py-12 text-center text-slate-400">
                  No items found. Click "Add New Item" to get started.
                </td>
              </tr>
              <tr v-for="item in filteredInventory" :key="item.id" class="hover:bg-slate-50/50 transition-colors group">
                <td class="px-6 py-5">
                  <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-xl bg-medical-accent/10 flex items-center justify-center text-medical-primary">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                      </svg>
                    </div>
                    <div>
                      <p class="font-bold text-slate-700 font-sans">{{ item.name }}</p>
                      <p class="text-xs text-slate-400 truncate w-24" :title="item.id">ID: {{ item.id }}</p>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-5 text-sans">
                  <span class="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold font-sans">
                    {{ item.category }}
                  </span>
                </td>
                <td class="px-6 py-5">
                  <div class="flex items-center gap-2">
                    <span :class="['font-bold font-sans', item.quantity < 50 ? 'text-red-500' : 'text-slate-700']">
                      {{ item.quantity }}
                    </span>
                    <span class="text-xs text-slate-400">{{ item.unit }}</span>
                  </div>
                  <div class="w-24 h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                    <div 
                      class="h-full rounded-full transition-all duration-500"
                      :class="[item.quantity < 50 ? 'bg-red-500' : 'bg-medical-primary']"
                      :style="{ width: Math.min((item.quantity / 500) * 100, 100) + '%' }"
                    ></div>
                  </div>
                </td>
                <td class="px-6 py-5 text-sm text-slate-500 font-sans">
                  {{ formatDate(item.lastUpdated) }}
                </td>
                <td class="px-6 py-5 text-right">
                  <div class="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      @click="openEditModal(item)"
                      class="p-2 rounded-lg bg-medical-accent/10 text-medical-primary hover:bg-medical-primary hover:text-white transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button 
                      @click="deleteItem(item.id)"
                      class="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-all"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <InventoryForm 
      v-if="isFormOpen" 
      :isOpen="isFormOpen"
      :item="editingItem"
      @close="isFormOpen = false"
      @save="saveItem"
    />
  </div>
</template>

<style scoped>
.font-sans {
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}
</style>
