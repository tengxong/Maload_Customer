<template>
  <div>
    <v-app-bar
      app
      color="primary"
      dark
    >
      <v-avatar size="40" color="primary" class="mr-4">
        <v-img src="/maload.jpg" alt="profile"></v-img>
      </v-avatar>
      <v-toolbar-title>ຮ້ານອາຫານມາໂລດ</v-toolbar-title>
      <v-spacer />
      <!-- login/logout buttons -->
      <v-btn v-if="!isLoggedIn" text to="/login">
        <v-icon size="20" class="mr-2">mdi-login</v-icon> 
        ເຂົ້າສູ່ລະບົບ
      </v-btn>
      <v-btn v-if="isLoggedIn" text @click="logout">
        <v-icon size="20" class="mr-2">mdi-logout</v-icon> 
        ອອກຈາກລະບົບ
      </v-btn>
    </v-app-bar>

    <!-- add slide image -->
    <div class="mx-4 mt-3">
      <v-carousel cycle height="200" hide-delimiter-background hide-delimiters hide-arrows show-arrows-on-hover>
        <v-carousel-item v-for="(slide, index) in slides" :key="slide.id">
          <v-img :src="slide.image" height="200" class="product-image" cover>  </v-img>
        </v-carousel-item>
      </v-carousel>
    </div>

    <!-- Search Bar - Only show when logged in -->
    <div v-if="isLoggedIn" class="container my-4">
      <v-row justify="center">
        <v-col cols="12" sm="10" md="8">
          <v-text-field
            v-model="search"
            prepend-inner-icon="mdi-magnify"
            label="ຄົ້ນຫາສິນຄ້າ"
            outlined
            dense
            clearable
          ></v-text-field>
        </v-col>
      </v-row>
    </div>

    <!-- Filter Section - Show always -->
    <div class="filter-section">
      <div class="container">
        <v-row justify="space-around">
          <v-col cols="12" sm="10" md="8">
            <v-sheet elevation="2" class="py-2 px-3">
              <v-chip-group mandatory active-class="primary">
                <v-chip v-for="category in productTypes" :key="category.id" @click="getProduct(category.id)">
                  {{ category.title }}
                </v-chip>
              </v-chip-group>
            </v-sheet>
          </v-col>
        </v-row>
      </div>
    </div>

    <!-- Products Section - Show always -->
    <div class="products-section">
      <div class="container">
        <div>
          <div v-for="product in filteredProducts" :key="product.id" class=" mb-5">
            <!-- {{ product.image }} -->
            <v-card class="product-card" elevation="2" :class="{ 'out-of-stock': !product.quantity }">
              <div class="image-container">
                <v-img :src="'http://localhost:8080/' + product.image" height="200" class="product-image" contain>
                  <template v-slot:placeholder>
                    <div class="image-placeholder">
                      <v-progress-circular indeterminate color="primary"></v-progress-circular>
                    </div>
                  </template>
                </v-img>
                <div class="stock-badge" v-if="!product.quantity">
                  <v-chip color="error" size="small" variant="elevated">
                    ສິນຄ້ານີ້ໝົດແລ້ວ
                  </v-chip>
                </div>
                <v-btn icon class="wishlist-btn" size="small" :color="isInWishlist(product.id) ? 'red' : 'grey'"
                  @click="toggleWishlist(product.id)">
                  <v-icon>{{ isInWishlist(product.id) ? 'mdi-heart' : 'mdi-heart-outline' }}</v-icon>
                </v-btn>
              </div>
              <v-card-text class="product-info">
                <div class="d-flex justify-space-between">
                  <div>
                    <div class="product-header">
                      <h4 class="product-name">{{ product.title }}</h4>
                    </div>
                    <div class="primary--text font-weight-bold mb-2" style="font-size: 20px;">
                      {{ formatMoney(product.price) }} 
                    </div>
                  </div>
                  <v-btn class="primary" x-large :disabled="!product.quantity" @click="addToCart(product)" icon>
                    <v-icon color="white">mdi-cart-plus</v-icon>
                  </v-btn>
                </div>
              </v-card-text>
            </v-card>
          </div>
        </div>
        <div v-if="filteredProducts.length === 0" class="empty-state">
          <v-icon size="64" color="grey">mdi-beer-outline</v-icon>
          <h3>ບໍ່ພົບສິນຄ້າ</h3>
          <p>ເລືອກປະເພດອື່ນ</p>
        </div>
      </div>
    </div>

    <!-- Cart Footer - Only show when logged in and has items -->
    <div v-if="isLoggedIn && getTotalItems() > 0" class="cart-footer">
      <div class="container">
        <div class="cart-summary-bar">
          <div class="cart-info">
            <span class="cart-items">{{ getTotalItems() }} ສິນຄ້າ</span>
            <span class="cart-total">{{ formatMoney(getTotalPrice()) }} </span>
          </div>
          <v-btn color="primary" size="large" @click="proceedToCheckout">
            ເຂົ້າໄປຈ່າຍເງິນ
            <v-icon right>mdi-arrow-right</v-icon>
          </v-btn>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { formatMoney } from '@/utils/useFormat';
