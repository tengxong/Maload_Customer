<template>
    <div class="pa-0 fill-height  ">
        <v-row align="center">
            <v-col cols="12" md="8">
                <!-- Profile Card -->
                
                <v-card 
    class="profile-card mx-auto" 
    max-width="400"
    elevation="2"
    rounded="xl"
  >
    <!-- Background Gradient Overlay -->
    <div class="gradient-bg"></div>
    
    <!-- Profile Content -->
    <div class="profile-content">
      <!-- Avatar Section -->
      <div class="avatar-section">
        <v-avatar 
          size="100" 
          class="avatar-ring mb-4"
        >
          <v-img 
            :src="item.avatar || '/api/placeholder/100/100'" 
            :alt="item.username"
            cover
          >
            <template v-slot:placeholder>
              <v-row class="fill-height ma-0" align="center" justify="center">
                <v-icon size="40" color="grey lighten-1">mdi-account</v-icon>
              </v-row>
            </template>
          </v-img>
        </v-avatar>
      </div>

      <!-- User Info -->
      <div class="user-info mb-6">
        <h2 class="username mb-3">{{ item.username }}</h2>
        
        <div class="contact-info">
          <v-chip
            variant="tonal"
            color="primary"
            size="small"
            prepend-icon="mdi-phone"
            class="phone-chip"
          >
            {{ item.phone }}
          </v-chip>
        </div>
      </div>

      <!-- Stats Section -->
      <v-row class="stats-section" no-gutters>
        <v-col cols="6">
          <div class="stat-item">
            <div class="stat-number">{{ order.length }}</div>
            <div class="stat-label">ຈຳນວນສັ່ງຊື້</div>
          </div>
        </v-col>
        <v-col cols="6">
          <div class="stat-item">
            <div class="stat-number">{{ formatMoney(totalAmount) }}</div>
            <div class="stat-label">ຈຳນວນເງິນທົງໝົດ</div>
          </div>
        </v-col>
      </v-row>
    </div>
  </v-card>
                        <v-tabs v-model="tab" class="my-5" centered fixed-tabs dark background-color="primary"
                                slider-color="red">
                                <v-tab>
                                    <v-icon size="20" class="mr-2">mdi-format-list-bulleted</v-icon>
                                    <h4 style="font-size: 14px">ລາຍການຊື້ໃໝ່</h4>
                                </v-tab>
                                <v-tab>
                                    <v-icon size="20" class="mr-2">mdi-format-list-bulleted</v-icon>
                                    <h4 style="font-size: 14px">ລາຍການຊື້ທັງໝົດ</h4>
                                </v-tab>
                            </v-tabs>
                        <v-tabs-items v-model="tab">
                            
                            <v-tab-item>
                                <OrderPanding />
                            </v-tab-item>
                            <v-tab-item>
                                <OrderAllProduct />
                            </v-tab-item>
                            <!-- <v-tab-item class="my-4 px-2">
                                <v-row dense v-if="bookings.length > 0">
                                    <v-col v-for="booking in bookings" :key="booking.id" cols="6">
                                        <v-card rounded="xl" elevation="2">
                                            <v-card-text class="d-flex justify-center">
                                                <v-icon size="128" color="primary">mdi-table-chair</v-icon>
                                            </v-card-text>
                                            <div class="d-flex justify-space-between pb-3 px-2">
                                         
                                                <h3>ໂຕະ {{ booking.table.tableNumber }}</h3>
                                                <div class="grey--text text--lighten-1">{{ formatDate(booking.createdAt) }}</div>
                                               </div>
                                        </v-card>
                                    </v-col>
                                </v-row>
                                <v-row dense v-else>
                                    <v-col cols="12">
                                        <v-card rounded="xl" elevation="2">
                                            <v-card-text class="d-flex justify-center">
                                                <v-icon size="128" color="primary">mdi-table-chair</v-icon>
                                            </v-card-text>
                                            <div class="d-flex justify-center pb-3">
                                                <h3>ບໍ່ມີໂຕະ</h3>
                                            </div>
                                        </v-card>
                                    </v-col>
                                </v-row>
                            </v-tab-item> -->
                        </v-tabs-items>

                  
            </v-col>
        </v-row>
    </div>
