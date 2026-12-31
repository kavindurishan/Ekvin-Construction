import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    type: { type: String, default: 'Construction Project' },
    message: { type: String, required: true },
    status: {
      type: String,
      enum: ['New', 'In Progress', 'Quoted', 'Closed'],
      default: 'New'
    }
  },
  { timestamps: true }
);

export default mongoose.models.Inquiry || mongoose.model('Inquiry', inquirySchema);
