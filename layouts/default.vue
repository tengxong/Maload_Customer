<template>
  <v-app dark>
    <v-navigation-drawer v-model="drawer" :mini-variant="miniVariant" :clipped="clipped" fixed app>
      <v-list v-for="(item, i) in items" :key="i" dense class="py-0" tile flat>
        <v-list-group v-if="item.children" :prepend-icon="item.icon" no-action dark active-class="primary white--text"
          style="font-size: 14px">
          <template #activator>
            <v-list-item-title class="py-2" style="font-size: 14px">{{
              item.title
            }}</v-list-item-title>
          </template>
          <v-list-item v-for="(subItem, subI) in item.children" :key="subI" exact :to="subItem.to" link
            active-class="primary white--text">
            <v-list-item-action>
              <v-icon color="white">{{ subItem.icon }}</v-icon>
            </v-list-item-action>
            <v-list-item-title color="white" class="py-2" style="font-size: 14px">{{
              subItem.title
            }}</v-list-item-title>
          </v-list-item>
        </v-list-group>
        <v-list-item v-else :to="item.to" router exact dense active-class="primary white--text">
          <v-list-item-action>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-action>
          <v-list-item-content>
            <v-list-item-title class="font-weight-bold" style="font-size: 14px">
              {{ item.title }}
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>
    <v-app-bar :clipped-left="clipped" fixed app color="primary" dark>
      <v-avatar size="40" color="primary" @click="backToTable">
        <v-img src="/maload.jpg" alt="profile"></v-img>
      </v-avatar>


      <v-toolbar-title class="ml-4" @click="backToTable">{{ title }}</v-toolbar-title>
      <v-spacer />
      <v-btn text to="/cart" v-if="cartCount > 0">
        <v-badge color="red" :content="cartCount">
          <v-icon>mdi-cart</v-icon>
        </v-badge>
      </v-btn>
 
      <v-btn text v-if="cartCount === 0">
        <v-icon>mdi-cart</v-icon>
      </v-btn>

      <v-btn text @click="openDialogLogout">
        <v-icon>mdi-power</v-icon>
      </v-btn>

      <!-- add dialog logout -->
      <v-dialog v-model="dialogLogout" max-width="400">
        <v-card>
          <v-card-title class="headline primary white--text mb-4">
            <span>ອອກຈາກລະບົບ</span>
          </v-card-title>
          <v-card-text>
            <p>ທ່ານຕ້ອງການອອກຈາກລະບົບບໍ?</p>
          </v-card-text>
          <v-divider></v-divider>
          <v-card-actions >
            <v-spacer></v-spacer>
            <v-btn color="red" outlined @click="dialogLogout = false">
              ຍົກເລີກ
            </v-btn>
            <v-btn color="primary" dark @click="logout" elevation="0">
              ອອກຈາກລະບົບ
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>

     
    </v-app-bar>
    <v-main>
      <v-container>
        <Nuxt />
      </v-container>
    </v-main>

    <v-footer fixed app elevation="0" color="primary" style="padding: 0px; margin: 0px;" >
    <v-bottom-navigation
      v-model="value"
      background-color="transparent"
      dark
    grow
      shift
    >
    <v-btn v-for="item in items" :key="item.title" :to="item.to" link>
      <span>{{ item.title }}</span>
      <v-icon>{{ item.icon }}</v-icon>
    </v-btn>
 
    </v-bottom-navigation>
  </v-footer>
  </v-app>
</template>

<script>
export default {
  name: 'DefaultLayout',
  middleware: 'auth',
 
  data() {
    return {
      value: 0,
      color: 'primary',
      clipped: false,
      drawer: false,
      id: 3,
      table: 'table3',
      fixed: false,
      dialogLogout: false,
      // cartCount: 0,
      items: [
        {
          icon: 'mdi-television-play',
          title: 'ສິນຄ້າ',
          to: '/'
        },
        {
          icon: 'mdi-table',
          title: 'ຈອງໂຕະ',
          to: '/booking'
        },

        {
          icon: 'mdi-cart',
          title: 'ລາຍການສັ່ງຊື້',
          to: '/order'
        },
        {
          icon: 'mdi-account',
          title: 'ໂປຼໄຟສ໌',
          to: '/profile'
        },
      ],
      miniVariant: false,
      right: true,
      rightDrawer: false,
      title: 'ຮ້ານອາຫານມາໂລດ'
    }
  },
  computed: {
    cartCount() {
      return this.$store.state.cart.cartCount
    }
  },
  mounted() {
    try {
      // Only call these methods if user is logged in
      const token = this.$cookies.get('token')
      if (token) {
        this.getCart();
        this.getTableIdCheckedState();
      }
    } catch (error) {
      console.log('Mounted error:', error)
    }
  },
  methods: {
    openDialogLogout() {
      this.dialogLogout = true
    },
    logout() {
      try {
        this.$cookies.remove('token')
        this.$cookies.remove('id')
        this.$cookies.remove('phone')
        this.$cookies.remove('name')
        this.$cookies.remove('email')
        this.$cookies.remove('address')
        this.$cookies.remove('role')
        this.$cookies.remove('bookingId')
        this.$cookies.remove('tableId')
        this.$cookies.remove('status')
        this.$router.push('/')
      } catch (error) {
        console.log(error);
      }
    },
    async getTableIdCheckedState() {
      try {
        const tableId = this.$cookies.get('tableId')
        if (!tableId) {
          return; // Skip if no tableId
        }
        
        await this.$axios.get(`/tables/${tableId}`)
          .then(res => {
            // console.log(res.data.status)
            if (res.data.status === 'AVAILABLE') {
              //  reove tableId from cookies
              this.$cookies.remove('tableId')
              this.$router.push('/table')
            }
          })
          .catch(error => {
            console.log('Table check error:', error)
            // Don't redirect on error, just log it
          })
      } catch (error) {
        console.log('Table check error:', error)
      }
    },
    async getCart() {
      try {
        const customerId = this.$cookies.get('id')
        const bookingId = this.$cookies.get('bookingId')
        const tableId = this.$cookies.get('tableId')
        
        if (!customerId) {
          console.log('No customer ID found')
          return; // Skip if no customer ID
        }
        
        this.$store.dispatch('cart/fetchCart', {
          customerId: customerId,
          bookingId: bookingId,
          tableId: tableId
        })
        // this.cartCount = this.$store.state.cart.carts.length
        //   const id = this.$cookies.get('id')
        //  await this.$axios.get(`/cart/customer/${id}?bookingId=${this.$cookies.get('bookingId')}&tableId=${this.$cookies.get('tableId')}`)
        //     .then(res => {
        //       // this.carts = res.data
        //       // console.log(res.data.data.items)
        //       this.cartCount = res.data.data.items.length
        //       // this.summary = res.data.data.summary
        //     })
        //     .catch(error => {
        //       console.log(error)
        //     })
      } catch (error) {
        console.log('Cart fetch error:', error)
      }
    },
    backToTable() {
      this.$router.push('/table')
    }
  },


}
</script>

<style>
* {
  font-family: "Noto Sans Lao", sans-serif;
}
</style>