</template>

<script>
import { formatMoney, formatDate } from '@/utils/useFormat';
export default {
    data() {
        return {
            tab: 0,
          
        
            item: {},
            order: [],
            bookings: [],
            totalAmount: 0
        };
    },
    computed: {

    },
    mounted() {
        this.profile();
        this.getOrderDetails()
        this.getBooking()
    },
    methods: {
        formatMoney,
        formatDate,
        async getBooking() {
            try {

                const id = this.$cookies.get('id')

                await this.$axios.get('/bookings?customerId=' + id)
                    .then(res => {
                        //   console.log(res.data.bookings);
                        this.bookings = res.data.bookings
                    })
                    .catch(error => {
                        console.log(error);
                    })
            } catch (error) {
                console.log(error);
            }
        },
        async getOrderDetails() {
            try {

                const id = this.$cookies.get('id')

                const response = await this.$axios.get(`/customer-orders?customerId=${id}`);
                //   console.log(response.data)
                this.order = response.data.orders
                //   const findAmount = response.data
                const price = this.order.map(order => order.totalAmount)
                // console.log(price)
                this.totalAmount = price.reduce((total, order) => total + Number(order), 0);
                //   this.order = response.data.order;
            } catch (error) {
                console.error('Error fetching order details:', error);
                // Using optional chaining for safety if $toast might not exist
                this.$toast?.error('ບໍ່ສາມາດໂຫລດຂໍ້ມູນການສັ່ງໄດ້');
            }
        },
        async profile() {
            try {
                const id = this.$cookies.get('id')
                await this.$axios.get('/customers/' + id)
                    .then(res => {
                        // console.log(res.data);
                        this.item = res.data
                    })
                    .catch(error => {
                        console.log(error);
                    })
            } catch (error) {
                console.log(error);
            }
        }

    }
};
</script>

<style scoped>
.profile-card {
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.gradient-bg {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 150px;
  background: linear-gradient(45deg, #ec4899, #06b6d4);
  opacity: 0.1;
}

.profile-content {
  position: relative;
  padding: 32px 24px 24px;
  text-align: center;
}

.avatar-section {
  margin-top: -16px;
}

.avatar-ring {
  border: 4px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.avatar-ring:hover {
  transform: scale(1.05);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.18);
}

.user-info {
  margin-bottom: 24px;
}

.username {
  font-size: 1.5rem;
  font-weight: 600;
  color: rgb(var(--v-theme-on-surface));
  margin-bottom: 12px;
  letter-spacing: -0.02em;
}

.contact-info {
  display: flex;
  justify-content: center;
  margin-bottom: 16px;
}

.phone-chip {
  font-weight: 500;
}

.stats-section {
  background: rgba(var(--v-theme-surface-variant), 0.3);
  border-radius: 16px;
  padding: 16px 8px;
  margin: 0 -8px;
}

.stat-item {
  padding: 8px 16px;
  position: relative;
}

.stat-item:not(:last-child)::after {
  content: '';
  position: absolute;
  right: 0;
  top: 20%;
  height: 60%;
  width: 1px;
  background: rgba(var(--v-theme-outline), 0.2);
}

.stat-number {
  font-size: 1.75rem;
  font-weight: 700;
  color: rgb(var(--v-theme-primary));
  line-height: 1.2;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 0.875rem;
  color: rgb(var(--v-theme-on-surface-variant));
  font-weight: 500;
  opacity: 0.8;
}

/* Dark theme adjustments */
.v-theme--dark .profile-card {
  background: rgba(18, 18, 18, 0.95);
  border-color: rgba(255, 255, 255, 0.08);
}

.v-theme--dark .gradient-bg {
  opacity: 0.15;
}

.v-theme--dark .avatar-ring {
  border-color: rgba(255, 255, 255, 0.15);
}

/* Responsive adjustments */
@media (max-width: 600px) {
  .profile-content {
    padding: 24px 20px 20px;
  }
  
  .username {
    font-size: 1.25rem;
  }
  
  .stat-number {
    font-size: 1.5rem;
  }
  
  .stat-label {
    font-size: 0.8rem;
  }
}

/* Animation */
.profile-card {
  animation: fadeInUp 0.6s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>