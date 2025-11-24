import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      select: false,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    settings: {
      llmProvider: {
        type: String,
        enum: ['openai', 'anthropic', 'custom'],
        default: 'openai',
      },
      llmApiKey: {
        type: String,
        default: '',
      },
      llmModel: {
        type: String,
        default: 'gpt-4o-mini',
      },
      llmBaseUrl: {
        type: String,
        default: 'https://api.openai.com/v1',
      },
      retentionDays: {
        type: Number,
        default: 0, // 0 = keep forever
      },
      autoSync: {
        type: Boolean,
        default: false,
      },
      syncFrequency: {
        type: String,
        enum: ['hourly', 'daily', 'weekly', 'manual'],
        default: 'manual',
      },
      enableOCR: {
        type: Boolean,
        default: true,
      },
      enableAutoTagging: {
        type: Boolean,
        default: true,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.settings?.llmApiKey; // Don't expose API key
  return obj;
};

const User = mongoose.model('User', userSchema);

export default User;
