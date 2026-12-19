import mongoose from 'mongoose';

export const EVENT_CATEGORIES = [
  'Artificial Intelligence',
  'Machine Learning',
  'Web Development',
  'Data Science',
  'Cybersecurity',
  'Cloud Computing',
  'DevOps',
  'App Development',
  'Blockchain',
  'Programming',
];

export const EVENT_DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];
export const EVENT_MODES = ['Online', 'Offline', 'Hybrid'];
export const EVENT_STATUSES = ['pending', 'published', 'rejected', 'cancelled', 'completed'];

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      trim: true,
      minlength: [20, 'Description must be at least 20 characters'],
      maxlength: [4000, 'Description cannot exceed 4000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: EVENT_CATEGORIES,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    prerequisites: {
      type: [String],
      default: [],
    },
    learningOutcomes: {
      type: [String],
      default: [],
    },
    difficulty: {
      type: String,
      enum: EVENT_DIFFICULTIES,
      default: 'Intermediate',
    },
    date: {
      type: Date,
      required: [true, 'Event date is required'],
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
      trim: true,
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
      trim: true,
    },
    location: {
      type: String,
      required: [true, 'Location or meeting platform is required'],
      trim: true,
    },
    mode: {
      type: String,
      enum: EVENT_MODES,
      default: 'Online',
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    capacity: {
      type: Number,
      required: [true, 'Maximum seat capacity is required'],
      min: [1, 'Capacity must be at least 1'],
      max: [100000, 'Capacity too large'],
    },
    availableSeats: {
      type: Number,
      required: true,
      min: [0, 'Available seats cannot be negative'],
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required'],
    },
    registrations: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Registration',
      },
    ],
    image: {
      type: String,
      default: '',
    },
    price: {
      type: Number,
      default: 0,
      min: [0, 'Price cannot be negative'],
    },
    isFree: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: EVENT_STATUSES,
      default: 'published',
    },
    featured: {
      type: Boolean,
      default: false,
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

eventSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });
eventSchema.index({ status: 1, category: 1, date: 1 });
eventSchema.index({ organizer: 1, date: -1 });

eventSchema.pre('validate', function (next) {
  if (this.availableSeats === undefined || this.availableSeats === null) {
    this.availableSeats = this.capacity;
  }
  this.isFree = !this.price || Number(this.price) === 0;
  next();
});

const Event = mongoose.model('Event', eventSchema);
export default Event;