export default {
  name: 'BeerOrderingApp',
  layout: 'Empty',
  middleware: 'unAuth',
  data() {
    return {
      activeCategory: 1,
      categories: [],
      products: [],
      cartItems: {},
      productTypes: [],
      wishlist: [],
      slides: [{
        id: 1,
        image: 'https://magicstudio.com/blog/content/images/2023/10/props-product-photography.webp'
      }, {
        id: 2,
        image: 'https://cdn.shopify.com/s/files/1/1899/4221/files/DSC02774_1260x1260.jpg?v=1651720260'
      }, {
        id: 3,
        image: 'https://www.thedotstore.com/wp-content/uploads/sites/1417/2023/11/image-17.jpeg'
      }],
      search: '', // เพิ่มตัวแปรสำหรับค้นหา
      isLoggedIn: false, // เพิ่มตัวแปรสำหรับตรวจสอบการ login
    };
  },
  computed: {
    filteredProducts() {
      // กรองสินค้าตามหมวดหมู่และคำค้นหา
      let products = [];
      if (this.activeCategory === 1) {
        products = this.products;
      } else {
        const categoryName = this.categories.find(cat => cat.id === this.activeCategory)?.title;
        products = this.products.filter(product => product.category === categoryName);
      }
      if (this.search && this.search.trim() !== '') {
        const keyword = this.search.trim().toLowerCase();
        return products.filter(product =>
          (product.title && product.title.toLowerCase().includes(keyword)) ||
          (product.description && product.description.toLowerCase().includes(keyword))
        );
      }
      return products;
    }
  },
  created() {
    this.checkLoginStatus();
  },
  mounted() {
    this.$nextTick(() => {
      this.checkLoginStatus();
    });
    this.getProductType()
    this.getProduct()
  },
  watch: {
    '$route'() {
      this.checkLoginStatus();
    }
  },
  methods: {
      formatMoney,
      checkLoginStatus() {
        const token = this.$cookies.get('token');
        this.isLoggedIn = !!token;
      },
      getProductType() {
        try {
          this.$axios.get('/product-types')
            .then(res => {
              this.productTypes = res.data.productTypes;
            })
            .catch(error => {
              console.log(error)
            })
        } catch (error) {
          console.log(error)
        }  
      },
      getProduct(id) {
  try {
    // Build the URL conditionally
    let url = `/products?page=1&limit=10`;
    if (id) {
      url += `&productTypeId=${id}`;
    }

    this.$axios.get(url)
      .then(res => {
        this.products = res.data.products;
      })
      .catch(error => {
        console.log(error);
      });

  } catch (error) {
    console.log(error);
  }
},
    updateQuantity(productId, change) {
      const currentQty = this.cartItems[productId] || 0;
      const newQty = Math.max(0, currentQty + change);

      if (newQty === 0) {
        this.$delete(this.cartItems, productId);
      } else {
        this.$set(this.cartItems, productId, newQty);
      }
    },

    addToCart(product) {
      // if (product.quantity) {
      //   this.updateQuantity(product.id, 1);
      // }

      // const data = {
      //   productId: product.id,
      //   quantity: 1,
      //   userId: this.$cookies.get('id'),
      //   tableId: this.$cookies.get('tableId'),
        
      // }

      // // console.log(data)
      // this.$axios.post('/add-cart', data)
      // .then(res => {
      //   console.log(res.data)
      // })
      // .catch(error => {
      //   console.log(error)
      // })
      this.$router.push('/login')
      // console.log(data)
      // this.$axios.post('/cart', data)
      // .then(res => {
      //   console.log(res.data)
      // })
      // .catch(error => {
      //   console.log(error)
      // })
    },

    toggleWishlist(productId) {
      const index = this.wishlist.indexOf(productId);
      if (index > -1) {
        this.wishlist.splice(index, 1);
      } else {
        this.wishlist.push(productId);
      }
    },

    setActive(id) {
      this.activeCategory = id;
    },

    isActive(id) {
      return this.activeCategory === id;
    },

    isInWishlist(productId) {
      return this.wishlist.includes(productId);
    },

   

    getTotalItems() {
      return Object.values(this.cartItems).reduce((sum, qty) => sum + qty, 0);
    },

    getTotalPrice() {
      return Object.entries(this.cartItems).reduce((total, [productId, qty]) => {
        const product = this.products.find(p => p.id == productId);
        return total + (product ? product.price * qty : 0);
      }, 0);
    },

    getSectionTitle() {
      const category = this.categories.find(cat => cat.id === this.activeCategory);
      return category ? category.title : 'Products';
    },

    proceedToCheckout() {
      const data = {
        productId: Object.keys(this.cartItems),
        quantity: Object.values(this.cartItems),
        userId: this.$cookies.get('id'),
        
      }
      console.log(data)
      // Handle checkout logic here
      // alert(`Proceeding to checkout with ${this.getTotalItems()} items totaling ${this.formatMoney(this.getTotalPrice())} LAK`);
    },

    logout() {
      // Clear all cookies
      this.$cookies.remove('token');
      this.$cookies.remove('id');
      this.$cookies.remove('bookingId');
      this.$cookies.remove('tableId');
      
      // Clear cart items
      this.cartItems = {};
      
      // Update login status
      this.isLoggedIn = false;
      
      // Redirect to home page
      this.$router.push('/');
    }
  },
};
</script>

