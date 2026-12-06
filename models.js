import mongoose from 'mongoose';
const { Schema, model } = mongoose;

const registration = new Schema({
  role: { type: String, enum: ['student', 'teacher', 'counsel', 'volunteer'], required: true },
  fullName: { type: String, required: true, trim: true, maxlength: 120 },
  contact: { type: String, required: true, trim: true, maxlength: 120 },
  country: { type: String, trim: true, maxlength: 80 },
  language: { type: String, enum: ['አማርኛ', 'ትግርኛ', 'ኦሮምኛ', 'ግዕዝ'], required: true },
  interests: { type: [String], validate: v => v.length <= 30 },
  isMinor: { type: Boolean, default: false },
  guardianName: { type: String, trim: true, maxlength: 120 },
  guardianContact: { type: String, trim: true, maxlength: 120 },
  parish: { type: String, trim: true, maxlength: 120 },
  note: { type: String, trim: true, maxlength: 1000 },
  agreed: { type: Boolean, required: true, validate: v => v === true },
  status: { type: String, enum: ['new', 'contacted', 'enrolled', 'closed'], default: 'new' }
}, { timestamps: true });

// ከ18 ዓመት በታች ከሆነ የወላጅ/አሳዳጊ መረጃ ግዴታ ነው (አንቀጽ ፵፩(፫))
registration.pre('validate', function (next) {
  if (this.isMinor && (!this.guardianName || !this.guardianContact))
    this.invalidate('guardianName', 'የወላጅ ወይም የአሳዳጊ መረጃ ያስፈልጋል');
  next();
});

const message = new Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  contact: { type: String, required: true, trim: true, maxlength: 120 },
  subject: { type: String, trim: true, maxlength: 160 },
  body: { type: String, required: true, trim: true, maxlength: 3000 },
  handled: { type: Boolean, default: false }
}, { timestamps: true });

export const Registration = model('Registration', registration);
export const Message = model('Message', message);
