import mongoose from 'mongoose';

const timelineSchema = new mongoose.Schema(
  {
    phase: { type: String, required: true },
    pct: { type: Number, default: 100 }
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Commercial', 'Residential', 'Infrastructure', 'Industrial', 'Hospitality'],
      default: 'Commercial'
    },
    status: { type: String, enum: ['Completed', 'Ongoing', 'Upcoming'], default: 'Completed' },
    year: { type: String, default: '2026' },
    location: { type: String, required: true },
    area: { type: String, default: '' },
    value: { type: String, default: '' },
    duration: { type: String, default: '' },
    structuralSystem: { type: String, default: '' },
    client: { type: String, default: 'Private Client' },
    image: { type: String, required: true },
    gallery: { type: [String], default: [] },
    summary: { type: String, required: true },
    timeline: {
      type: [timelineSchema],
      default: [
        { phase: 'Geotechnical & Foundation', pct: 100 },
        { phase: 'Superstructure Execution', pct: 100 },
        { phase: 'MEP & Architectural Finishes', pct: 100 },
        { phase: 'Commissioning & Handover', pct: 100 }
      ]
    }
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model('Project', projectSchema);
