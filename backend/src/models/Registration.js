import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    registrationDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ['confirmed', 'cancelled', 'attended'],
      default: 'confirmed',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate active registrations while allowing re-registration after cancellation
registrationSchema.index(
  { user: 1, event: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['confirmed', 'attended'] } },
  }
);
registrationSchema.index({ event: 1, status: 1 });
registrationSchema.index({ user: 1, registrationDate: -1 });

const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;
