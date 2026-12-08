import mongoose from 'mongoose';

const volunteerSchema = new mongoose.Schema(
  {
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
      required: [true, 'Phone / mobile number is required'],
      trim: true,
    },
    mobile: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      trim: true,
      default: '',
    },
    pinCode: {
      type: String,
      trim: true,
      default: '',
    },
    preferredInitiative: {
      type: String,
      required: [true, 'Preferred initiative / cause is required'],
      trim: true,
    },
    preferredCause: {
      type: String,
      trim: true,
      default: '',
    },
    availability: {
      type: String,
      trim: true,
      default: 'Flexible / Weekends',
    },
    message: {
      type: String,
      trim: true,
      default: '',
    },
    note: {
      type: String,
      trim: true,
      default: '',
    },
    consent: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'Pending', 'Approved', 'Rejected', 'Archived'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

volunteerSchema.index({ email: 1 });
volunteerSchema.index({ status: 1 });
volunteerSchema.index({ createdAt: -1 });

export default mongoose.model('Volunteer', volunteerSchema);
