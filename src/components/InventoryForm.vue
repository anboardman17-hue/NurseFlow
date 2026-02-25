<script setup lang="ts">
import { ref, onMounted, defineProps, defineEmits } from 'vue';

interface InventoryItem {
  id?: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  lastUpdated: string;
}

const props = defineProps<{
  item?: InventoryItem;
  isOpen: boolean;
}>();

const emit = defineEmits(['close', 'save']);

const formData = ref<InventoryItem>({
  name: '',
  category: 'Supplies',
  quantity: 0,
  unit: 'units',
  lastUpdated: new Date().toISOString()
});

onMounted(() => {
  if (props.item) {
    formData.value = { ...props.item };
  }
});

const categories = ['Supplies', 'Medications', 'Equipment', 'PPE', 'Sanitation'];
const units = ['units', 'boxes', 'vials', 'pairs', 'packs'];

const submitForm = () => {
  formData.value.lastUpdated = new Date().toISOString();
  emit('save', { ...formData.value });
};
</script>

<template>
  <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/20 backdrop-blur-sm">
    <div class="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
      <div class="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-medical-bg/30">
        <h3 class="text-xl font-bold text-slate-800">{{ item?.id ? 'Edit Item' : 'Add New Item' }}</h3>
        <button @click="$emit('close')" class="text-slate-400 hover:text-slate-600 transition-colors">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <form @submit.prevent="submitForm" class="p-6 space-y-4">
        <div>
          <label class="block text-sm font-semibold text-slate-600 mb-1">Item Name</label>
          <input 
            v-model="formData.name" 
            type="text" 
            required
            class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-medical-primary focus:ring-2 focus:ring-medical-primary/20 outline-none transition-all"
            placeholder="e.g. Surgical Masks"
          />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-semibold text-slate-600 mb-1">Category</label>
            <select 
              v-model="formData.category"
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-medical-primary focus:ring-2 focus:ring-medical-primary/20 outline-none transition-all bg-white"
            >
              <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-semibold text-slate-600 mb-1">Unit</label>
            <select 
              v-model="formData.unit"
              class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-medical-primary focus:ring-2 focus:ring-medical-primary/20 outline-none transition-all bg-white"
            >
              <option v-for="u in units" :key="u" :value="u">{{ u }}</option>
            </select>
          </div>
        </div>

        <div>
          <label class="block text-sm font-semibold text-slate-600 mb-1">Quantity</label>
          <input 
            v-model.number="formData.quantity" 
            type="number" 
            min="0"
            required
            class="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-medical-primary focus:ring-2 focus:ring-medical-primary/20 outline-none transition-all"
          />
        </div>

        <div class="pt-4 flex gap-3">
          <button 
            type="button" 
            @click="$emit('close')"
            class="flex-1 px-4 py-3 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 transition-all font-sans"
          >
            Cancel
          </button>
          <button 
            type="submit"
            class="flex-1 px-4 py-3 rounded-xl medical-gradient text-white font-bold shadow-lg shadow-medical-primary/20 hover:shadow-medical-primary/40 transition-all font-sans"
          >
            {{ item?.id ? 'Save Changes' : 'Create Item' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
