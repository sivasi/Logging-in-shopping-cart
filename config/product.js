const products = [
  {
    id: "P101",
    name: "Keyboard",
    price: 1000,
    stock: 10
  },
  {
    id: "P102",
    name: "Mouse",
    price: 500,
    stock: 20
  },
  {
    id: "P103",
    name: "Monitor",
    price: 10000,
    stock: 5
  }
];

const productMap = new Map();

products.forEach((product) => {
  productMap.set(product.id, product);
});

module.exports = {products, productMap};