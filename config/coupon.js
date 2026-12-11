
const coupons = [
    {
        code: "FLAT100",
        type: "FLAT",
        discount: 100,
        minCartValue: 499,
        expiryDate: "2026-12-31"
    },
    {
        code: "FLAT200",
        type: "FLAT",
        discount: 200,
        minCartValue: 999,
        expiryDate: "2026-12-15"
    },
    {
        code: "SAVE10",
        type: "PERCENTAGE",
        discount: 10,
        maxDiscount: 100,
        minCartValue: 299,
        expiryDate: "2026-12-31"
    },
    {
        code: "SAVE20",
        type: "PERCENTAGE",
        discount: 20,
        maxDiscount: 250,
        minCartValue: 1499,
        expiryDate: "2026-12-20"
    }
];

module.exports = {coupons};