<style scoped>
.app-container {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
  padding-bottom: 100px;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}

/* Header Styles */
.header-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 2rem 0;
  text-align: center;
}

.app-title {
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.app-subtitle {
  font-size: 1.1rem;
  opacity: 0.9;
  margin: 0;
}

/* Filter Styles */
.filter-section {
  padding: 2rem 0;
}

.filter-card {
  background: white;
  border-radius: 16px;
  padding: 1rem;
}

.filter-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: center;
}

.filter-chip {
  cursor: pointer;
  transition: all 0.3s ease;
}

.filter-chip:hover {
  transform: translateY(-2px);
}

/* Products Section */
.products-section {
  padding: 0 0 2rem 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.section-title {
  font-size: 2rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0;
}

.cart-summary {
  display: flex;
  align-items: center;
}

/* Products Grid */
.products-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  margin-top: 2rem;
}

.product-card {
  border-radius: 16px;
  overflow: hidden;
  transition: all 0.3s ease;
  position: relative;
}

.product-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.15);
}

.product-card.out-of-stock {
  opacity: 0.7;
}

.image-container {
  position: relative;
}

.product-image {
  border-radius: 0;
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 220px;
  background: #f5f5f5;
}

.stock-badge {
  position: absolute;
  top: 8px;
  left: 8px;
  z-index: 2;
}

.wishlist-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  background: rgba(255, 255, 255, 0.9);
}

/* Product Info */
.product-info {
  padding: 1.5rem;
}

.product-header {
  margin-bottom: 1rem;
}

.product-name {
  font-size: 1.3rem;
  font-weight: 600;
  color: #2c3e50;
  margin: 0 0 0.5rem 0;
}

.product-category {
  color: #7f8c8d;
  font-size: 0.9rem;
  text-transform: uppercase;
  font-weight: 500;
}

.product-rating {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.rating-text {
  color: #7f8c8d;
  font-size: 0.9rem;
}

.product-price {
  font-size: 1.5rem;
  font-weight: 700;
  color: #27ae60;
  margin-bottom: 1.5rem;
}

.product-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.quantity-controls {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #f8f9fa;
  border-radius: 8px;
  padding: 4px;
}

.quantity-display {
  font-weight: 600;
  min-width: 2rem;
  text-align: center;
  padding: 0 0.5rem;
}

.add-to-cart-btn {
  border-radius: 8px;
  font-weight: 600;
}

/* Empty State */
.empty-state {
  text-align: center;
  padding: 3rem;
  color: #7f8c8d;
}

.empty-state h3 {
  margin: 1rem 0 0.5rem 0;
}

/* Cart Footer */
.cart-footer {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid #e0e0e0;
  padding: 1rem 0;
  z-index: 10;
}

.cart-summary-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.cart-info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.cart-items {
  font-size: 0.9rem;
  color: #7f8c8d;
}

.cart-total {
  font-size: 1.2rem;
  font-weight: 700;
  color: #2c3e50;
}

/* Responsive Design */
@media (max-width: 768px) {
  .app-title {
    font-size: 2rem;
  }

  .products-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  .section-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .cart-summary-bar {
    flex-direction: column;
    gap: 1rem;
    text-align: center;
  }

  .product-actions {
    flex-direction: column;
    gap: 0.75rem;
  }

  .add-to-cart-btn {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .filter-chips {
    justify-content: flex-start;
    overflow-x: auto;
    padding-bottom: 0.5rem;
  }

  .filter-chip {
    flex-shrink: 0;
  }
}
</style> 