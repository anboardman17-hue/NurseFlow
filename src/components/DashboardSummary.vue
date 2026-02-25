<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';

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

const fetchInventory = async () => {
  try {
    const response = await fetch('/api/inventory');
    if (response.ok) {
      inventory.value = await response.json();
    }
  } catch (err) {
    console.error('Failed to fetch dashboard stats', err);
  } finally {
    isLoading.value = false;
  }
};

onMounted(fetchInventory);

const lowStockItems = computed(() => inventory.value.filter(i => i.quantity < 50));
const totalCategories = computed(() => new Set(inventory.value.map(i => i.category)).size);
</script>

<template>
  <div class="space-y-8 pb-12">
    <div>
      <h1 class="text-4xl font-bold font-sans text-slate-800 tracking-tight">Standardized Reporting</h1>
      <p class="text-slate-500 mt-2 text-lg">NurseFlow medical facility dashboard overview.</p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div class="glass p-8 rounded-[2rem] relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-medical-primary/10 rounded-full blur-2xl group-hover:bg-medical-primary/20 transition-all"></div>
        <p class="text-slate-500 font-bold text-sm uppercase tracking-widest mb-4">Inventory Items</p>
        <div class="flex items-baseline gap-3">
          <span class="text-5xl font-black text-slate-800 tracking-tighter">{{ inventory.length }}</span>
          <span class="text-slate-400 font-medium">SKUs trackable</span>
        </div>
      </div>

      <div class="glass p-8 rounded-[2rem] relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl group-hover:bg-orange-500/20 transition-all"></div>
        <p class="text-slate-500 font-bold text-sm uppercase tracking-widest mb-4">Critical Stock</p>
        <div class="flex items-baseline gap-3">
          <span class="text-5xl font-black text-orange-500 tracking-tighter">{{ lowStockItems.length }}</span>
          <span class="text-slate-400 font-medium">requires replenishment</span>
        </div>
      </div>

      <div class="medical-gradient p-8 rounded-[2rem] relative overflow-hidden shadow-2xl shadow-medical-primary/20 group hover:scale-[1.02] transition-all duration-300">
        <div class="absolute -right-4 -top-4 w-24 h-24 bg-white/20 rounded-full blur-2xl group-hover:bg-white/30 transition-all"></div>
        <p class="text-white/70 font-bold text-sm uppercase tracking-widest mb-4">Active Categories</p>
        <div class="flex items-baseline gap-3 text-white">
          <span class="text-5xl font-black tracking-tighter">{{ totalCategories }}</span>
          <span class="text-white/70 font-medium">operational sectors</span>
        </div>
      </div>
    </div>

    <!-- Main Content Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Recent Activity / Low Stock -->
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div class="flex justify-between items-center mb-8">
            <h3 class="text-2xl font-bold text-slate-800">Alerts & Warnings</h3>
            <a href="/inventory" class="text-medical-primary font-bold text-sm hover:underline">View All Inventory</a>
          </div>

          <div v-if="isLoading" class="space-y-4">
             <div v-for="i in 3" :key="i" class="h-20 bg-slate-50 rounded-2xl animate-pulse"></div>
          </div>

          <div v-else-if="lowStockItems.length === 0" class="py-12 text-center">
            <div class="w-16 h-16 bg-medical-accent/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-medical-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p class="text-slate-500 font-medium">All stock levels are optimal.</p>
          </div>

          <div v-else class="space-y-4">
            <div v-for="item in lowStockItems.slice(0, 5)" :key="item.id" class="flex items-center justify-between p-5 rounded-2xl bg-orange-50 border border-orange-100 group hover:bg-orange-100 transition-colors">
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-orange-500">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div>
                  <p class="font-bold text-slate-800">{{ item.name }}</p>
                  <p class="text-xs text-orange-600 font-semibold uppercase tracking-wider">Low Stock: {{ item.quantity }} {{ item.unit }}</p>
                </div>
              </div>
              <a :href="`/inventory?search=${item.name}`" class="px-4 py-2 bg-white rounded-xl text-orange-500 font-bold text-sm shadow-sm hover:shadow-md transition-all">Restock</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions Sidebar -->
      <div class="space-y-6">
        <div class="bg-slate-900 p-8 rounded-[2.5rem] text-white overflow-hidden relative">
          <div class="absolute -right-10 -bottom-10 w-40 h-40 bg-medical-primary/20 rounded-full blur-[60px]"></div>
          <h3 class="text-2xl font-bold mb-6 relative z-10">Quick Actions</h3>
          <div class="space-y-3 relative z-10">
            <button class="w-full p-4 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center gap-4 transition-all group">
              <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <span class="font-bold">New Report</span>
            </button>
            <a href="/inventory" class="w-full p-4 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center gap-4 transition-all group">
              <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <span class="font-bold">Add Supplies</span>
            </a>
            <button class="w-full p-4 bg-white/10 hover:bg-white/20 rounded-2xl flex items-center gap-4 transition-all group">
              <div class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <span class="font-bold">Patient Intake</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
