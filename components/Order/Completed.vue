<template>
    <v-container fluid>
    
      <v-row v-if="order.length > 0">
        <v-col v-for="order in order" :key="order.id" cols="12">
          <v-card class=" pa-6">
            <v-row class="mb-4">
              <v-col cols="12" md="6">
                <div class="order-info">
                  <h3 class=" mb-3 text-center">ຂໍ້ມູນການສັ່ງ</h3>
                  <div class="info-item">
                    <span class="label">ເລກທີສັ່ງ:</span>
                    <span class="value">{{ order.orderNumber }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">ໂຕະ:</span>
                    <span class="value">{{ order.table.tableNumber }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">ລູກຄ້າ:</span>
                    <span class="value">{{ order.customer.username }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">ເບີໂທ:</span>
                    <span class="value">{{ order.customer.phone }}</span>
                  </div>
                </div>
              </v-col>
              <v-col cols="12" md="6">
                <h3 class=" mb-3 text-center">ສິນຄ້າ</h3>
                <v-divider></v-divider>
                <v-data-table
                  :headers="headers"
                  :items="order.orderItems"
                  :items-per-page="5"
                  hide-default-header
                  :hide-default-footer="true"
                  class="elevation-0 pa-0 mt-2"
                  mobile-breakpoint="0"
                >
                <template #item.image="{ item }">
                  <div class="py-2">
                    <v-img :src=" 'http://localhost:8080/' + item.image" height="40" width="40"></v-img>
                  </div>
                </template>
                <template #item.title="{ item }">
                  <div class="py-2" style="font-size: 12px;">
                    {{ item.title }}
                  </div>
                </template>
                <template #item.quantity="{ item }">
                  <div class="py-2" style="font-size: 12px;">
                    {{ item.quantity }}
                  </div>
                </template>
                <template #item.unitPrice="{ item }">
                  <div   style="font-size: 12px;">
                    {{ formatMoney(item.unitPrice) }}
                  </div>
                </template>
                <template #item.totalPrice="{ item }">
                  <div class="py-2" style="font-size: 12px;">
                    {{ formatMoney(item.totalPrice) }}
                  </div>
                </template>
            </v-data-table>
              </v-col>
              <v-col cols="12" md="6">
                <div class="order-info">
                  <h3 class=" mb-3 text-center">ເວລາ & ສະຖານະ</h3>
                  <div class="info-item">
                    <span class="label">ວັນທີ:</span>
                    <span class="value">{{ formatDate(order.orderDate) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">ເວລາ:</span>
                    <span class="value">{{ order.orderTime }}</span>
                  </div>
                  <div class="info-item">
                    <span class="label">ສະຖານະ:</span>
                    <v-chip
                    :color="getStatusColor(order.status)"
                      dark
                      small
                    >
                      {{ getStatusText(order.status) }}
                    </v-chip>
                  </div>
                  <div class="info-item" v-if="order.notes">
                    <span class="label">ໝາຍເຫດ:</span>
                    <span class="value">{{ order.notes }}</span>
                  </div>
                </div>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
      </v-row>

      <v-row v-else>
        <v-col cols="12">
          <v-card class="pa-6" elevation="0">
            <v-row>
              <v-col cols="12">
                <h3 class="text-center red--text">ບໍ່ມີການສັ່ງທີ່ສຳລັບເບິ່ງ</h3>
              </v-col>
            </v-row>
          </v-card>
        </v-col>
      </v-row>

    </v-container>
  </template>
  
  <script>
  // Assuming these utilities are correctly defined in '@/utils/useFormat'
  import { formatMoney, formatDate } from '@/utils/useFormat';
  
  export default {
    // Component name for better debugging and readability
    name: 'OrderReceipt',
  
    data() {
      return {
        headers: [
          { text: 'ຮູບ', value: 'image' },
          { text: 'ສິນຄ້າ', value: 'title' },
          { text: 'ຈຳນວນ', value: 'quantity' },
          { text: 'ລາຄາ', value: 'unitPrice' },
          { text: 'ລາຄາທັງໝົດ', value: 'totalPrice' },
        ],
        // It's good practice to initialize data properties, even if they are empty
        // to give a clear structure of what the component expects.
        order: []
      };
    },
  
    // Lifecycle hook: best place for initial data fetching
    async mounted() {
      // For demonstration, use the provided static data.
      // In a real application, you'd uncomment `this.getOrderDetails()`.
      this.getOrderDetails()
      // If you uncomment the following line, ensure this.$route and this.$axios are properly configured.
      // await this.getOrderDetails();
    },
  
    methods: {
      // Directly expose imported utility functions
      formatMoney,
      formatDate,
        
      /**
       * Determines the color of the status chip based on the order status.
       * @param {string} status - The current status of the order.
       * @returns {string} The Vuetify color name.
       */
      getStatusColor(status) {
        const colors = {
          PENDING: 'orange',
          CONFIRMED: 'blue',
          PREPARING: 'purple',
          READY: 'green',
          DELIVERED: 'success',
          CANCELLED: 'error',
        };
        return colors[status] || 'grey';
      },
  
      /**
       * Provides the localized text for the order status.
       * @param {string} status - The current status of the order.
       * @returns {string} The display text for the status.
       */
      getStatusText(status) {
        const texts = {
          PENDING: 'ລໍຖ້າ',
          CONFIRMED: 'ຢືນຢັນ',
          PREPARING: 'ກຳລັງກະກຽມ',
          READY: 'ພ້ອມແລ້ວ',
          DELIVERED: 'ສົ່ງແລ້ວ',
          CANCELLED: 'ຍົກເລີກ',
        };
        return texts[status] || status; // Fallback to raw status if text not found
      },
  
      /**
       * Fetches order details from the API.
       * This method assumes `this.$axios` and `this.$route` are available via Vue prototype.
       */
      async getOrderDetails() {
        try {

            const id = this.$cookies.get('id')
           
          const response = await this.$axios.get(`/customer-orders?customerId=${id}&status=COMPLETED`);
        //   console.log(response.data.orders)
          this.order = response.data.orders
        //   this.order = response.data.order;
        } catch (error) {
          console.error('Error fetching order details:', error);
          // Using optional chaining for safety if $toast might not exist
          this.$toast?.error('ບໍ່ສາມາດໂຫລດຂໍ້ມູນການສັ່ງໄດ້');
        }
      },
  
      /**
       * Triggers the browser's print dialog to print the current page.
       */
      printBill() {
        window.print();
      },
  
      /**
       * Placeholder for future PDF download functionality.
       * You would integrate a library like `jsPDF` or send a request to a backend
       * service to generate and serve the PDF here.
       */
      downloadBill() {
        // In a real application, implement actual PDF generation/download logic.
        // Example: Using a library like jsPDF or a backend endpoint.
        // For now, just a toast notification.
        this.$toast?.success('ກຳລັງດາວໂຫລດໃບບິນ...');
      },
    },
  };
  </script>
  
  