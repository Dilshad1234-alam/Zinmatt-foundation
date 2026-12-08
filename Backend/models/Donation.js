import mongoose from 'mongoose';

const donationSchema = new mongoose.Schema(
  {
    donorName: {
      type: String,
      trim: true,
      default: '',
    },
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    panNumber: {
      type: String,
      trim: true,
      uppercase: true,
      default: '',
    },
    cause: {
      type: String,
      required: true,
      trim: true,
      default: 'General Fund',
    },
    cadence: {
      type: String,
      enum: ['one-time', 'monthly'],
      default: 'one-time',
    },
    frequency: {
      type: String,
      enum: ['one-time', 'monthly'],
      default: 'one-time',
    },
    amount: {
      type: Number,
      required: [true, 'Donation amount is required'],
      min: [1, 'Donation amount must be greater than zero'],
    },
    currency: {
      type: String,
      default: 'INR',
      trim: true,
      uppercase: true,
    },
    sendReceipt: {
      type: Boolean,
      default: true,
    },
    razorpayOrderId: {
      type: String,
      trim: true,
      default: '',
    },
    razorpayPaymentId: {
      type: String,
      trim: true,
      default: '',
    },
    razorpaySignature: {
      type: String,
      trim: true,
      default: '',
    },
    referenceId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'verified', 'cancelled'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster lookups
donationSchema.index({ email: 1 });
donationSchema.index({ razorpayOrderId: 1 });
donationSchema.index({ createdAt: -1 });

export default mongoose.model('Donation', donationSchema);
