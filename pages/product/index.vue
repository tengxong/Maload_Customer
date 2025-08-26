<template>
  <div>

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
                  <v-btn class="primary" x-large :disabled="!product.quantity" @click="handleOpenDialog(product)" icon>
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
    <!-- add btn views more -->
    <div class="text-center mt-4">
      <v-btn color="primary" @click="loadMore()"> <v-icon left>mdi-arrow-down</v-icon> ເບີ່ງເຕີມ</v-btn>
    </div>
    <div v-if="getTotalItems() > 0" class="cart-footer">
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
    <v-dialog v-model="openDialogAddToCart" :max-width="500" scrollable persistent :overlay="false" :transition="false"
      transition="dialog-transition">

      <v-card>
        <v-card-title class="headline primary white--text mb-4 d-flex align-center justify-space-between">
          <span>ເພີ່ມສິນຄ້າໃນກະຕ່າ</span>
          <v-icon color="white" @click="openDialogAddToCart = false">mdi-close</v-icon>
        </v-card-title>
        <v-card-text>
          <div class="d-flex align-center justify-space-between mb-4">

            <v-img :src="'http://localhost:8080/' + selectedItem?.image" height="200" width="200" contain></v-img>
          </div>

          <div>
            <h2 class="font-weight-bold my-2">{{ selectedItem?.title }}</h2>
            <p class="primary--text font-weight-bold" style="font-size: 20px;">
              {{ formatMoney(selectedItem?.price) }} / {{ selectedItem?.unit }}
            </p>
            <p>{{ selectedItem?.description }}</p>
          </div>
          <v-row justify="space-between" align="center">
            <v-col cols="6">
              <v-text-field name="name" placeholder="ຈຳນວນສິນຄ້າ" type="number" min="1" max="100" small
                :rules="[value => value > 0 || 'ກະລຸນາໃສ່ຈຳນວນສິນຄ້າ']" v-model="quantity" id="id"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-btn color="primary" elevation="0" @click="addToCart(selectedItem)" block>
                <v-icon class="mr-2">mdi-cart</v-icon> ເພີ່ມໃນກະຕ່າ
              </v-btn>
            </v-col>

          </v-row>
        </v-card-text>
      </v-card>

    </v-dialog>
  </div>
</template>

<script>
import { formatMoney } from '@/utils/useFormat';
export default {
  name: 'BeerOrderingApp',
  data() {
    return {
      activeCategory: 1,
      quantity: 1,
      limit: 10,
      page: 1,
      categories: [],
      products: [],
      cartItems: {},
      productTypes: [],
      products: [],
      wishlist: [],
      openDialogAddToCart: false,
      selectedItem: null,
    };
  },
  computed: {
    filteredProducts() {
      if (this.activeCategory === 1) {
        return this.products;
      }
      const categoryName = this.categories.find(cat => cat.id === this.activeCategory)?.title;
      return this.products.filter(product => product.category === categoryName);
    }
  },
  mounted() {
    this.getProductType()
    this.getProduct()
  },
  methods: {
    formatMoney,
    handleOpenDialog(item) {
      this.openDialogAddToCart = true;
      this.selectedItem = item;
      // console.log(item)
    },
    getProductType() {
      try {
        this.$axios.get('/product-types')
          .then(res => {
            this.productTypes = res.data.productTypes
            // add All to productTypes
            this.productTypes.unshift({ id: 0, title: 'ທັງໝົດ' })
          })
          .catch(error => {
            console.log(error)
          })
      } catch (error) {
        console.log(error)
      }
    },
    getProduct(id = null, append = false) {
    const url = `/products?page=${this.page}&limit=${this.limit}` + (id ? `&productTypeId=${id}` : '');

    this.$axios.get(url)
      .then(res => {
        if (append) {
          this.products.push(...res.data.products); // append
        } else {
          this.products = res.data.products; // replace
        }
      })
      .catch(error => {
        console.log(error);
      });
  },

  loadMore() {
    this.page++;
    this.getProduct(this.productTypeId, true); // true to append data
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
    async getCart() {
      try {
        const id = this.$cookies.get('id')
        await this.$axios.get(`/cart/customer/${id}?bookingId=${this.$cookies.get('bookingId')}&tableId=${this.$cookies.get('tableId')}`)
          .then(res => {
            // this.carts = res.data
            // console.log(res.data.data.items)
            this.allData = res.data.data,
              this.carts = res.data.data.items,
              this.summary = res.data.data.summary
          })
          .catch(error => {
            console.log(error)
          })
      } catch (error) {
        console.log(error)
      }
    },
    addToCart(product) {
      // if (product.quantity) {
      //   this.updateQuantity(product.id, 1);
      // }
      this.openDialogAddToCart = false
      const data = {
        productId: product.id,
        quantity: this.quantity,
        customerId: this.$cookies.get('id'),
        tableId: this.$cookies.get('tableId'),
        bookingId: this.$cookies.get('bookingId'),
        specialInstructions: "ບໍ່ເຜັດ"
      }

      // console.log(data)
      this.$axios.post('/cart/add', data)
        .then(res => {
          //  add function get cart
          // this.getCart()

          this.$store.dispatch('cart/fetchCart', {
            customerId: this.$cookies.get('id'),
            bookingId: this.$cookies.get('bookingId'),
            tableId: this.$cookies.get('tableId')
          })

        })
        .catch(error => {
          console.log(error)
        })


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
    }
  },
};
</script>

<style scoped>
.container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 16px;
}




/* Filter Styles */
.filter-section {
  padding: 2rem 0;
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