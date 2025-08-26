<template>
    <div>
        <v-row class="mb-2" >
            <v-col v-for="booking in bookings" :key="booking.id" cols="12">
                <v-card class="booking-card mx-1" elevation="2">
                    <v-card-title class="d-flex align-center">
                        <v-icon large color="primary" class="mr-2">mdi-table-furniture</v-icon>
                        <span>{{ booking.table.tableNumber }}</span>
                    </v-card-title>
                    <v-divider></v-divider>
                    <v-card-text class="d-flex justify-space-between align-center">
                        <div class="booking-details ">
                            <div class="detail-row">
                                <v-icon small class="mr-2">mdi-calendar</v-icon>
                                <span>{{ formatDate(booking.bookingDate) }} : {{ booking.bookingTime }}</span>
                            </div>
                            <div class="detail-row">
                                <v-icon small class="mr-2">mdi-account</v-icon>
                                <span>{{ booking.customer.username }}</span>
                            </div>
                            <div class="detail-row">
                                <v-icon small class="mr-2">mdi-phone</v-icon>
                                <span>{{ booking.customer.phone }}</span>
                            </div>
                        </div>
                        <v-chip :color="getStatusColor(booking.status)" dark small class="ml-2">
                            {{ booking.status }}
                        </v-chip>
                    </v-card-text>
                </v-card>
            </v-col>
        </v-row>
        <!-- <v-row v-else>
            <v-col cols="12" class="d-flex justify-center">
                <v-card class="booking-card mx-1" elevation="0">
                    <v-card-title class="d-flex align-center">
                        <v-icon large color="primary" class="mr-2">mdi-table-furniture</v-icon>
                        <span style="color: red;">ບໍ່ມີການຈອງ</span>
                    </v-card-title>
                </v-card>
            </v-col>
        </v-row> -->
    </div>
</template>

<script>
import { formatMoney, formatDate } from '@/utils/useFormat';
export default {
    data() {
        return {
            tab: null,
            bookings: [],
        };
    },
    mounted() {
        this.getProduct()
    },
    methods: {
        formatMoney,
        formatDate,
        getProduct() {
            try {
                this.$axios.get(`/bookings/${this.$cookies.get('id')}?status=CONFIRMED`)
                    .then(res => {
                        // console.log(res.data)
                        this.bookings = res.data.data
                    })
                    .catch(error => {
                        console.log(error)
                    })
            } catch (error) {
                console.log(error)
            }
        },
        getStatusColor(status) {
            if (status === 'PENDING') {
                return 'warning';
            } else if (status === 'CONFIRMED') {
                return 'success';
            } else {
                return 'error';
            }
        },
      
    }
};
</script>