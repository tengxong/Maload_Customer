<template>
  <div>
    <v-row>
      <!-- {{ carts }} -->
      <v-col v-for="cart in carts" :key="cart.id" cols="12">
        <v-card class="d-flex  justify-space-between pa-5">
          <div class="d-flex align-center">
            <div>
              <v-img :src="'http://localhost:8080/' + cart.product.image"
                height="150" width="100"></v-img>
            </div>
            <div class="ml-5">
              <h3 >{{ cart.product.title }}</h3>
              <p style="padding: 0px; margin: 0px;">ລາຄາ: <strong>{{ formatMoney(cart.product.price) }}</strong></p>
              <p style="padding: 0px; margin: 0px;">ລາຄາທັງໝົດ: <strong class="green--text">{{ formatMoney(cart.unitPrice * cart.quantity) }}</strong></p>
              <p style="padding: 0px; margin: 0px;">ຈຳນວນ: <strong class="error--text">{{ cart.quantity }}</strong></p>
              <!-- <p style="padding: 0px; margin: 0px;">ໂຕະ: <strong class="error--text">{{ cart.tableId }}</strong></p> -->
              <p style="padding: 0px; margin: 0px;">ວັນທີ: <strong class="error--text">{{ formatDate(cart.createdAt) }} {{ formatTime(cart.createdAt) }}</strong></p>
            </div>
          </div>
          <div>
            <v-btn color="red" icon @click="handleDeleteCard(cart.id)">
              <v-icon>mdi-delete</v-icon>
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>
    <v-card class="my-2">
      <v-card-text>
        <h3>ຈຳນວນທັງໝົດ: <strong class="red--text">{{summary.totalItems}}</strong></h3>
      </v-card-text>
      <v-card-text>
        <h3>ລາຄາທັງໝົດ: <strong class="green--text">{{formatMoney(summary.totalAmount)}}</strong></h3>
      </v-card-text>
      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn color="red" outlined dark @click="removeItem()"> <v-icon size="20" class="mr-2">mdi-close</v-icon> ຍົກເລີກ</v-btn>
        <v-btn color="primary" dark elevation="0" @click="openDialog()"> <v-icon size="20" class="mr-2">mdi-content-save</v-icon> ຊື້ທັງໝົດ</v-btn>
      </v-card-actions>
    </v-card>
    <v-dialog v-model="dialog" max-width="400">
      <v-card>
        <v-card-title class="headline primary white--text ">
          <span>ກະລຸນາປ້ອນລາຍການຊື້ທັງໝົດ</span>
        </v-card-title>
        <v-card-text class="mt-4 mb-0 pb-0">
          <v-textarea v-model="notes" placeholder="ລາຍການຊື້ທັງໝົດ" filled></v-textarea>
        </v-card-text>
        <v-divider></v-divider>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="red" outlined @click="dialog = false"> <v-icon size="20" class="mr-2">mdi-close</v-icon> ຍົກເລີກ</v-btn>
          <v-btn color="primary" @click="checkout()" elevation="0"> <v-icon size="20" class="mr-2">mdi-content-save</v-icon> ຊື້ທັງໝົດ</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import { formatMoney, formatDate, formatTime } from '@/utils/useFormat';

export default {
  data() {
    return {
      dialog: false,
      amounts: [5, 5, 5, 5], // Example amounts for each item
      pricePerItem: 25000, // Price per item
      // carts: [],
      // summary: {},
      allData:{},
      notes: ''
    };
  },
  computed: {
   carts() {
    return this.$store.state.cart.carts
   },
   summary() {
    return this.$store.state.cart.summary
   }
  },
  mounted() {
    this.getCart();
  
  },
  methods: {
    formatMoney,
    formatDate,
    formatTime,
   async getCart() {
      try {
        this.$store.dispatch('cart/fetchCart', {
          customerId: this.$cookies.get('id'),
          bookingId: this.$cookies.get('bookingId'),
          tableId: this.$cookies.get('tableId')
        })
   
      } catch (error) {
        console.log(error)
      }
    },
    removeItem() {
      // Logic to remove item from amounts (for example, decrementing or removing)
       this.$router.back()
    },
    openDialog() {
      this.dialog = true
    },
   async checkout() {
     try {
      const data = {
        bookingId: this.$cookies.get('bookingId'),
        tableId: this.$cookies.get('tableId'),
        notes:this.notes,
      }
      
      await this.$axios.post(`/cart/checkout/${this.$cookies.get('id')}`, data)
      .then(res => {
        this.$router.push('/order')
        // console.log(res.data)
        
        this.getCart()
      })
      .catch(error => {
        console.log(error)
      })
     } catch (error) {
      console.log(error)
     }
    },
    async handleDeleteCard(id) {
      try {
        await this.$axios.delete(`/cart/item/${id}`)
     await   this.getCart()
        if (!this.carts) {
          this.$router.push('/product');
        }
      } catch (error) {
        console.log(error)
      }
    }
  }
};
</script>