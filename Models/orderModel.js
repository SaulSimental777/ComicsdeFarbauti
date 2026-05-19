import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  title: String,
  price: Number,
  category: String,
  image: String
}, { _id: false });

const OrderSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    userName: String,
    userEmail: String,
    items: [OrderItemSchema],
    subtotal: {
      type: Number,
      required: true
    },
    total: {
      type: Number,
      required: true
    },
    invoiceNumber: {
      type: String,
      unique: true
    },
    status: {
      type: String,
      enum: ['completed', 'refunded', 'pending'],
      default: 'completed'
    }
  },
  { timestamps: true }
);

// Genera numero de factura automatico antes de guardar
OrderSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const count = await mongoose.model('Order').countDocuments();
    const pad = String(count + 1).padStart(6, '0');
    this.invoiceNumber = `FAR-${new Date().getFullYear()}-${pad}`;
  }
  next();
});

export default mongoose.model('Order', OrderSchema);
